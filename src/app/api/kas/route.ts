import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { firstZodError, kasCreateSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const auth = await requireRole(["admin", "pengurus"]);
  if (auth.error) return auth.error;

  try {
    const data = await prisma.kasTransaksi.findMany({
      orderBy: [{ tanggal: "desc" }, { id_kas: "desc" }],
      include: { user: { select: { nama: true } } },
    });
    return NextResponse.json({ data });
  } catch (err) {
    console.error("GET kas error:", err);
    return NextResponse.json({ error: "Gagal memuat transaksi kas." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireRole(["admin", "pengurus"]);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = kasCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    }

    const created = await prisma.kasTransaksi.create({
      data: {
        id_user: auth.user.id_user,
        jenis: parsed.data.jenis,
        tanggal: new Date(`${parsed.data.tanggal}T00:00:00.000Z`),
        keterangan: parsed.data.keterangan,
        kategori: parsed.data.kategori,
        nominal: parsed.data.nominal,
      },
      include: { user: { select: { nama: true } } },
    });
    await logAudit({
      user: auth.user,
      aksi: "tambah",
      modul: "kas",
      deskripsi: `Mencatat kas ${created.jenis} Rp${created.nominal.toLocaleString("id-ID")} — "${created.keterangan}".`,
    });
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err) {
    console.error("POST kas error:", err);
    return NextResponse.json({ error: "Gagal menyimpan transaksi kas." }, { status: 500 });
  }
}
