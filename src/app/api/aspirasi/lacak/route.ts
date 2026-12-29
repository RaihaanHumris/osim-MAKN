import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

export async function GET(req: Request) {
  const ip = getClientIp(req);
  const rl = await checkRateLimit({
    key: `aspirasi:lacak:${ip}`,
    limit: 20,
    windowMs: 5 * 60 * 1000,
  });
  if (!rl.allowed) {
    return rateLimitResponse(
      rl.retryAfterSeconds,
      `Terlalu banyak pencarian kode lacak. Coba lagi dalam ${rl.retryAfterSeconds} detik.`
    );
  }

  const { searchParams } = new URL(req.url);
  const kode = searchParams.get("kode")?.trim().toUpperCase() || "";

  if (!/^ASP-\d{4}-([A-F0-9]{6}|[A-F0-9]{12})$/.test(kode)) {
    return NextResponse.json(
      { error: "Format kode lacak tidak valid (contoh: ASP-2026-A1B2C3D4E5F6)." },
      { status: 400 }
    );
  }

  try {
    const item = await prisma.aspirasi.findUnique({
      where: { kode_lacak: kode },
      select: {
        kode_lacak: true,
        judul: true,
        pesan: true,
        status: true,
        tanggapan: true,
        tanggal_tanggapan: true,
        created_at: true,
        penanggap: { select: { nama: true } },
      },
    });

    if (!item) {
      return NextResponse.json(
        { error: "Kode lacak tidak ditemukan. Periksa kembali kode Anda." },
        { status: 404 }
      );
    }

    return NextResponse.json({ data: item });
  } catch (err) {
    console.error("GET lacak aspirasi error:", err);
    return NextResponse.json({ error: "Gagal mencari status aspirasi." }, { status: 500 });
  }
}
