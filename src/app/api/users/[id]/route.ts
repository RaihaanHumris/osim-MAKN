import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { parsePositiveInt } from "@/lib/auth-rules";
import { firstZodError, userUpdateSchema } from "@/lib/validation";
import { extractProfilePhotoKey } from "@/lib/upload";
import { deleteS3Object } from "@/lib/s3";
import { logAudit } from "@/lib/audit";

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
      periode: parsed.data.periode,
      role: parsed.data.role,
      jabatan: !parsed.data.id_jabatan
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
        periode: true,
        foto_profil: true,
        role: true,
        jabatan: { select: { id_jabatan: true, nama_jabatan: true, bidang: true } },
      },
    });
    await logAudit({
      user: auth.user,
      aksi: "ubah",
      modul: "user",
      deskripsi: `Memperbarui akun "${updated.nama}" (@${updated.username}, ${updated.role}, periode ${updated.periode}).`,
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
    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.user.findUnique({
        where: { id_user: id },
        select: { id_user: true, nama: true, username: true, foto_profil: true },
      });
      if (!existing) {
        return { notFound: true as const, fotoProfil: null as string | null, label: "" };
      }

      // Alihkan kepemilikan kegiatan, galeri, dokumen, dan kas ke admin yang menghapus agar tidak terblokir onDelete: Restrict
      await tx.kegiatan.updateMany({
        where: { id_user: id },
        data: { id_user: auth.user.id_user },
      });
      await tx.galeri.updateMany({
        where: { id_user: id },
        data: { id_user: auth.user.id_user },
      });
      await tx.dokumen.updateMany({
        where: { id_user: id },
        data: { id_user: auth.user.id_user },
      });
      await tx.kasTransaksi.updateMany({
        where: { id_user: id },
        data: { id_user: auth.user.id_user },
      });
      await tx.user.delete({ where: { id_user: id } });
      return {
        notFound: false as const,
        fotoProfil: existing.foto_profil,
        label: `${existing.nama} (@${existing.username})`,
      };
    });
    if (result.notFound) {
      return NextResponse.json({ error: "Pengguna tidak ditemukan." }, { status: 404 });
    }
    const oldKey = extractProfilePhotoKey(result.fotoProfil);
    if (oldKey) {
      await deleteS3Object(oldKey).catch((err) => {
        console.error("Gagal menghapus foto profil user yang dihapus:", err);
      });
    }
    await logAudit({
      user: auth.user,
      aksi: "hapus",
      modul: "user",
      deskripsi: `Menghapus akun "${result.label}" (relasi dialihkan ke admin).`,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2025") return NextResponse.json({ error: "Pengguna tidak ditemukan." }, { status: 404 });
      if (err.code === "P2003" || err.code === "P2014") {
        return NextResponse.json(
          { error: "Pengguna masih memiliki relasi data yang tidak dapat dihapus otomatis." },
          { status: 409 }
        );
      }
    }
    console.error("DELETE users error:", err);
    return NextResponse.json({ error: "Gagal menghapus pengguna." }, { status: 500 });
  }
}
