import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import type { Role } from "@prisma/client";
import { canLogin } from "@/lib/auth-rules";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE_NAME = "osim_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 hari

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
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("JWT_SECRET wajib diset (minimal 16 karakter) di environment production.");
    }
    // shortcut: fallback dev agar local setup tidak langsung crash, wajib set JWT_SECRET di .env
    return new TextEncoder().encode("dev-only-osim-secret-change-in-env-min-32-chars");
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(payload: { id_user: number; role: Role }): Promise<string> {
  return new SignJWT({ sub: String(payload.id_user), role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSecretKey());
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

    const { payload } = await jwtVerify(token, getSecretKey());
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
    return user;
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
