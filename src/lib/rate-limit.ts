import { NextResponse } from "next/server";

export interface RateLimitOptions {
  key: string;
  limit: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

interface MemoryBucket {
  count: number;
  resetAt: number;
}

const MAX_MEMORY_BUCKETS = 10_000;
const globalForRateLimit = globalThis as unknown as {
  __osimRateLimitStore?: Map<string, MemoryBucket>;
};

function getMemoryStore(): Map<string, MemoryBucket> {
  if (!globalForRateLimit.__osimRateLimitStore) {
    globalForRateLimit.__osimRateLimitStore = new Map();
  }
  return globalForRateLimit.__osimRateLimitStore;
}

function pruneMemoryStore(store: Map<string, MemoryBucket>, now: number) {
  if (store.size < MAX_MEMORY_BUCKETS) return;
  for (const [k, bucket] of store.entries()) {
    if (bucket.resetAt <= now) {
      store.delete(k);
    }
  }
  // Jika masih penuh, buang entri paling lama agar memori tetap terbatas
  if (store.size >= MAX_MEMORY_BUCKETS) {
    const oldestKey = store.keys().next().value;
    if (oldestKey) store.delete(oldestKey);
  }
}

function checkMemoryRateLimit({ key, limit, windowMs }: RateLimitOptions): RateLimitResult {
  const store = getMemoryStore();
  const now = Date.now();
  pruneMemoryStore(store, now);

  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      retryAfterSeconds: 0,
    };
  }

  existing.count += 1;
  const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
  if (existing.count > limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    retryAfterSeconds: 0,
  };
}

function peekMemoryRateLimit({ key, limit }: Omit<RateLimitOptions, "windowMs">): RateLimitResult {
  const store = getMemoryStore();
  const now = Date.now();
  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    return { allowed: true, remaining: limit, retryAfterSeconds: 0 };
  }
  if (existing.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }
  return { allowed: true, remaining: Math.max(0, limit - existing.count), retryAfterSeconds: 0 };
}

function hasUpstashConfig(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() && process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  );
}

async function upstashPipeline(commands: unknown[][]): Promise<Array<{ result: unknown }>> {
  const baseUrl = process.env.UPSTASH_REDIS_REST_URL!.trim().replace(/\/+$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN!.trim();
  const res = await fetch(`${baseUrl}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Upstash pipeline error: ${res.status}`);
  }
  return (await res.json()) as Array<{ result: unknown }>;
}

/**
 * Rate limiter hybrid:
 * - Otomatis memakai Upstash Redis REST jika UPSTASH_REDIS_REST_URL & UPSTASH_REDIS_REST_TOKEN diset (direkomendasikan di Vercel/serverless).
 * - Jatuh ke Map in-memory terbatas untuk development lokal / single-instance.
 */
export async function checkRateLimit(opts: RateLimitOptions): Promise<RateLimitResult> {
  if (!hasUpstashConfig()) {
    return checkMemoryRateLimit(opts);
  }

  try {
    const windowSec = Math.max(1, Math.ceil(opts.windowMs / 1000));
    const namespacedKey = `rl:${opts.key}`;
    const results = await upstashPipeline([
      ["INCR", namespacedKey],
      ["TTL", namespacedKey],
    ]);
    const count = Number(results[0]?.result ?? 1);
    let ttl = Number(results[1]?.result ?? -1);
    if (ttl < 0) {
      await upstashPipeline([["EXPIRE", namespacedKey, windowSec]]);
      ttl = windowSec;
    }

    if (count > opts.limit) {
      return { allowed: false, remaining: 0, retryAfterSeconds: Math.max(1, ttl) };
    }
    return {
      allowed: true,
      remaining: Math.max(0, opts.limit - count),
      retryAfterSeconds: 0,
    };
  } catch (err) {
    console.error("Rate limit Redis fallback ke memory:", err);
    return checkMemoryRateLimit(opts);
  }
}

/** Cek apakah kuota key sudah habis tanpa menambah hitungan (dipakai untuk lockout gagal login). */
export async function isRateLimited(
  key: string,
  limit: number
): Promise<RateLimitResult> {
  if (!hasUpstashConfig()) {
    return peekMemoryRateLimit({ key, limit });
  }

  try {
    const namespacedKey = `rl:${key}`;
    const results = await upstashPipeline([
      ["GET", namespacedKey],
      ["TTL", namespacedKey],
    ]);
    const count = Number(results[0]?.result ?? 0);
    const ttl = Number(results[1]?.result ?? 0);
    if (count >= limit) {
      return { allowed: false, remaining: 0, retryAfterSeconds: Math.max(1, ttl) };
    }
    return { allowed: true, remaining: Math.max(0, limit - count), retryAfterSeconds: 0 };
  } catch (err) {
    console.error("Rate limit peek Redis fallback ke memory:", err);
    return peekMemoryRateLimit({ key, limit });
  }
}

/** Reset counter rate limit (misalnya setelah login berhasil). */
export async function resetRateLimit(key: string): Promise<void> {
  getMemoryStore().delete(key);
  if (!hasUpstashConfig()) return;
  try {
    await upstashPipeline([["DEL", `rl:${key}`]]);
  } catch (err) {
    console.error("Rate limit reset Redis error:", err);
  }
}

/** Ambil IP klien secara defensif dari header proxy standar. */
export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  const cfIp = req.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp.slice(0, 64);
  return "unknown";
}

/** Buat respons HTTP 429 standar lengkap dengan header Retry-After. */
export function rateLimitResponse(retryAfterSeconds: number, message?: string): NextResponse {
  return NextResponse.json(
    {
      error:
        message ??
        `Terlalu banyak percobaan. Silakan coba lagi dalam ${retryAfterSeconds} detik.`,
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSeconds),
        "Cache-Control": "no-store",
      },
    }
  );
}
