export interface TypingUser {
  id_user: number;
  nama: string;
}

interface TypingEntry extends TypingUser {
  expiresAt: number;
}

const TYPING_TTL_MS = 6_000;
const TYPING_TTL_SEC = Math.ceil(TYPING_TTL_MS / 1000);
const MAX_ROOMS_IN_MEMORY = 1_000;

const globalForTyping = globalThis as unknown as {
  __osimTypingStore?: Map<number, Map<number, TypingEntry>>;
};

function getMemoryStore(): Map<number, Map<number, TypingEntry>> {
  if (!globalForTyping.__osimTypingStore) {
    globalForTyping.__osimTypingStore = new Map();
  }
  return globalForTyping.__osimTypingStore;
}

function hasUpstashConfig(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() && process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  );
}

async function upstashPipeline(commands: unknown[][]): Promise<Array<{ result: unknown }>> {
  const baseUrl = process.env.UPSTASH_REDIS_REST_URL!.trim().replace(/\/+$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN!.trim();
  const res = await fetch(`${baseUrl}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Upstash typing error: ${res.status}`);
  }
  return (await res.json()) as Array<{ result: unknown }>;
}

function setMemoryTyping(roomId: number, user: TypingUser, typing: boolean) {
  const store = getMemoryStore();
  let roomMap = store.get(roomId);
  if (!typing) {
    roomMap?.delete(user.id_user);
    if (roomMap && roomMap.size === 0) store.delete(roomId);
    return;
  }
  if (!roomMap) {
    if (store.size >= MAX_ROOMS_IN_MEMORY) {
      const oldest = store.keys().next().value;
      if (oldest !== undefined) store.delete(oldest);
    }
    roomMap = new Map();
    store.set(roomId, roomMap);
  }
  roomMap.set(user.id_user, {
    ...user,
    expiresAt: Date.now() + TYPING_TTL_MS,
  });
}

function getMemoryTyping(roomId: number, excludeUserId: number): TypingUser[] {
  const store = getMemoryStore();
  const roomMap = store.get(roomId);
  if (!roomMap) return [];
  const now = Date.now();
  const active: TypingUser[] = [];
  for (const [uid, entry] of roomMap.entries()) {
    if (entry.expiresAt <= now) {
      roomMap.delete(uid);
      continue;
    }
    if (uid !== excludeUserId) {
      active.push({ id_user: entry.id_user, nama: entry.nama });
    }
  }
  if (roomMap.size === 0) store.delete(roomId);
  return active;
}

/** Catat/hapus status sedang mengetik di suatu ruang chat (TTL 6 detik). */
export async function setRoomTyping(
  roomId: number,
  user: TypingUser,
  typing: boolean
): Promise<void> {
  // Selalu perbarui memory lokal juga agar cepat pada single-instance
  setMemoryTyping(roomId, user, typing);

  if (!hasUpstashConfig()) return;
  try {
    const hashKey = `chat:typing:${roomId}`;
    const field = String(user.id_user);
    if (!typing) {
      await upstashPipeline([["HDEL", hashKey, field]]);
      return;
    }
    const payload = JSON.stringify({
      id_user: user.id_user,
      nama: user.nama,
      expiresAt: Date.now() + TYPING_TTL_MS,
    });
    await upstashPipeline([
      ["HSET", hashKey, field, payload],
      ["EXPIRE", hashKey, TYPING_TTL_SEC * 2],
    ]);
  } catch (err) {
    console.error("Set typing Redis fallback:", err);
  }
}

/** Ambil daftar anggota yang sedang mengetik di suatu ruang (selain user saat ini). */
export async function getRoomTypingUsers(
  roomId: number,
  excludeUserId: number
): Promise<TypingUser[]> {
  if (!hasUpstashConfig()) {
    return getMemoryTyping(roomId, excludeUserId);
  }
  try {
    const hashKey = `chat:typing:${roomId}`;
    const results = await upstashPipeline([["HGETALL", hashKey]]);
    const raw = results[0]?.result;
    if (!Array.isArray(raw) || raw.length === 0) {
      return [];
    }
    const now = Date.now();
    const active: TypingUser[] = [];
    const expiredFields: string[] = [];

    for (let i = 0; i < raw.length; i += 2) {
      const field = String(raw[i]);
      try {
        const parsed = JSON.parse(String(raw[i + 1])) as TypingEntry;
        if (!parsed.expiresAt || parsed.expiresAt <= now) {
          expiredFields.push(field);
          continue;
        }
        if (parsed.id_user !== excludeUserId) {
          active.push({ id_user: parsed.id_user, nama: parsed.nama });
        }
      } catch {
        expiredFields.push(field);
      }
    }

    if (expiredFields.length > 0) {
      void upstashPipeline([["HDEL", hashKey, ...expiredFields]]).catch(() => {});
    }
    return active;
  } catch (err) {
    console.error("Get typing Redis fallback:", err);
    return getMemoryTyping(roomId, excludeUserId);
  }
}
