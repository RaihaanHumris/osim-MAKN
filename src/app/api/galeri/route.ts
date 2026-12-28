import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession, requireRole } from "@/lib/auth";
import { canViewOsimContent, parsePositiveInt } from "@/lib/auth-rules";
import { firstZodError, galeriSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";

export async function GET(req: Request) {
  try {
    const session = await getSession();
    const isStaff = canViewOsimContent(session?.role ?? null);
    const { searchParams } = new URL(req.url);
    const kegiatanIdRaw = searchParams.get("kegiatanId");
    const q = searchParams.get("q")?.trim() || "";

    const where: Prisma.GaleriWhereInput = {};

    if (!isStaff) {
      where.OR = [
        { id_kegiatan: null },
        { kegiatan: { kategori_kegiatan: "publik", status: { in: ["published", "selesai"] } } },
      ];
    }

    if (kegiatanIdRaw === "none") {
      where.id_kegiatan = null;
    } else if (kegiatanIdRaw && kegiatanIdRaw !== "all") {
      const parsedId = parsePositiveInt(kegiatanIdRaw);
      if (!parsedId) {
        return NextResponse.json({ error: "Filter kegiatan tidak valid." }, { status: 400 });
      }
      where.id_kegiatan = parsedId;
    }

    if (q) {
      where.judul = { contains: q, mode: "insensitive" };
    }

    const data = await prisma.galeri.findMany({
      where,
      orderBy: { created_at: "desc" },
      include: {
        kegiatan: {
          select: { id_kegiatan: true, judul: true, kategori_kegiatan: true, status: true },
        },
        user: { select: { id_user: true, nama: true } },
      },
    });

    return NextResponse.json({ data });
  } catch (err) {
    console.error("GET galeri error:", err);
    return NextResponse.json({ error: "Gagal memuat galeri." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireRole(["admin", "pengurus"]);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = galeriSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    }

    const created = await prisma.galeri.create({
      data: {
        judul: parsed.data.judul,
        foto: parsed.data.foto,
        id_kegiatan: parsed.data.id_kegiatan ?? null,
        id_user: auth.user.id_user,
      },
      include: {
        kegiatan: { select: { id_kegiatan: true, judul: true, kategori_kegiatan: true, status: true } },
        user: { select: { id_user: true, nama: true } },
      },
    });

    await logAudit({
      user: auth.user,
      aksi: "tambah",
      modul: "galeri",
      deskripsi: `Menambahkan foto galeri "${created.judul}".`,
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2003") {
      return NextResponse.json({ error: "Kegiatan yang dipilih tidak valid." }, { status: 400 });
    }
    console.error("POST galeri error:", err);
    return NextResponse.json({ error: "Gagal menambahkan foto galeri." }, { status: 500 });
  }
}
