import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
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
  if (!id) return NextResponse.json({ error: "ID transaksi tidak valid." }, { status: 400 });

  try {
    const existing = await prisma.kasTransaksi.findUnique({ where: { id_kas: id } });
    if (!existing) {
      return NextResponse.json({ error: "Transaksi tidak ditemukan." }, { status: 404 });
    }
    if (auth.user.role !== "admin" && existing.id_user !== auth.user.id_user) {
      return NextResponse.json(
        { error: "Hanya pencatat transaksi atau admin yang dapat menghapus transaksi kas ini." },
        { status: 403 }
      );
    }

    const deleted = await prisma.kasTransaksi.delete({ where: { id_kas: id } });
    await logAudit({
      user: auth.user,
      aksi: "hapus",
      modul: "kas",
      deskripsi: `Menghapus kas ${deleted.jenis} Rp${deleted.nominal.toLocaleString("id-ID")} — "${deleted.keterangan}".`,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
      return NextResponse.json({ error: "Transaksi tidak ditemukan." }, { status: 404 });
    }
    console.error("DELETE kas error:", err);
    return NextResponse.json({ error: "Gagal menghapus transaksi." }, { status: 500 });
  }
}
