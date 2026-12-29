import crypto from "node:crypto";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSessionToken, setSessionCookie } from "@/lib/auth";
import { canLogin } from "@/lib/auth-rules";
import { firstZodError, loginSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";
import {
  checkRateLimit,
  getClientIp,
  isRateLimited,
  rateLimitResponse,
  resetRateLimit,
} from "@/lib/rate-limit";

const LOGIN_IP_LIMIT = 20;
const LOGIN_FAIL_LIMIT = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 menit

// Hash dummy untuk menyamakan waktu respons bcrypt saat username tidak ditemukan
const DUMMY_PASSWORD_HASH = bcrypt.hashSync(crypto.randomBytes(16).toString("hex"), 10);

export async function POST(req: Request) {
  const ip = getClientIp(req);

  try {
    const ipLimit = await checkRateLimit({
      key: `login:ip:${ip}`,
      limit: LOGIN_IP_LIMIT,
      windowMs: LOGIN_WINDOW_MS,
    });
    if (!ipLimit.allowed) {
      return rateLimitResponse(
        ipLimit.retryAfterSeconds,
        `Terlalu banyak percobaan login dari jaringan Anda. Coba lagi dalam ${ipLimit.retryAfterSeconds} detik.`
      );
    }

    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    }

    const { username, password } = parsed.data;
    const failKey = `login:fail:${ip}:${username.toLowerCase()}`;
    const locked = await isRateLimited(failKey, LOGIN_FAIL_LIMIT);
    if (!locked.allowed) {
      return rateLimitResponse(
        locked.retryAfterSeconds,
        `Akun sementara dikunci karena terlalu banyak percobaan gagal. Coba lagi dalam ${locked.retryAfterSeconds} detik.`
      );
    }

    const user = await prisma.user.findUnique({
      where: { username },
      include: {
        jabatan: { select: { id_jabatan: true, nama_jabatan: true, bidang: true } },
      },
    });

    const passwordMatches = await bcrypt.compare(password, user ? user.password : DUMMY_PASSWORD_HASH);
    if (!user || !passwordMatches || !canLogin(user.role)) {
      await checkRateLimit({
        key: failKey,
        limit: LOGIN_FAIL_LIMIT,
        windowMs: LOGIN_WINDOW_MS,
      });
      await logAudit({
        user: {
          id_user: user?.id_user ?? null,
          nama: user?.nama ?? username,
          role: user?.role ?? "guest",
        },
        aksi: "login_gagal",
        modul: "auth",
        deskripsi: `Percobaan login gagal untuk @${username} (IP: ${ip}).`,
      });
      return NextResponse.json(
        { error: "Username atau password salah, atau akun tidak memiliki akses." },
        { status: 401 }
      );
    }

    await resetRateLimit(failKey);

    const token = await createSessionToken({
      id_user: user.id_user,
      role: user.role,
      passwordHash: user.password,
    });
    await setSessionCookie(token);

    await logAudit({
      user: { id_user: user.id_user, nama: user.nama, role: user.role },
      aksi: "login_sukses",
      modul: "auth",
      deskripsi: `Berhasil masuk ke portal (IP: ${ip}).`,
    });

    return NextResponse.json({
      user: {
        id_user: user.id_user,
        id_jabatan: user.id_jabatan,
        nama: user.nama,
        username: user.username,
        kelas: user.kelas,
        role: user.role,
        jabatan: user.jabatan,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Terjadi kesalahan saat masuk." }, { status: 500 });
  }
}
