import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { getSession, requireRole } from "@/lib/auth";
import { isPdfBuffer, MAX_PDF_BYTES } from "@/lib/upload";
import { deleteS3Object, getMissingS3Env, hasS3Config, uploadS3Object } from "@/lib/s3";
import { logAudit } from "@/lib/audit";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";

const ALLOWED_KATEGORI = new Set(["juknis", "edaran", "rundown", "laporan", "lainnya"]);

export async function GET() {
  try {
    const session = await getSession();
    const isStaff = session?.role === "admin" || session?.role === "pengurus";

    const data = await prisma.dokumen.findMany({
      where: isStaff ? {} : { publik: true },
      orderBy: { created_at: "desc" },
      include: { user: { select: { nama: true } } },
    });
    return NextResponse.json({ data });
  } catch (err) {
    console.error("GET dokumen error:", err);
    return NextResponse.json({ error: "Gagal memuat dokumen." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireRole(["admin", "pengurus"]);
  if (auth.error) return auth.error;

  const rl = await checkRateLimit({
    key: `upload:${auth.user.id_user}`,
    limit: 20,
    windowMs: 10 * 60 * 1000,
  });
  if (!rl.allowed) {
    return rateLimitResponse(rl.retryAfterSeconds, "Terlalu banyak unggahan. Coba lagi nanti.");
  }

  if (process.env.NODE_ENV === "production" && !hasS3Config()) {
    return NextResponse.json(
      { error: `Upload PDF memerlukan object storage. Env var belum diset: ${getMissingS3Env().join(", ")}.` },
      { status: 500 }
    );
  }

  let uploadedKey: string | null = null;
  try {
    const formData = await req.formData();
    const judul = String(formData.get("judul") ?? "").trim();
    const rawKategori = String(formData.get("kategori") ?? "lainnya").trim().toLowerCase();
    const publik = String(formData.get("publik") ?? "true") !== "false";
    const file = formData.get("file");

    if (judul.length < 3 || judul.length > 150) {
      return NextResponse.json({ error: "Judul dokumen 3–150 karakter." }, { status: 400 });
    }
    const kategori = ALLOWED_KATEGORI.has(rawKategori) ? rawKategori : "lainnya";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File PDF wajib dipilih." }, { status: 400 });
    }
    if (file.size === 0 || file.size > MAX_PDF_BYTES) {
      return NextResponse.json({ error: "Ukuran PDF maksimal 10 MB." }, { status: 400 });
    }

    const buffer = new Uint8Array(await file.arrayBuffer());
    if (!isPdfBuffer(buffer)) {
      return NextResponse.json({ error: "File harus berformat PDF yang valid." }, { status: 400 });
    }

    const key = `doc-${crypto.randomUUID()}.pdf`;
    await uploadS3Object(key, buffer, "application/pdf");
    uploadedKey = key;

    const created = await prisma.dokumen.create({
      data: {
        id_user: auth.user.id_user,
        judul,
        kategori,
        file_key: key,
        nama_file: file.name.slice(0, 150) || "dokumen.pdf",
        ukuran_bytes: file.size,
        publik,
      },
      include: { user: { select: { nama: true } } },
    });

    await logAudit({
      user: auth.user,
      aksi: "unggah",
      modul: "dokumen",
      deskripsi: `Mengunggah dokumen PDF "${created.judul}" (${created.kategori}, ${created.publik ? "publik" : "internal"}).`,
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err) {
    if (uploadedKey) {
      await deleteS3Object(uploadedKey).catch(() => {});
    }
    console.error("POST dokumen error:", err);
    const msg = err instanceof Error ? err.message : "Gagal mengunggah dokumen PDF.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
