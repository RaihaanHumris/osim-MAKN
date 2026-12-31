import { prisma } from "@/lib/prisma";
import type { SessionUser } from "@/lib/auth";
import type { ChatRoomType } from "@prisma/client";

export const GLOBAL_ROOM_CODE = "global";

export function sekbidRoomCode(bidang: string): string {
  return `sekbid:${bidang.trim().toLowerCase()}`;
}

export function dmRoomCode(userIdA: number, userIdB: number): string {
  const [low, high] = userIdA < userIdB ? [userIdA, userIdB] : [userIdB, userIdA];
  return `dm:${low}:${high}`;
}

/** Otorisasi ketat akses ruang chat (anti-IDOR). */
export function canAccessChatRoom(
  user: SessionUser,
  room: { tipe: ChatRoomType; bidang: string | null },
  isParticipant: boolean
): boolean {
  if (room.tipe === "global") {
    return user.role === "admin" || user.role === "pengurus";
  }
  if (room.tipe === "sekbid") {
    if (user.role === "admin") return true;
    const userBidang = user.jabatan?.bidang.trim().toLowerCase();
    const roomBidang = room.bidang?.trim().toLowerCase();
    return Boolean(userBidang && roomBidang && userBidang === roomBidang);
  }
  // DM bersifat privat penuh: hanya peserta terdaftar yang boleh mengakses
  return isParticipant;
}

/** Pastikan ruang global & ruang sekbid yang relevan ada serta user terdaftar sebagai peserta. */
export async function ensureBaseRoomsForUser(user: SessionUser): Promise<void> {
  const globalRoom = await prisma.chatRoom.upsert({
    where: { kode: GLOBAL_ROOM_CODE },
    update: {},
    create: {
      tipe: "global",
      kode: GLOBAL_ROOM_CODE,
      nama: "Semua Pengurus OSIM",
      bidang: null,
    },
    select: { id_room: true },
  });

  await prisma.chatParticipant.upsert({
    where: { id_room_id_user: { id_room: globalRoom.id_room, id_user: user.id_user } },
    update: {},
    create: { id_room: globalRoom.id_room, id_user: user.id_user },
  });

  const bidangSet = new Set<string>();
  if (user.jabatan?.bidang?.trim()) {
    bidangSet.add(user.jabatan.bidang.trim());
  }

  // Admin/Pembina otomatis tergabung ke semua ruang sekbid agar bisa berkoordinasi lintas bidang
  if (user.role === "admin") {
    const allBidang = await prisma.jabatan.findMany({
      select: { bidang: true },
      distinct: ["bidang"],
    });
    for (const row of allBidang) {
      if (row.bidang.trim()) bidangSet.add(row.bidang.trim());
    }
  }

  for (const bidang of bidangSet) {
    const kode = sekbidRoomCode(bidang);
    const room = await prisma.chatRoom.upsert({
      where: { kode },
      update: {},
      create: {
        tipe: "sekbid",
        kode,
        nama: bidang,
        bidang,
      },
      select: { id_room: true },
    });

    await prisma.chatParticipant.upsert({
      where: { id_room_id_user: { id_room: room.id_room, id_user: user.id_user } },
      update: {},
      create: { id_room: room.id_room, id_user: user.id_user },
    });
  }
}

/** Hitung total pesan belum dibaca di seluruh ruang chat milik user. */
export async function getUnreadChatCount(userId: number): Promise<number> {
  try {
    const participations = await prisma.chatParticipant.findMany({
      where: { id_user: userId },
      select: { id_room: true, last_read_at: true },
    });
    if (participations.length === 0) return 0;

    const counts = await Promise.all(
      participations.map((p) =>
        prisma.chatMessage.count({
          where: {
            id_room: p.id_room,
            deleted_at: null,
            id_user: { not: userId },
            created_at: { gt: p.last_read_at },
          },
        })
      )
    );
    return counts.reduce((sum, n) => sum + n, 0);
  } catch {
    return 0;
  }
}

export const CHAT_USER_SELECT = {
  id_user: true,
  nama: true,
  username: true,
  foto_profil: true,
  role: true,
  jabatan: {
    select: {
      nama_jabatan: true,
      bidang: true,
    },
  },
} as const;
