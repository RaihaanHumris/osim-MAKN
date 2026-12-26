import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { parsePositiveInt } from "@/lib/auth-rules";
import { firstZodError, userUpdateSchema } from "@/lib/validation";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  const { id: rawId } = await context.params;
  const id = parsePositiveInt(rawId);
  if (!id) return NextResponse.json({ error: "ID pengguna tidak valid." }, { status: 400 });

  try {
    const body = await req.json();
    const parsed = userUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    }

    const updateData: Prisma.UserUpdateInput = {
      nama: parsed.data.nama,
      username: parsed.data.username,
      kelas: parsed.data.kelas || null,
      role: parsed.data.role,
      jabatan:
        parsed.data.role === "siswa" || !parsed.data.id_jabatan
          ? { disconnect: true }
          : { connect: { id_jabatan: parsed.data.id_jabatan } },
    };

    if (parsed.data.password && parsed.data.password.length >= 6) {
      updateData.password = await bcrypt.hash(parsed.data.password, 10);
    }

    const updated = await prisma.user.update({
      where: { id_user: id },
      data: updateData,
      select: {
        id_user: true,
        id_jabatan: true,
        nama: true,
        username: true,
        kelas: true,
        role: true,
        jabatan: { select: { id_jabatan: true, nama_jabatan: true, bidang: true } },
      },
    });
    return NextResponse.json({ data: updated });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2002") return NextResponse.json({ error: "Username sudah digunakan." }, { status: 409 });
      if (err.code === "P2025") return NextResponse.json({ error: "Pengguna tidak ditemukan." }, { status: 404 });
      if (err.code === "P2003") return NextResponse.json({ error: "Jabatan tidak valid." }, { status: 400 });
    }
    console.error("PATCH users error:", err);
    return NextResponse.json({ error: "Gagal memperbarui pengguna." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  const { id: rawId } = await context.params;
  const id = parsePositiveInt(rawId);
  if (!id) return NextResponse.json({ error: "ID pengguna tidak valid." }, { status: 400 });

  if (id === auth.user.id_user) {
    return NextResponse.json({ error: "Tidak dapat menghapus akun sendiri." }, { status: 400 });
  }

  try {
    await prisma.user.delete({ where: { id_user: id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2025") return NextResponse.json({ error: "Pengguna tidak ditemukan." }, { status: 404 });
      if (err.code === "P2003") {
        return NextResponse.json(
          { error: "Pengguna masih memiliki relasi kegiatan atau galeri yang tidak dapat dihapus otomatis." },
          { status: 409 }
        );
      }
    }
    console.error("DELETE users error:", err);
    return NextResponse.json({ error: "Gagal menghapus pengguna." }, { status: 500 });
  }
}
