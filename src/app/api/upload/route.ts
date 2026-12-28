import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { requireRole } from "@/lib/auth";
import { ALLOWED_IMAGE_MIME, detectImageExtension, MAX_UPLOAD_BYTES } from "@/lib/upload";

export async function POST(req: Request) {
  const auth = await requireRole(["admin", "pengurus"]);
  if (auth.error) return auth.error;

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
      return NextResponse.json({ error: "Format gambar harus JPG, JPEG, PNG, atau WebP." }, { status: 400 });
    }

    const buffer = new Uint8Array(await file.arrayBuffer());
    const detectedExt = detectImageExtension(buffer);
    if (!detectedExt) {
      return NextResponse.json({ error: "Isi file bukan gambar JPG, PNG, atau WebP yang valid." }, { status: 400 });
    }

    const filename = `${crypto.randomUUID()}${detectedExt}`;
    // shortcut: simpan lokal di public/uploads; gunakan Vercel Blob/S3 jika deploy ke serverless read-only
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, filename), buffer);

    return NextResponse.json({ url: `/uploads/${filename}` }, { status: 201 });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Gagal mengunggah gambar." }, { status: 500 });
  }
}
