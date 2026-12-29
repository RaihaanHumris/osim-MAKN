import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { firstZodError, portofolioSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";

export async function POST(req: Request) {
  const auth = await requireRole(["admin", "pengurus"]);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = portofolioSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    }

    const targetUserId =
      auth.user.role === "admin" && parsed.data.id_user
        ? parsed.data.id_user
        : auth.user.id_user;

    const targetUser = await prisma.user.findUnique({
      where: { id_user: targetUserId },
      select: { id_user: true, nama: true },
    });
    if (!targetUser) {
      return NextResponse.json({ error: "Pengguna tidak ditemukan." }, { status: 404 });
    }

    const created = await prisma.portofolioItem.create({
      data: {
        id_user: targetUser.id_user,
        judul: parsed.data.judul,
        kategori: parsed.data.kategori,
        tahun: parsed.data.tahun,
        deskripsi: parsed.data.deskripsi || null,
        tautan: parsed.data.tautan || null,
      },
    });

    await logAudit({
      user: auth.user,
      aksi: "tambah",
      modul: "portofolio",
      deskripsi: `Menambahkan portofolio "${created.judul}" untuk "${targetUser.nama}".`,
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err) {
    console.error("POST portofolio error:", err);
    return NextResponse.json({ error: "Gagal menambahkan portofolio." }, { status: 500 });
  }
}
