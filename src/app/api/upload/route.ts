import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { requireRole } from "@/lib/auth";
import {
  ALLOWED_IMAGE_MIME,
  detectImageExtension,
  extToImageContentType,
  MAX_UPLOAD_BYTES,
  MEDIA_ROUTE_PREFIX,
} from "@/lib/upload";
import { getMissingS3Env, hasS3Config, uploadS3Object } from "@/lib/s3";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";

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

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File gambar wajib dipilih." }, { status: 400 });
    }
    if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: "Ukuran gambar maksimal 5 MB." }, { status: 400 });
    }
    if (!ALLOWED_IMAGE_MIME.has(file.type)) {
      return NextResponse.json(
        { error: "Format gambar harus JPG, JPEG, PNG, atau WebP." },
        { status: 400 }
      );
    }

    const buffer = new Uint8Array(await file.arrayBuffer());
    const detectedExt = detectImageExtension(buffer);
    if (!detectedExt) {
      return NextResponse.json(
        { error: "Isi file bukan gambar JPG, PNG, atau WebP yang valid." },
        { status: 400 }
      );
    }

    // Utamakan Neon S3 / object storage agar bekerja permanen di Vercel serverless
    if (hasS3Config()) {
      const key = `media-${crypto.randomUUID()}${detectedExt}`;
      await uploadS3Object(key, buffer, extToImageContentType(detectedExt));
      return NextResponse.json({ url: `${MEDIA_ROUTE_PREFIX}${key}` }, { status: 201 });
    }

    // Di Vercel/production tanpa S3, filesystem bersifat read-only — tampilkan pesan jelas
    if (process.env.NODE_ENV === "production") {
      const missing = getMissingS3Env();
      return NextResponse.json(
        {
          error: `Upload gambar di Vercel memerlukan Neon S3. Env var belum diset: ${missing.join(", ")}.`,
        },
        { status: 500 }
      );
    }

    const filename = `${crypto.randomUUID()}${detectedExt}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, filename), buffer);

    return NextResponse.json({ url: `/uploads/${filename}` }, { status: 201 });
  } catch (err) {
    console.error("Upload error:", err);
    const detail = err instanceof Error ? err.message : "Gagal mengunggah gambar.";
    return NextResponse.json({ error: detail }, { status: 500 });
  }
}
