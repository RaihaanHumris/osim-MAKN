import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession, requireRole } from "@/lib/auth";
import { canModifyKegiatan, canViewKegiatanItem, parsePositiveInt } from "@/lib/auth-rules";
import { firstZodError, kegiatanSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: rawId } = await context.params;
  const id = parsePositiveInt(rawId);
  if (!id) return NextResponse.json({ error: "ID kegiatan tidak valid." }, { status: 400 });

  try {
    const session = await getSession();
    const item = await prisma.kegiatan.findUnique({
      where: { id_kegiatan: id },
      include: {
        user: { select: { id_user: true, nama: true, role: true } },
        galeri: {
          orderBy: { created_at: "desc" },
          select: { id_galeri: true, judul: true, foto: true, created_at: true },
        },
      },
    });

    if (!item || !canViewKegiatanItem(session?.role ?? null, session?.id_user ?? null, item)) {
      return NextResponse.json({ error: "Kegiatan tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ data: item });
  } catch (err) {
    console.error("GET kegiatan detail error:", err);
    return NextResponse.json({ error: "Gagal memuat detail kegiatan." }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["admin", "pengurus"]);
  if (auth.error) return auth.error;

  const { id: rawId } = await context.params;
  const id = parsePositiveInt(rawId);
  if (!id) return NextResponse.json({ error: "ID kegiatan tidak valid." }, { status: 400 });

  try {
    const existing = await prisma.kegiatan.findUnique({ where: { id_kegiatan: id } });
    if (!existing) {
      return NextResponse.json({ error: "Kegiatan tidak ditemukan." }, { status: 404 });
    }
    if (!canModifyKegiatan(auth.user.role, auth.user.id_user, existing, "edit")) {
      return NextResponse.json({ error: "Tidak memiliki akses untuk mengubah kegiatan ini." }, { status: 403 });
    }

    const body = await req.json();
    const parsed = kegiatanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    }

    const updated = await prisma.kegiatan.update({
      where: { id_kegiatan: id },
      data: {
        judul: parsed.data.judul,
        isi: parsed.data.isi,
        tanggal_kegiatan: new Date(`${parsed.data.tanggal_kegiatan}T00:00:00.000Z`),
        kategori_kegiatan: parsed.data.kategori_kegiatan,
        lokasi: parsed.data.lokasi,
        thumbnail: parsed.data.thumbnail,
        status: parsed.data.status,
      },
      include: {
        user: { select: { id_user: true, nama: true, role: true } },
      },
    });

    await logAudit({
      user: auth.user,
      aksi: "ubah",
      modul: "kegiatan",
      deskripsi: `Mengubah kegiatan "${updated.judul}" (${updated.status}).`,
    });

    return NextResponse.json({ data: updated });
  } catch (err) {
    console.error("PATCH kegiatan error:", err);
    return NextResponse.json({ error: "Gagal memperbarui kegiatan." }, { status: 500 });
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
  if (!id) return NextResponse.json({ error: "ID kegiatan tidak valid." }, { status: 400 });

  try {
    const existing = await prisma.kegiatan.findUnique({ where: { id_kegiatan: id } });
    if (!existing) {
      return NextResponse.json({ error: "Kegiatan tidak ditemukan." }, { status: 404 });
    }
    if (!canModifyKegiatan(auth.user.role, auth.user.id_user, existing, "delete")) {
      return NextResponse.json({ error: "Hanya pembuat kegiatan atau admin yang dapat menghapus." }, { status: 403 });
    }

    await prisma.kegiatan.delete({ where: { id_kegiatan: id } });
    await logAudit({
      user: auth.user,
      aksi: "hapus",
      modul: "kegiatan",
      deskripsi: `Menghapus kegiatan "${existing.judul}".`,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
      return NextResponse.json({ error: "Kegiatan tidak ditemukan." }, { status: 404 });
    }
    console.error("DELETE kegiatan error:", err);
    return NextResponse.json({ error: "Gagal menghapus kegiatan." }, { status: 500 });
  }
}
