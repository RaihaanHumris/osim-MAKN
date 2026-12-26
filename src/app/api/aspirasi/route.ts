import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { canAccessDashboard } from "@/lib/auth-rules";
import { aspirasiCreateSchema, firstZodError } from "@/lib/validation";

export async function GET(req: Request) {
  const auth = await requireRole(["admin", "pengurus", "siswa"]);
  if (auth.error) return auth.error;

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const mine = searchParams.get("mine") === "true";

    const where: Prisma.AspirasiWhereInput = {};
    // Siswa hanya bisa melihat aspirasi miliknya sendiri
    if (!canAccessDashboard(auth.user.role) || mine) {
      where.id_user = auth.user.id_user;
    }

    if (status === "menunggu" || status === "diproses" || status === "selesai" || status === "ditolak") {
      where.status = status;
    }

    const data = await prisma.aspirasi.findMany({
      where,
      orderBy: { created_at: "desc" },
      include: {
        pengirim: { select: { id_user: true, nama: true, kelas: true, username: true } },
        penanggap: { select: { id_user: true, nama: true, role: true } },
      },
    });

    return NextResponse.json({ data });
  } catch (err) {
    console.error("GET aspirasi error:", err);
    return NextResponse.json({ error: "Gagal memuat aspirasi." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireRole(["admin", "pengurus", "siswa"]);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = aspirasiCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    }

    // Status awal selalu menunggu, tanggapan kosong
    const created = await prisma.aspirasi.create({
      data: {
        id_user: auth.user.id_user,
        judul: parsed.data.judul,
        pesan: parsed.data.pesan,
        status: "menunggu",
        tanggapan: null,
        ditanggapi_oleh: null,
        tanggal_tanggapan: null,
      },
      include: {
        pengirim: { select: { id_user: true, nama: true, kelas: true, username: true } },
        penanggap: { select: { id_user: true, nama: true, role: true } },
      },
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err) {
    console.error("POST aspirasi error:", err);
    return NextResponse.json({ error: "Gagal mengirim aspirasi." }, { status: 500 });
  }
}
