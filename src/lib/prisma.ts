import { PrismaClient } from "@prisma/client";
import { createMockPrisma } from "@/lib/prisma-mock";

const globalForPrisma = globalThis as unknown as {
  __osimPrismaClientV3?: PrismaClient;
  __osimPrismaMock?: Record<string, any>;
  __osimUseMockPrisma?: boolean;
  __osimDbVerified?: boolean;
  __osimDbProbePromise?: Promise<boolean>;
};

function getMockPrisma(): Record<string, any> {
  if (!globalForPrisma.__osimPrismaMock) {
    globalForPrisma.__osimPrismaMock = createMockPrisma();
  }
  return globalForPrisma.__osimPrismaMock;
}

function isDatabaseUnavailableError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const code = (err as { code?: string }).code;
  if (
    code === "P1000" ||
    code === "P1001" ||
    code === "P1002" ||
    code === "P1003" ||
    code === "P1010" ||
    code === "P1017"
  ) {
    return true;
  }
  if (err.name === "PrismaClientInitializationError") return true;
  const msg = err.message || "";
  return (
    msg.includes("Authentication failed against database server") ||
    msg.includes("Can't reach database server") ||
    msg.includes("Environment variable not found: DATABASE_URL") ||
    msg.includes("Connection refused") ||
    msg.includes("database credentials")
  );
}

async function ensureDatabaseReady(realClient: PrismaClient): Promise<boolean> {
  if (globalForPrisma.__osimUseMockPrisma) return false;
  if (globalForPrisma.__osimDbVerified) return true;

  if (!globalForPrisma.__osimDbProbePromise) {
    globalForPrisma.__osimDbProbePromise = realClient
      .$connect()
      .then(() => {
        globalForPrisma.__osimDbVerified = true;
        return true;
      })
      .catch(() => {
        globalForPrisma.__osimUseMockPrisma = true;
        console.warn(
          "[AI Studio] Database not reachable or invalid credentials — using in-memory seeded data store."
        );
        return false;
      });
  }

  return globalForPrisma.__osimDbProbePromise;
}

function allowMockFallback(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.USE_MOCK_DB === "true";
}

function createResilientPrisma(): PrismaClient {
  if (!process.env.DATABASE_URL?.trim()) {
    if (!allowMockFallback()) {
      throw new Error("DATABASE_URL wajib diset di environment production.");
    }
    globalForPrisma.__osimUseMockPrisma = true;
    return getMockPrisma() as unknown as PrismaClient;
  }

  // Silence Prisma's direct stdout/stderr `prisma:error` logs during probe/fallback
  // so unreachable/unconfigured preview DBs do not emit noisy console errors.
  const realClient = new PrismaClient({
    log: [],
  });

  if (!allowMockFallback()) {
    return realClient;
  }

  const switchToMock = () => {
    if (!globalForPrisma.__osimUseMockPrisma) {
      globalForPrisma.__osimUseMockPrisma = true;
      console.warn(
        "[AI Studio] Database unavailable — using in-memory seeded data store."
      );
    }
  };

  return new Proxy(realClient, {
    get(target, prop) {
      if (prop === "then") return undefined;

      if (globalForPrisma.__osimUseMockPrisma) {
        return getMockPrisma()[prop as string];
      }

      const realValue = Reflect.get(target, prop, target);

      if (prop === "$transaction" && typeof realValue === "function") {
        return async (...args: any[]) => {
          const ready = await ensureDatabaseReady(realClient);
          if (!ready) {
            return getMockPrisma().$transaction(...args);
          }
          try {
            return await realValue.apply(target, args);
          } catch (err) {
            if (isDatabaseUnavailableError(err)) {
              switchToMock();
              return getMockPrisma().$transaction(...args);
            }
            throw err;
          }
        };
      }

      if (realValue && typeof realValue === "object") {
        return new Proxy(realValue, {
          get(modelTarget, method) {
            if (globalForPrisma.__osimUseMockPrisma) {
              const mockModel = getMockPrisma()[prop as string];
              return mockModel ? mockModel[method as string] : undefined;
            }
            const realMethod = Reflect.get(modelTarget, method, modelTarget);
            if (typeof realMethod !== "function") return realMethod;
            return async (...args: any[]) => {
              const ready = await ensureDatabaseReady(realClient);
              if (!ready) {
                return getMockPrisma()[prop as string][method as string](...args);
              }
              try {
                return await realMethod.apply(modelTarget, args);
              } catch (err) {
                if (isDatabaseUnavailableError(err)) {
                  switchToMock();
                  return getMockPrisma()[prop as string][method as string](...args);
                }
                throw err;
              }
            };
          },
        });
      }

      return typeof realValue === "function" ? realValue.bind(target) : realValue;
    },
  });
}

export const prisma: PrismaClient =
  globalForPrisma.__osimPrismaClientV3 ??
  (globalForPrisma.__osimPrismaClientV3 = createResilientPrisma());
