import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { parsePositiveInt } from "@/lib/auth-rules";
import { firstZodError, galeriSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["admin", "pengurus"]);
  if (auth.error) return auth.error;

  const { id: rawId } = await context.params;
  const id = parsePositiveInt(rawId);
  if (!id) return NextResponse.json({ error: "ID galeri tidak valid." }, { status: 400 });

  try {
    const existing = await prisma.galeri.findUnique({ where: { id_galeri: id } });
    if (!existing) {
      return NextResponse.json({ error: "Foto galeri tidak ditemukan." }, { status: 404 });
    }
    if (auth.user.role !== "admin" && existing.id_user !== auth.user.id_user) {
      return NextResponse.json(
        { error: "Hanya pengunggah foto atau admin yang dapat mengubah foto ini." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = galeriSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    }

    const updated = await prisma.galeri.update({
      where: { id_galeri: id },
      data: {
        judul: parsed.data.judul,
        foto: parsed.data.foto,
        id_kegiatan: parsed.data.id_kegiatan ?? null,
      },
      include: {
        kegiatan: { select: { id_kegiatan: true, judul: true, kategori_kegiatan: true, status: true } },
        user: { select: { id_user: true, nama: true } },
      },
    });
    await logAudit({
      user: auth.user,
      aksi: "ubah",
      modul: "galeri",
      deskripsi: `Mengubah foto galeri "${updated.judul}".`,
    });
    return NextResponse.json({ data: updated });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2025") return NextResponse.json({ error: "Foto galeri tidak ditemukan." }, { status: 404 });
      if (err.code === "P2003") return NextResponse.json({ error: "Kegiatan tidak valid." }, { status: 400 });
    }
    console.error("PATCH galeri error:", err);
    return NextResponse.json({ error: "Gagal memperbarui foto galeri." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["admin", "pengurus"]);
  if (auth.error) return auth.error;

  const { id: rawId } = await context.params;
  const id = parsePositiveInt(rawId);
  if (!id) return NextResponse.json({ error: "ID galeri tidak valid." }, { status: 400 });

  try {
    const existing = await prisma.galeri.findUnique({ where: { id_galeri: id } });
    if (!existing) {
      return NextResponse.json({ error: "Foto galeri tidak ditemukan." }, { status: 404 });
    }
    if (auth.user.role !== "admin" && existing.id_user !== auth.user.id_user) {
      return NextResponse.json(
        { error: "Hanya pengunggah foto atau admin yang dapat menghapus foto ini." },
        { status: 403 }
      );
    }

    const deleted = await prisma.galeri.delete({ where: { id_galeri: id } });
    await logAudit({
      user: auth.user,
      aksi: "hapus",
      modul: "galeri",
      deskripsi: `Menghapus foto galeri "${deleted.judul}".`,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
      return NextResponse.json({ error: "Foto galeri tidak ditemukan." }, { status: 404 });
    }
    console.error("DELETE galeri error:", err);
    return NextResponse.json({ error: "Gagal menghapus foto galeri." }, { status: 500 });
  }
}
