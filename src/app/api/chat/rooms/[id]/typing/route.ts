import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { parsePositiveInt } from "@/lib/auth-rules";
import { canAccessChatRoom } from "@/lib/chat";
import { setRoomTyping } from "@/lib/typing";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["admin", "pengurus"]);
  if (auth.error) return auth.error;

  const rl = await checkRateLimit({
    key: `chat:typing:${auth.user.id_user}`,
    limit: 60,
    windowMs: 60 * 1000,
  });
  if (!rl.allowed) {
    return rateLimitResponse(rl.retryAfterSeconds, "Terlalu banyak sinyal mengetik.");
  }

  const { id: rawId } = await context.params;
  const roomId = parsePositiveInt(rawId);
  if (!roomId) {
    return NextResponse.json({ error: "ID ruang chat tidak valid." }, { status: 400 });
  }

  try {
    const body = (await req.json().catch(() => ({}))) as { typing?: unknown };
    const typing = body.typing !== false;

    const room = await prisma.chatRoom.findUnique({
      where: { id_room: roomId },
      select: {
        id_room: true,
        tipe: true,
        bidang: true,
        participants: {
          where: { id_user: auth.user.id_user },
          select: { id_participant: true },
        },
      },
    });
    if (!room) {
      return NextResponse.json({ error: "Ruang chat tidak ditemukan." }, { status: 404 });
    }

    const isParticipant = room.participants.length > 0;
    if (!canAccessChatRoom(auth.user, room, isParticipant)) {
      return NextResponse.json({ error: "Tidak memiliki akses." }, { status: 403 });
    }

    await setRoomTyping(
      roomId,
      { id_user: auth.user.id_user, nama: auth.user.nama },
      typing
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST chat typing error:", err);
    return NextResponse.json({ error: "Gagal memperbarui status mengetik." }, { status: 500 });
  }
}
