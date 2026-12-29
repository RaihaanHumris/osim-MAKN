import crypto from "node:crypto";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import type { Role } from "@prisma/client";
import { canLogin } from "@/lib/auth-rules";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE_NAME = "osim_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 hari
const MIN_JWT_SECRET_LENGTH = 32;

const globalForAuth = globalThis as unknown as {
  __osimRevokedJtis?: Map<string, number>;
  __osimDevJwtSecret?: string;
};

function getRevokedJtis(): Map<string, number> {
  if (!globalForAuth.__osimRevokedJtis) {
    globalForAuth.__osimRevokedJtis = new Map();
  }
  return globalForAuth.__osimRevokedJtis;
}

function pruneRevokedJtis(nowSec: number) {
  const map = getRevokedJtis();
  for (const [jti, exp] of map.entries()) {
    if (exp <= nowSec) {
      map.delete(jti);
    }
  }
}

function passwordFingerprint(passwordHash: string): string {
  return crypto.createHash("sha256").update(passwordHash).digest("hex").slice(0, 16);
}

function timingSafeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export interface SessionUser {
  id_user: number;
  id_jabatan: number | null;
  nama: string;
  username: string;
  kelas: string | null;
  periode: string;
  foto_profil: string | null;
  role: Role;
  jabatan: {
    id_jabatan: number;
    nama_jabatan: string;
    bidang: string;
  } | null;
}

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET?.trim();
  if (secret && secret.length >= MIN_JWT_SECRET_LENGTH) {
    return new TextEncoder().encode(secret);
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      `JWT_SECRET wajib diset di environment production dengan minimal ${MIN_JWT_SECRET_LENGTH} karakter.`
    );
  }
  if (!globalForAuth.__osimDevJwtSecret) {
    console.warn(
      `[security] JWT_SECRET belum diset atau < ${MIN_JWT_SECRET_LENGTH} karakter — memakai secret acak sementara untuk development.`
    );
    globalForAuth.__osimDevJwtSecret = crypto.randomBytes(32).toString("hex");
  }
  return new TextEncoder().encode(globalForAuth.__osimDevJwtSecret);
}

export async function createSessionToken(payload: {
  id_user: number;
  role: Role;
  passwordHash: string;
}): Promise<string> {
  return new SignJWT({
    sub: String(payload.id_user),
    role: payload.role,
    pwv: passwordFingerprint(payload.passwordHash),
  })
    .setProtectedHeader({ alg: "HS256" })
    .setJti(crypto.randomUUID())
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSecretKey());
}

/** Tandai token sesi saat ini sebagai dicabut (in-memory pada instance aktif). */
export async function revokeCurrentSessionToken(): Promise<void> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return;
    const { payload } = await jwtVerify(token, getSecretKey(), { algorithms: ["HS256"] });
    if (typeof payload.jti === "string" && typeof payload.exp === "number") {
      const nowSec = Math.floor(Date.now() / 1000);
      pruneRevokedJtis(nowSec);
      if (payload.exp > nowSec) {
        getRevokedJtis().set(payload.jti, payload.exp);
      }
    }
  } catch {
    // abaikan token tidak valid/kedaluwarsa
  }
}

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

/** Verifikasi cookie sesi & ambil data terbaru dari database agar perubahan role langsung berlaku */
export async function getSession(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, getSecretKey(), { algorithms: ["HS256"] });
    if (typeof payload.jti === "string") {
      const nowSec = Math.floor(Date.now() / 1000);
      pruneRevokedJtis(nowSec);
      if (getRevokedJtis().has(payload.jti)) return null;
    }
    const userId = Number(payload.sub);
    if (!Number.isSafeInteger(userId) || userId <= 0) return null;

    const user = await prisma.user.findUnique({
      where: { id_user: userId },
      select: {
        id_user: true,
        id_jabatan: true,
        nama: true,
        username: true,
        kelas: true,
        periode: true,
        foto_profil: true,
        role: true,
        password: true,
        jabatan: {
          select: {
            id_jabatan: true,
            nama_jabatan: true,
            bidang: true,
          },
        },
      },
    });

    if (!user || !canLogin(user.role)) return null;
    if (
      typeof payload.pwv !== "string" ||
      !timingSafeMatch(payload.pwv, passwordFingerprint(user.password))
    ) {
      return null;
    }
    const { password: _hidden, ...sessionUser } = user;
    void _hidden;
    return sessionUser;
  } catch {
    return null;
  }
}

export async function requireRole(allowed: Role[]): Promise<
  { user: SessionUser; error: null } | { user: null; error: Response }
> {
  const user = await getSession();
  if (!user) {
    return {
      user: null,
      error: Response.json({ error: "Silakan login terlebih dahulu." }, { status: 401 }),
    };
  }
  if (!allowed.includes(user.role)) {
    return {
      user: null,
      error: Response.json({ error: "Anda tidak memiliki hak akses untuk tindakan ini." }, { status: 403 }),
    };
  }
  return { user, error: null };
}
