import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSessionToken, setSessionCookie } from "@/lib/auth";
import { canLogin } from "@/lib/auth-rules";
import { firstZodError, loginSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    }

    const { username, password } = parsed.data;
    const user = await prisma.user.findUnique({
      where: { username },
      include: {
        jabatan: { select: { id_jabatan: true, nama_jabatan: true, bidang: true } },
      },
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return NextResponse.json({ error: "Username atau password salah." }, { status: 401 });
    }

    if (!canLogin(user.role)) {
      return NextResponse.json(
        { error: "Akses login hanya tersedia untuk akun Pengurus dan Admin." },
        { status: 403 }
      );
    }

    const token = await createSessionToken({ id_user: user.id_user, role: user.role });
    await setSessionCookie(token);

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
