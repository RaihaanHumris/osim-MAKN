import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { parsePositiveInt } from "@/lib/auth-rules";
import { logAudit } from "@/lib/audit";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["admin", "pengurus"]);
  if (auth.error) return auth.error;

  const { id: rawId } = await context.params;
  const id = parsePositiveInt(rawId);
  if (!id) return NextResponse.json({ error: "ID portofolio tidak valid." }, { status: 400 });

  try {
    const existing = await prisma.portofolioItem.findUnique({
      where: { id_portofolio: id },
      select: { id_portofolio: true, id_user: true, judul: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Item portofolio tidak ditemukan." }, { status: 404 });
    }
    if (auth.user.role !== "admin" && existing.id_user !== auth.user.id_user) {
      return NextResponse.json(
        { error: "Anda hanya dapat menghapus portofolio milik Anda sendiri." },
        { status: 403 }
      );
    }

    await prisma.portofolioItem.delete({ where: { id_portofolio: id } });
    await logAudit({
      user: auth.user,
      aksi: "hapus",
      modul: "portofolio",
      deskripsi: `Menghapus portofolio "${existing.judul}".`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE portofolio error:", err);
    return NextResponse.json({ error: "Gagal menghapus portofolio." }, { status: 500 });
  }
}
