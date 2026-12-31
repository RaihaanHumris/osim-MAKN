import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { CHAT_USER_SELECT, dmRoomCode } from "@/lib/chat";
import { chatDmCreateSchema, firstZodError } from "@/lib/validation";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const auth = await requireRole(["admin", "pengurus"]);
  if (auth.error) return auth.error;

  const rl = await checkRateLimit({
    key: `chat:dm:${auth.user.id_user}`,
    limit: 20,
    windowMs: 10 * 60 * 1000,
  });
  if (!rl.allowed) {
    return rateLimitResponse(rl.retryAfterSeconds, "Terlalu banyak membuka obrolan baru.");
  }

  try {
    const body = await req.json();
    const parsed = chatDmCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    }

    const targetId = parsed.data.target_user_id;
    if (targetId === auth.user.id_user) {
      return NextResponse.json(
        { error: "Tidak dapat membuat chat pribadi dengan diri sendiri." },
        { status: 400 }
      );
    }

    const target = await prisma.user.findUnique({
      where: { id_user: targetId },
      select: CHAT_USER_SELECT,
    });
    if (!target || (target.role !== "admin" && target.role !== "pengurus")) {
      return NextResponse.json({ error: "Pengurus tujuan tidak ditemukan." }, { status: 404 });
    }

    const kode = dmRoomCode(auth.user.id_user, target.id_user);
    const room = await prisma.$transaction(async (tx) => {
      const created = await tx.chatRoom.upsert({
        where: { kode },
        update: {},
        create: {
          tipe: "dm",
          kode,
          nama: "Pesan Pribadi",
          bidang: null,
        },
        select: { id_room: true, tipe: true, updated_at: true },
      });

      await tx.chatParticipant.upsert({
        where: { id_room_id_user: { id_room: created.id_room, id_user: auth.user.id_user } },
        update: {},
        create: { id_room: created.id_room, id_user: auth.user.id_user },
      });

      await tx.chatParticipant.upsert({
        where: { id_room_id_user: { id_room: created.id_room, id_user: target.id_user } },
        update: {},
        create: { id_room: created.id_room, id_user: target.id_user },
      });

      return created;
    });

    return NextResponse.json(
      {
        room: {
          id_room: room.id_room,
          tipe: room.tipe,
          nama: target.nama,
          bidang: null,
          updated_at: room.updated_at,
          unreadCount: 0,
          peer: target,
          memberCount: 2,
          lastMessage: null,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST chat dm error:", err);
    return NextResponse.json({ error: "Gagal membuka percakapan pribadi." }, { status: 500 });
  }
}
