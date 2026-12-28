import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { firstZodError, userCreateSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";

export async function GET(req: Request) {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() || "";
    const role = searchParams.get("role");
    const periode = searchParams.get("periode")?.trim() || "";

    const where: Prisma.UserWhereInput = {};
    if (q) {
      where.OR = [
        { nama: { contains: q, mode: "insensitive" } },
        { username: { contains: q, mode: "insensitive" } },
        { kelas: { contains: q, mode: "insensitive" } },
      ];
    }
    if (role === "admin" || role === "pengurus" || role === "siswa") {
      where.role = role;
    }
    if (periode && /^\d{4}\/\d{4}$/.test(periode)) {
      where.periode = periode;
    }

    const data = await prisma.user.findMany({
      where,
      orderBy: [{ periode: "desc" }, { role: "asc" }, { nama: "asc" }],
      select: {
        id_user: true,
        id_jabatan: true,
        nama: true,
        username: true,
        kelas: true,
        periode: true,
        foto_profil: true,
        role: true,
        created_at: true,
        updated_at: true,
        jabatan: {
          select: { id_jabatan: true, nama_jabatan: true, bidang: true },
        },
      },
    });
    return NextResponse.json({ data });
  } catch (err) {
    console.error("GET users error:", err);
    return NextResponse.json({ error: "Gagal memuat data pengguna." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = userCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const created = await prisma.user.create({
      data: {
        nama: parsed.data.nama,
        username: parsed.data.username,
        password: passwordHash,
        kelas: parsed.data.kelas || null,
        periode: parsed.data.periode,
        role: parsed.data.role,
        id_jabatan: parsed.data.id_jabatan ?? null,
      },
      select: {
        id_user: true,
        id_jabatan: true,
        nama: true,
        username: true,
        kelas: true,
        periode: true,
        foto_profil: true,
        role: true,
        jabatan: { select: { id_jabatan: true, nama_jabatan: true, bidang: true } },
      },
    });

    await logAudit({
      user: auth.user,
      aksi: "tambah",
      modul: "user",
      deskripsi: `Menambahkan akun "${created.nama}" (@${created.username}, ${created.role}, periode ${created.periode}).`,
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json({ error: "Username sudah digunakan." }, { status: 409 });
    }
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2003") {
      return NextResponse.json({ error: "Jabatan yang dipilih tidak valid." }, { status: 400 });
    }
    console.error("POST users error:", err);
    return NextResponse.json({ error: "Gagal menambahkan pengguna." }, { status: 500 });
  }
}
