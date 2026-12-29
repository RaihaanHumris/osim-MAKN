import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSessionToken, getSession, setSessionCookie } from "@/lib/auth";
import { changePasswordSchema, firstZodError } from "@/lib/validation";
import { logAudit } from "@/lib/audit";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  const rl = await checkRateLimit({
    key: `password:${session.id_user}`,
    limit: 5,
    windowMs: 15 * 60 * 1000,
  });
  if (!rl.allowed) {
    return rateLimitResponse(
      rl.retryAfterSeconds,
      `Terlalu banyak percobaan ubah password. Coba lagi dalam ${rl.retryAfterSeconds} detik.`
    );
  }

  try {
    const body = await req.json();
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id_user: session.id_user },
      select: { password: true },
    });
    if (!user || !(await bcrypt.compare(parsed.data.currentPassword, user.password))) {
      return NextResponse.json({ error: "Password saat ini tidak sesuai." }, { status: 400 });
    }

    const newHash = await bcrypt.hash(parsed.data.newPassword, 10);
    await prisma.user.update({
      where: { id_user: session.id_user },
      data: { password: newHash },
    });

    // Terbitkan ulang token baru agar perangkat ini tetap masuk sedangkan sesi lama otomatis dicabut
    const newToken = await createSessionToken({
      id_user: session.id_user,
      role: session.role,
      passwordHash: newHash,
    });
    await setSessionCookie(newToken);

    await logAudit({
      user: { id_user: session.id_user, nama: session.nama, role: session.role },
      aksi: "ganti_password",
      modul: "auth",
      deskripsi: `Mengubah password akun (IP: ${getClientIp(req)}). Sesi perangkat lain dicabut otomatis.`,
    });

    return NextResponse.json({ ok: true, message: "Password berhasil diperbarui." });
  } catch (err) {
    console.error("Change password error:", err);
    return NextResponse.json({ error: "Gagal mengubah password." }, { status: 500 });
  }
}
