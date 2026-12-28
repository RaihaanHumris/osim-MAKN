import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { parsePositiveInt } from "@/lib/auth-rules";
import { aspirasiRespondSchema, firstZodError } from "@/lib/validation";
import { logAudit } from "@/lib/audit";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["admin", "pengurus"]);
  if (auth.error) return auth.error;

  const { id: rawId } = await context.params;
  const id = parsePositiveInt(rawId);
  if (!id) return NextResponse.json({ error: "ID aspirasi tidak valid." }, { status: 400 });

  try {
    const body = await req.json();
    const parsed = aspirasiRespondSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    }

    // Rekam otomatis identitas pengurus penanggap & waktu tanggapan
    const updated = await prisma.aspirasi.update({
      where: { id_aspirasi: id },
      data: {
        status: parsed.data.status,
        tanggapan: parsed.data.tanggapan,
        ditanggapi_oleh: auth.user.id_user,
        tanggal_tanggapan: new Date(),
      },
      include: {
        pengirim: { select: { id_user: true, nama: true, kelas: true, username: true } },
        penanggap: { select: { id_user: true, nama: true, role: true } },
      },
    });

    await logAudit({
      user: auth.user,
      aksi: "tanggapi",
      modul: "aspirasi",
      deskripsi: `Menanggapi aspirasi "${updated.judul}" (status: ${updated.status}).`,
    });

    return NextResponse.json({ data: updated });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
      return NextResponse.json({ error: "Aspirasi tidak ditemukan." }, { status: 404 });
    }
    console.error("PATCH aspirasi error:", err);
    return NextResponse.json({ error: "Gagal menanggapi aspirasi." }, { status: 500 });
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
  if (!id) return NextResponse.json({ error: "ID aspirasi tidak valid." }, { status: 400 });

  try {
    const deleted = await prisma.aspirasi.delete({ where: { id_aspirasi: id } });
    await logAudit({
      user: auth.user,
      aksi: "hapus",
      modul: "aspirasi",
      deskripsi: `Menghapus aspirasi "${deleted.judul}".`,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
      return NextResponse.json({ error: "Aspirasi tidak ditemukan." }, { status: 404 });
    }
    console.error("DELETE aspirasi error:", err);
    return NextResponse.json({ error: "Gagal menghapus aspirasi." }, { status: 500 });
  }
}
