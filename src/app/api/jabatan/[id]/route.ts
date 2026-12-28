import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { parsePositiveInt } from "@/lib/auth-rules";
import { firstZodError, jabatanSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  const { id: rawId } = await context.params;
  const id = parsePositiveInt(rawId);
  if (!id) return NextResponse.json({ error: "ID jabatan tidak valid." }, { status: 400 });

  try {
    const body = await req.json();
    const parsed = jabatanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    }

    const updated = await prisma.jabatan.update({
      where: { id_jabatan: id },
      data: {
        nama_jabatan: parsed.data.nama_jabatan,
        bidang: parsed.data.bidang,
        deskripsi: parsed.data.deskripsi || null,
      },
    });
    await logAudit({
      user: auth.user,
      aksi: "ubah",
      modul: "jabatan",
      deskripsi: `Mengubah jabatan "${updated.nama_jabatan}" (${updated.bidang}).`,
    });
    return NextResponse.json({ data: updated });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
      return NextResponse.json({ error: "Jabatan tidak ditemukan." }, { status: 404 });
    }
    console.error("PATCH jabatan error:", err);
    return NextResponse.json({ error: "Gagal memperbarui jabatan." }, { status: 500 });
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
  if (!id) return NextResponse.json({ error: "ID jabatan tidak valid." }, { status: 400 });

  try {
    const deleted = await prisma.jabatan.delete({ where: { id_jabatan: id } });
    await logAudit({
      user: auth.user,
      aksi: "hapus",
      modul: "jabatan",
      deskripsi: `Menghapus jabatan "${deleted.nama_jabatan}" (${deleted.bidang}).`,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
      return NextResponse.json({ error: "Jabatan tidak ditemukan." }, { status: 404 });
    }
    console.error("DELETE jabatan error:", err);
    return NextResponse.json({ error: "Gagal menghapus jabatan." }, { status: 500 });
  }
}
