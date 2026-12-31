import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { parsePositiveInt } from "@/lib/auth-rules";
import { CHAT_USER_SELECT, canAccessChatRoom } from "@/lib/chat";
import { getRoomTypingUsers, setRoomTyping } from "@/lib/typing";
import { sendPushToUsers } from "@/lib/web-push";
import { chatMessageSchema, firstZodError } from "@/lib/validation";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";

const MESSAGE_BATCH_SIZE = 50;

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["admin", "pengurus"]);
  if (auth.error) return auth.error;

  const { id: rawId } = await context.params;
  const roomId = parsePositiveInt(rawId);
  if (!roomId) {
    return NextResponse.json({ error: "ID ruang chat tidak valid." }, { status: 400 });
  }

  try {
    const room = await prisma.chatRoom.findUnique({
      where: { id_room: roomId },
      select: {
        id_room: true,
        tipe: true,
        bidang: true,
        participants: {
          select: {
            id_user: true,
            last_read_at: true,
            user: {
              select: {
                id_user: true,
                nama: true,
                foto_profil: true,
              },
            },
          },
        },
      },
    });
    if (!room) {
      return NextResponse.json({ error: "Ruang chat tidak ditemukan." }, { status: 404 });
    }

    const isParticipant = room.participants.some((p) => p.id_user === auth.user.id_user);
    if (!canAccessChatRoom(auth.user, room, isParticipant)) {
      return NextResponse.json(
        { error: "Anda tidak memiliki akses ke ruang chat ini." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const afterRaw = searchParams.get("after");
    const beforeRaw = searchParams.get("before");
    const markRead = searchParams.get("markRead") !== "false";

    const afterId = afterRaw ? parsePositiveInt(afterRaw) : null;
    const beforeId = beforeRaw ? parsePositiveInt(beforeRaw) : null;

    let rows;
    if (afterId) {
      rows = await prisma.chatMessage.findMany({
        where: { id_room: roomId, id_message: { gt: afterId } },
        orderBy: { id_message: "asc" },
        take: MESSAGE_BATCH_SIZE,
        select: {
          id_message: true,
          id_room: true,
          isi: true,
          created_at: true,
          deleted_at: true,
          user: { select: CHAT_USER_SELECT },
        },
      });
    } else if (beforeId) {
      const older = await prisma.chatMessage.findMany({
        where: { id_room: roomId, id_message: { lt: beforeId } },
        orderBy: { id_message: "desc" },
        take: MESSAGE_BATCH_SIZE,
        select: {
          id_message: true,
          id_room: true,
          isi: true,
          created_at: true,
          deleted_at: true,
          user: { select: CHAT_USER_SELECT },
        },
      });
      rows = older.reverse();
    } else {
      const latest = await prisma.chatMessage.findMany({
        where: { id_room: roomId },
        orderBy: { id_message: "desc" },
        take: MESSAGE_BATCH_SIZE,
        select: {
          id_message: true,
          id_room: true,
          isi: true,
          created_at: true,
          deleted_at: true,
          user: { select: CHAT_USER_SELECT },
        },
      });
      rows = latest.reverse();
    }

    if (markRead) {
      await prisma.chatParticipant.upsert({
        where: { id_room_id_user: { id_room: roomId, id_user: auth.user.id_user } },
        update: { last_read_at: new Date() },
        create: { id_room: roomId, id_user: auth.user.id_user, last_read_at: new Date() },
      });
    }

    const messages = rows.map((m) => ({
      id_message: m.id_message,
      id_room: m.id_room,
      isi: m.deleted_at ? "Pesan ini telah dihapus." : m.isi,
      deleted: Boolean(m.deleted_at),
      created_at: m.created_at,
      user: m.user,
    }));

    const [readers, typingUsers] = await Promise.all([
      Promise.resolve(
        room.participants
          .filter((p) => p.id_user !== auth.user.id_user)
          .map((p) => ({
            id_user: p.user.id_user,
            nama: p.user.nama,
            foto_profil: p.user.foto_profil,
            last_read_at: p.last_read_at,
          }))
      ),
      getRoomTypingUsers(roomId, auth.user.id_user),
    ]);

    return NextResponse.json({
      messages,
      readers,
      typingUsers,
      hasMore: !afterId && rows.length === MESSAGE_BATCH_SIZE,
    });
  } catch (err) {
    console.error("GET chat messages error:", err);
    return NextResponse.json({ error: "Gagal memuat pesan." }, { status: 500 });
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["admin", "pengurus"]);
  if (auth.error) return auth.error;

  const rl = await checkRateLimit({
    key: `chat:msg:${auth.user.id_user}`,
    limit: 30,
    windowMs: 60 * 1000,
  });
  if (!rl.allowed) {
    return rateLimitResponse(
      rl.retryAfterSeconds,
      "Anda mengirim pesan terlalu cepat. Tunggu sebentar ya."
    );
  }

  const { id: rawId } = await context.params;
  const roomId = parsePositiveInt(rawId);
  if (!roomId) {
    return NextResponse.json({ error: "ID ruang chat tidak valid." }, { status: 400 });
  }

  try {
    const body = await req.json();
    const parsed = chatMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    }

    const room = await prisma.chatRoom.findUnique({
      where: { id_room: roomId },
      select: {
        id_room: true,
        tipe: true,
        nama: true,
        bidang: true,
        participants: {
          select: { id_user: true },
        },
      },
    });
    if (!room) {
      return NextResponse.json({ error: "Ruang chat tidak ditemukan." }, { status: 404 });
    }

    const isParticipant = room.participants.some((p) => p.id_user === auth.user.id_user);
    if (!canAccessChatRoom(auth.user, room, isParticipant)) {
      return NextResponse.json(
        { error: "Anda tidak memiliki akses untuk mengirim pesan di ruang ini." },
        { status: 403 }
      );
    }

    const now = new Date();
    const created = await prisma.$transaction(async (tx) => {
      const msg = await tx.chatMessage.create({
        data: {
          id_room: roomId,
          id_user: auth.user.id_user,
          isi: parsed.data.isi,
        },
        select: {
          id_message: true,
          id_room: true,
          isi: true,
          created_at: true,
          deleted_at: true,
          user: { select: CHAT_USER_SELECT },
        },
      });

      await tx.chatRoom.update({
        where: { id_room: roomId },
        data: { updated_at: now },
      });

      await tx.chatParticipant.upsert({
        where: { id_room_id_user: { id_room: roomId, id_user: auth.user.id_user } },
        update: { last_read_at: now },
        create: { id_room: roomId, id_user: auth.user.id_user, last_read_at: now },
      });

      return msg;
    });

    // Bersihkan status sedang mengetik begitu pesan terkirim
    await setRoomTyping(
      roomId,
      { id_user: auth.user.id_user, nama: auth.user.nama },
      false
    );

    // Kirim Web Push ke seluruh anggota lain di ruang ini (muncul walau layar HP mati / app ditutup)
    const recipientIds = room.participants
      .map((p) => p.id_user)
      .filter((uid) => uid !== auth.user.id_user);
    if (recipientIds.length > 0) {
      const pushTitle =
        room.tipe === "dm"
          ? auth.user.nama
          : `${auth.user.nama} · ${room.nama}`;
      void sendPushToUsers(recipientIds, {
        title: pushTitle,
        body: parsed.data.isi,
        url: `/dashboard/chat?room=${roomId}`,
        tag: `osim-chat-room-${roomId}`,
      });
    }

    return NextResponse.json(
      {
        message: {
          id_message: created.id_message,
          id_room: created.id_room,
          isi: created.isi,
          deleted: false,
          created_at: created.created_at,
          user: created.user,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST chat message error:", err);
    return NextResponse.json({ error: "Gagal mengirim pesan." }, { status: 500 });
  }
}
