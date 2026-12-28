import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession, requireRole } from "@/lib/auth";
import { canViewOsimContent } from "@/lib/auth-rules";
import { firstZodError, kegiatanSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";

export async function GET(req: Request) {
  try {
    const session = await getSession();
    const role = session?.role ?? null;
    const isStaff = canViewOsimContent(role);

    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() || "";
    const status = searchParams.get("status");
    const kategori = searchParams.get("kategori");
    const scope = searchParams.get("scope"); // "dashboard" untuk halaman kelola

    const where: Prisma.KegiatanWhereInput = {};

    if (!isStaff) {
      // Guest & Siswa: wajib publik dan sudah dipublikasikan/selesai
      if (kategori === "osim" || status === "draft") {
        return NextResponse.json({ data: [] });
      }
      where.kategori_kegiatan = "publik";
      if (status === "published" || status === "selesai") {
        where.status = status;
      } else {
        where.status = { in: ["published", "selesai"] };
      }
    } else {
      if (kategori === "publik" || kategori === "osim") {
        where.kategori_kegiatan = kategori;
      }
      if (status === "draft" || status === "published" || status === "selesai") {
        where.status = status;
        if (scope !== "dashboard" && role === "pengurus" && status === "draft") {
          where.id_user = session!.id_user;
        }
      }
      // Di luar dashboard, pengurus melihat published/selesai atau draft miliknya sendiri
      if (scope !== "dashboard" && role === "pengurus" && !status) {
        where.OR = [
          { status: { in: ["published", "selesai"] } },
          { status: "draft", id_user: session!.id_user },
        ];
      }
    }

    if (q) {
      where.AND = [
        ...(Array.isArray(where.AND) ? where.AND : []),
        {
          OR: [
            { judul: { contains: q, mode: "insensitive" } },
            { lokasi: { contains: q, mode: "insensitive" } },
          ],
        },
      ];
    }

    const data = await prisma.kegiatan.findMany({
      where,
      orderBy: [{ tanggal_kegiatan: "desc" }, { id_kegiatan: "desc" }],
      include: {
        user: { select: { id_user: true, nama: true, role: true } },
        _count: { select: { galeri: true } },
      },
    });

    return NextResponse.json({ data });
  } catch (err) {
    console.error("GET kegiatan error:", err);
    return NextResponse.json({ error: "Gagal memuat data kegiatan." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireRole(["admin", "pengurus"]);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = kegiatanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    }

    const created = await prisma.kegiatan.create({
      data: {
        id_user: auth.user.id_user,
        judul: parsed.data.judul,
        isi: parsed.data.isi,
        tanggal_kegiatan: new Date(`${parsed.data.tanggal_kegiatan}T00:00:00.000Z`),
        kategori_kegiatan: parsed.data.kategori_kegiatan,
        lokasi: parsed.data.lokasi,
        thumbnail: parsed.data.thumbnail,
        status: parsed.data.status,
      },
      include: {
        user: { select: { id_user: true, nama: true, role: true } },
      },
    });

    await logAudit({
      user: auth.user,
      aksi: "tambah",
      modul: "kegiatan",
      deskripsi: `Menambahkan kegiatan "${created.judul}" (${created.kategori_kegiatan}, ${created.status}).`,
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err) {
    console.error("POST kegiatan error:", err);
    return NextResponse.json({ error: "Gagal menyimpan kegiatan." }, { status: 500 });
  }
}
