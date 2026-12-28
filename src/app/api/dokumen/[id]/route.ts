import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { parsePositiveInt } from "@/lib/auth-rules";
import { deleteS3Object } from "@/lib/s3";
import { logAudit } from "@/lib/audit";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["admin", "pengurus"]);
  if (auth.error) return auth.error;

  const { id: rawId } = await context.params;
  const id = parsePositiveInt(rawId);
  if (!id) return NextResponse.json({ error: "ID dokumen tidak valid." }, { status: 400 });

  try {
    const existing = await prisma.dokumen.findUnique({
      where: { id_dokumen: id },
      select: { id_dokumen: true, id_user: true, file_key: true, judul: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Dokumen tidak ditemukan." }, { status: 404 });
    }
    if (auth.user.role !== "admin" && existing.id_user !== auth.user.id_user) {
      return NextResponse.json(
        { error: "Anda hanya dapat menghapus dokumen yang Anda unggah." },
        { status: 403 }
      );
    }

    await prisma.dokumen.delete({ where: { id_dokumen: id } });
    await deleteS3Object(existing.file_key).catch((err) => {
      console.error("Gagal menghapus PDF dari S3:", err);
    });
    await logAudit({
      user: auth.user,
      aksi: "hapus",
      modul: "dokumen",
      deskripsi: `Menghapus dokumen PDF "${existing.judul}".`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE dokumen error:", err);
    return NextResponse.json({ error: "Gagal menghapus dokumen." }, { status: 500 });
  }
}
