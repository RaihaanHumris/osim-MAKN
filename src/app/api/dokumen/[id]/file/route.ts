import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { parsePositiveInt } from "@/lib/auth-rules";
import { DOKUMEN_KEY_REGEX } from "@/lib/upload";
import { getS3Object } from "@/lib/s3";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: rawId } = await context.params;
  const id = parsePositiveInt(rawId);
  if (!id) return NextResponse.json({ error: "ID dokumen tidak valid." }, { status: 400 });

  try {
    const doc = await prisma.dokumen.findUnique({
      where: { id_dokumen: id },
      select: { file_key: true, nama_file: true, publik: true },
    });
    if (!doc || !DOKUMEN_KEY_REGEX.test(doc.file_key)) {
      return NextResponse.json({ error: "Dokumen tidak ditemukan." }, { status: 404 });
    }

    if (!doc.publik) {
      const session = await getSession();
      if (!session || (session.role !== "admin" && session.role !== "pengurus")) {
        return NextResponse.json({ error: "Dokumen internal hanya untuk pengurus." }, { status: 403 });
      }
    }

    const s3Res = await getS3Object(doc.file_key);
    if (!s3Res.ok) {
      return NextResponse.json({ error: "Gagal mengambil file PDF." }, { status: 502 });
    }

    const safeName = doc.nama_file.replace(/[^\w.\- ]+/g, "_");
    const data = await s3Res.arrayBuffer();
    return new Response(data, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${safeName}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": doc.publik ? "public, max-age=86400" : "private, no-store",
      },
    });
  } catch (err) {
    console.error("Serve dokumen error:", err);
    return NextResponse.json({ error: "Gagal memuat dokumen." }, { status: 500 });
  }
}
