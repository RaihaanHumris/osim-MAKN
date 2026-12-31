import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { CHAT_USER_SELECT, ensureBaseRoomsForUser } from "@/lib/chat";

export async function GET() {
  const auth = await requireRole(["admin", "pengurus"]);
  if (auth.error) return auth.error;

  try {
    await ensureBaseRoomsForUser(auth.user);

    const [participations, members] = await Promise.all([
      prisma.chatParticipant.findMany({
        where: { id_user: auth.user.id_user },
        select: {
          id_room: true,
          last_read_at: true,
          room: {
            select: {
              id_room: true,
              tipe: true,
              kode: true,
              nama: true,
              bidang: true,
              updated_at: true,
              participants: {
                select: {
                  user: { select: CHAT_USER_SELECT },
                },
              },
              messages: {
                orderBy: { id_message: "desc" },
                take: 1,
                select: {
                  id_message: true,
                  isi: true,
                  created_at: true,
                  deleted_at: true,
                  user: { select: { id_user: true, nama: true } },
                },
              },
            },
          },
        },
      }),
      prisma.user.findMany({
        where: {
          role: { in: ["admin", "pengurus"] },
          NOT: { id_user: auth.user.id_user },
        },
        orderBy: [{ role: "asc" }, { nama: "asc" }],
        select: CHAT_USER_SELECT,
      }),
    ]);

    const rooms = await Promise.all(
      participations.map(async (p) => {
        const room = p.room;
        // Jika user pindah bidang, sembunyikan ruang sekbid lama yang bukan haknya lagi
        if (room.tipe === "sekbid" && auth.user.role !== "admin") {
          const userBidang = auth.user.jabatan?.bidang.trim().toLowerCase();
          const roomBidang = room.bidang?.trim().toLowerCase();
          if (!userBidang || !roomBidang || userBidang !== roomBidang) {
            return null;
          }
        }

        const unreadCount = await prisma.chatMessage.count({
          where: {
            id_room: room.id_room,
            deleted_at: null,
            id_user: { not: auth.user.id_user },
            created_at: { gt: p.last_read_at },
          },
        });

        const peer =
          room.tipe === "dm"
            ? room.participants.find((part) => part.user.id_user !== auth.user.id_user)?.user ??
              null
            : null;

        const lastRaw = room.messages[0] ?? null;
        const lastMessage = lastRaw
          ? {
              id_message: lastRaw.id_message,
              isi: lastRaw.deleted_at ? "Pesan ini telah dihapus." : lastRaw.isi,
              deleted: Boolean(lastRaw.deleted_at),
              created_at: lastRaw.created_at,
              sender_nama: lastRaw.user.nama,
              is_mine: lastRaw.user.id_user === auth.user.id_user,
            }
          : null;

        return {
          id_room: room.id_room,
          tipe: room.tipe,
          nama: room.tipe === "dm" && peer ? peer.nama : room.nama,
          bidang: room.bidang,
          updated_at: room.updated_at,
          unreadCount,
          peer,
          memberCount: room.participants.length,
          lastMessage,
        };
      })
    );

    const visibleRooms = rooms
      .filter((r): r is NonNullable<typeof r> => r !== null)
      .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());

    return NextResponse.json({
      rooms: visibleRooms,
      members,
    });
  } catch (err) {
    console.error("GET chat rooms error:", err);
    return NextResponse.json({ error: "Gagal memuat daftar ruang chat." }, { status: 500 });
  }
}
