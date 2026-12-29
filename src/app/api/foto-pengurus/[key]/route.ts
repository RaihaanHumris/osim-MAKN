import { NextResponse } from "next/server";
import { PROFILE_PHOTO_KEY_REGEX } from "@/lib/upload";
import { getS3Object } from "@/lib/s3";

export async function GET(
  _req: Request,
  context: { params: Promise<{ key: string }> }
) {
  const { key } = await context.params;
  if (!PROFILE_PHOTO_KEY_REGEX.test(key)) {
    return NextResponse.json({ error: "Foto tidak ditemukan." }, { status: 404 });
  }

  try {
    const s3Res = await getS3Object(key);
    if (s3Res.status === 404) {
      return NextResponse.json({ error: "Foto tidak ditemukan." }, { status: 404 });
    }
    if (!s3Res.ok) {
      return NextResponse.json({ error: "Gagal memuat foto." }, { status: 502 });
    }

    const contentType = s3Res.headers.get("content-type") || "image/jpeg";
    const data = await s3Res.arrayBuffer();

    return new Response(data, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": "inline",
        "X-Content-Type-Options": "nosniff",
        // Key mengandung UUID unik sehingga aman di-cache permanen sampai foto diganti
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (err) {
    console.error("Serve foto profil error:", err);
    return NextResponse.json({ error: "Gagal memuat foto." }, { status: 500 });
  }
}
