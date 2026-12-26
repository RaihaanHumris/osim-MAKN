import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { changePasswordSchema, firstZodError } from "@/lib/validation";

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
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

    return NextResponse.json({ ok: true, message: "Password berhasil diperbarui." });
  } catch (err) {
    console.error("Change password error:", err);
    return NextResponse.json({ error: "Gagal mengubah password." }, { status: 500 });
  }
}
