import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { parsePositiveInt } from "@/lib/auth-rules";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["admin", "pengurus"]);
  if (auth.error) return auth.error;

  const { id: rawId } = await context.params;
  const messageId = parsePositiveInt(rawId);
  if (!messageId) {
    return NextResponse.json({ error: "ID pesan tidak valid." }, { status: 400 });
  }

  try {
    const existing = await prisma.chatMessage.findUnique({
      where: { id_message: messageId },
      select: {
        id_message: true,
        id_user: true,
        deleted_at: true,
        room: { select: { tipe: true } },
      },
    });
    if (!existing || existing.deleted_at) {
      return NextResponse.json({ error: "Pesan tidak ditemukan." }, { status: 404 });
    }

    const isOwner = existing.id_user === auth.user.id_user;
    // Di DM privat hanya pengirim yang boleh menghapus pesannya sendiri; di grup Admin boleh moderasi
    const canModerate = existing.room.tipe !== "dm" && auth.user.role === "admin";
    if (!isOwner && !canModerate) {
      return NextResponse.json(
        { error: "Anda tidak memiliki izin untuk menghapus pesan ini." },
        { status: 403 }
      );
    }

    await prisma.chatMessage.update({
      where: { id_message: messageId },
      data: { deleted_at: new Date(), isi: "" },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE chat message error:", err);
    return NextResponse.json({ error: "Gagal menghapus pesan." }, { status: 500 });
  }
}
