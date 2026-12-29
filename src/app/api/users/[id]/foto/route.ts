import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { parsePositiveInt } from "@/lib/auth-rules";
import {
  ALLOWED_IMAGE_MIME,
  detectImageExtension,
  extToImageContentType,
  extractProfilePhotoKey,
  MAX_PROFILE_PHOTO_BYTES,
  PROFILE_PHOTO_ROUTE_PREFIX,
} from "@/lib/upload";
import { deleteS3Object, getMissingS3Env, hasS3Config, uploadS3Object } from "@/lib/s3";
import { logAudit } from "@/lib/audit";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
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
      { error: `Upload foto memerlukan object storage. Env var belum diset: ${getMissingS3Env().join(", ")}.` },
      { status: 500 }
    );
  }

  const { id: rawId } = await context.params;
  const id = parsePositiveInt(rawId);
  if (!id) {
    return NextResponse.json({ error: "ID pengguna tidak valid." }, { status: 400 });
  }

  if (auth.user.role !== "admin" && auth.user.id_user !== id) {
    return NextResponse.json(
      { error: "Anda hanya dapat mengubah foto profil Anda sendiri." },
      { status: 403 }
    );
  }

  let uploadedKey: string | null = null;
  try {
    const existing = await prisma.user.findUnique({
      where: { id_user: id },
      select: { id_user: true, nama: true, foto_profil: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Pengguna tidak ditemukan." }, { status: 404 });
    }

    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File foto wajib dipilih." }, { status: 400 });
    }
    if (file.size === 0 || file.size > MAX_PROFILE_PHOTO_BYTES) {
      return NextResponse.json({ error: "Ukuran foto profil maksimal 3 MB." }, { status: 400 });
    }
    if (!ALLOWED_IMAGE_MIME.has(file.type)) {
      return NextResponse.json(
        { error: "Format foto harus JPG, JPEG, PNG, atau WebP." },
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

    // Simpan hanya path referensi di DB; binary gambar disimpan di object storage S3
    const newKey = `pengurus-${id}-${crypto.randomUUID()}${detectedExt}`;
    await uploadS3Object(newKey, buffer, extToImageContentType(detectedExt));
    uploadedKey = newKey;

    const newUrl = `${PROFILE_PHOTO_ROUTE_PREFIX}${newKey}`;
    const updated = await prisma.user.update({
      where: { id_user: id },
      data: { foto_profil: newUrl },
      select: { id_user: true, foto_profil: true },
    });

    // Hapus foto lama langsung dari storage agar hanya 1 foto yang tersimpan per pengurus
    const oldKey = extractProfilePhotoKey(existing.foto_profil);
    if (oldKey && oldKey !== newKey) {
      await deleteS3Object(oldKey).catch((err) => {
        console.error("Gagal menghapus foto lama dari storage:", err);
      });
    }

    await logAudit({
      user: auth.user,
      aksi: "unggah",
      modul: "foto_profil",
      deskripsi: `Mengunggah/mengganti foto profil "${existing.nama}".`,
    });

    return NextResponse.json({ data: updated }, { status: 200 });
  } catch (err) {
    if (uploadedKey) {
      await deleteS3Object(uploadedKey).catch(() => {});
    }
    console.error("Upload foto profil error:", err);
    const message =
      err instanceof Error ? err.message : "Gagal mengunggah foto profil.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["admin", "pengurus"]);
  if (auth.error) return auth.error;

  const { id: rawId } = await context.params;
  const id = parsePositiveInt(rawId);
  if (!id) {
    return NextResponse.json({ error: "ID pengguna tidak valid." }, { status: 400 });
  }

  if (auth.user.role !== "admin" && auth.user.id_user !== id) {
    return NextResponse.json(
      { error: "Anda hanya dapat menghapus foto profil Anda sendiri." },
      { status: 403 }
    );
  }

  try {
    const existing = await prisma.user.findUnique({
      where: { id_user: id },
      select: { id_user: true, nama: true, foto_profil: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Pengguna tidak ditemukan." }, { status: 404 });
    }

    const oldKey = extractProfilePhotoKey(existing.foto_profil);
    if (oldKey) {
      await deleteS3Object(oldKey);
    }

    await prisma.user.update({
      where: { id_user: id },
      data: { foto_profil: null },
    });
    await logAudit({
      user: auth.user,
      aksi: "hapus",
      modul: "foto_profil",
      deskripsi: `Menghapus foto profil "${existing.nama}".`,
    });

    return NextResponse.json({ ok: true, data: { id_user: id, foto_profil: null } });
  } catch (err) {
    console.error("Delete foto profil error:", err);
    const message =
      err instanceof Error && err.message.includes("AWS_S3_BUCKET")
        ? err.message
        : "Gagal menghapus foto profil.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
