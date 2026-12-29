import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { aspirasiPublikSchema, firstZodError } from "@/lib/validation";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

function generateTrackingCode(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(6).toString("hex").toUpperCase();
  return `ASP-${year}-${suffix}`;
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = await checkRateLimit({
    key: `aspirasi:publik:${ip}`,
    limit: 5,
    windowMs: 10 * 60 * 1000,
  });
  if (!rl.allowed) {
    return rateLimitResponse(
      rl.retryAfterSeconds,
      `Terlalu banyak aspirasi dikirim dari jaringan Anda. Silakan tunggu ${rl.retryAfterSeconds} detik.`
    );
  }

  try {
    const body = await req.json();
    const parsed = aspirasiPublikSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    }

    // Honeypot anti-spam: bila field tersembunyi terisi, balas sukses palsu tanpa menyimpan
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return NextResponse.json({ data: { kode_lacak: generateTrackingCode() } }, { status: 201 });
    }

    let kodeLacak = generateTrackingCode();
    for (let attempt = 0; attempt < 3; attempt++) {
      const exists = await prisma.aspirasi.findUnique({
        where: { kode_lacak: kodeLacak },
        select: { id_aspirasi: true },
      });
      if (!exists) break;
      kodeLacak = generateTrackingCode();
    }

    const created = await prisma.aspirasi.create({
      data: {
        id_user: null,
        kode_lacak: kodeLacak,
        nama_pengirim: parsed.data.nama_pengirim || "Anonim",
        kelas_pengirim: parsed.data.kelas_pengirim || null,
        judul: parsed.data.judul,
        pesan: parsed.data.pesan,
        status: "menunggu",
        tanggapan: null,
        ditanggapi_oleh: null,
        tanggal_tanggapan: null,
      },
      select: {
        id_aspirasi: true,
        kode_lacak: true,
        judul: true,
        status: true,
        created_at: true,
      },
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err) {
    console.error("POST aspirasi publik error:", err);
    return NextResponse.json({ error: "Gagal mengirim aspirasi." }, { status: 500 });
  }
}
