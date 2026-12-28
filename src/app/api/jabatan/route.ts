import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { firstZodError, jabatanSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";

export async function GET() {
  try {
    const items = await prisma.jabatan.findMany({
      orderBy: [{ bidang: "asc" }, { id_jabatan: "asc" }],
      include: {
        _count: { select: { users: true } },
      },
    });
    return NextResponse.json({ data: items });
  } catch (err) {
    console.error("GET jabatan error:", err);
    return NextResponse.json({ error: "Gagal memuat data jabatan." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = jabatanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    }

    const created = await prisma.jabatan.create({
      data: {
        nama_jabatan: parsed.data.nama_jabatan,
        bidang: parsed.data.bidang,
        deskripsi: parsed.data.deskripsi || null,
      },
    });
    await logAudit({
      user: auth.user,
      aksi: "tambah",
      modul: "jabatan",
      deskripsi: `Menambahkan jabatan "${created.nama_jabatan}" (${created.bidang}).`,
    });
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err) {
    console.error("POST jabatan error:", err);
    return NextResponse.json({ error: "Gagal menambahkan jabatan." }, { status: 500 });
  }
}
