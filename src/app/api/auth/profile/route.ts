import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { firstZodError, profileUpdateSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";

export async function PATCH(req: Request) {
  const auth = await requireRole(["admin", "pengurus"]);
  if (auth.error) return auth.error;

  const rl = await checkRateLimit({
    key: `profile:${auth.user.id_user}`,
    limit: 10,
    windowMs: 15 * 60 * 1000,
  });
  if (!rl.allowed) {
    return rateLimitResponse(
      rl.retryAfterSeconds,
      `Terlalu banyak perubahan profil. Coba lagi dalam ${rl.retryAfterSeconds} detik.`
    );
  }

  try {
    const body = await req.json();
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    }

    const { nama, username } = parsed.data;
    const namaChanged = nama !== auth.user.nama;
    const usernameChanged = username !== auth.user.username;

    if (!namaChanged && !usernameChanged) {
      return NextResponse.json({
        data: {
          id_user: auth.user.id_user,
          nama: auth.user.nama,
          username: auth.user.username,
        },
        message: "Tidak ada perubahan yang disimpan.",
      });
    }

    // Cek bentrok username secara case-insensitive bila username diubah
    if (username.toLowerCase() !== auth.user.username.toLowerCase()) {
      const taken = await prisma.user.findFirst({
        where: {
          username: { equals: username, mode: "insensitive" },
          NOT: { id_user: auth.user.id_user },
        },
        select: { id_user: true },
      });
      if (taken) {
        return NextResponse.json(
          { error: "Username sudah digunakan oleh akun lain." },
          { status: 409 }
        );
      }
    }

    const updated = await prisma.user.update({
      where: { id_user: auth.user.id_user },
      data: { nama, username },
      select: {
        id_user: true,
        nama: true,
        username: true,
      },
    });

    await logAudit({
      user: { id_user: auth.user.id_user, nama: updated.nama, role: auth.user.role },
      aksi: "ubah",
      modul: "user",
      deskripsi: `Memperbarui profil sendiri: "${auth.user.nama}" (@${auth.user.username}) → "${updated.nama}" (@${updated.username}).`,
    });

    return NextResponse.json({
      data: updated,
      message: "Nama dan username berhasil diperbarui.",
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json(
        { error: "Username sudah digunakan oleh akun lain." },
        { status: 409 }
      );
    }
    console.error("PATCH profile error:", err);
    return NextResponse.json({ error: "Gagal memperbarui profil." }, { status: 500 });
  }
}
