"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Bell,
  BellOff,
  Check,
  CheckCheck,
  Loader2,
  Lock,
  MessageCircle,
  Plus,
  Search,
  Send,
  Trash2,
  Users,
  X,
} from "lucide-react";
import type { ChatRoomType, Role } from "@prisma/client";
import { useToast } from "@/components/ToastProvider";
import { subscribeBrowserToPush } from "@/lib/push-client";
import { APP_TIMEZONE, getInitials, ROLE_LABEL } from "@/lib/format";

interface ChatUser {
  id_user: number;
  nama: string;
  username: string;
  foto_profil: string | null;
  role: Role;
  jabatan: { nama_jabatan: string; bidang: string } | null;
}

interface ChatRoomSummary {
  id_room: number;
  tipe: ChatRoomType;
  nama: string;
  bidang: string | null;
  updated_at: string;
  unreadCount: number;
  peer: ChatUser | null;
  memberCount: number;
  lastMessage: {
    id_message: number;
    isi: string;
    deleted: boolean;
    created_at: string;
    sender_nama: string;
    is_mine: boolean;
  } | null;
}

interface ChatMessageItem {
  id_message: number;
  id_room: number;
  isi: string;
  deleted: boolean;
  created_at: string;
  user: ChatUser;
}

interface ChatReader {
  id_user: number;
  nama: string;
  foto_profil: string | null;
  last_read_at: string;
}

interface TypingUser {
  id_user: number;
  nama: string;
}

function formatTimeShort(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const now = new Date();
  const sameDay =
    date.toLocaleDateString("id-ID", { timeZone: APP_TIMEZONE }) ===
    now.toLocaleDateString("id-ID", { timeZone: APP_TIMEZONE });
  if (sameDay) {
    return new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: APP_TIMEZONE,
    }).format(date);
  }
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    timeZone: APP_TIMEZONE,
  }).format(date);
}

function Avatar({ user, size = "md" }: { user?: ChatUser | null; size?: "sm" | "md" }) {
  const cls = size === "sm" ? "h-8 w-8 text-[11px]" : "h-10 w-10 text-xs";
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#065F46] font-bold text-white ${cls}`}
    >
      {user?.foto_profil ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.foto_profil}
          alt={user.nama}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        getInitials(user?.nama ?? "OS")
      )}
    </span>
  );
}

const ROOM_POLL_MS = 12_000;
const MSG_POLL_MS = 3_000;
const TYPING_PING_INTERVAL_MS = 3_000;

export function ChatClient({
  currentUserId,
  currentRole,
}: {
  currentUserId: number;
  currentRole: Role;
}) {
  const { showToast } = useToast();
  const [rooms, setRooms] = useState<ChatRoomSummary[]>([]);
  const [members, setMembers] = useState<ChatUser[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [roomSearch, setRoomSearch] = useState("");

  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [mobileView, setMobileView] = useState<"list" | "chat">("list");

  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [readers, setReaders] = useState<ChatReader[]>([]);
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
  const [readInfoMsg, setReadInfoMsg] = useState<ChatMessageItem | null>(null);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [hasMore, setHasMore] = useState(false);

  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const [dmModalOpen, setDmModalOpen] = useState(false);
  const [memberSearch, setMemberSearch] = useState("");
  const [openingDmId, setOpeningDmId] = useState<number | null>(null);

  const [notifPermission, setNotifPermission] = useState<NotificationPermission | "unsupported">(
    "unsupported"
  );

  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const lastMsgIdRef = useRef<number>(0);
  const lastTypingPingRef = useRef<number>(0);
  const typingStopTimerRef = useRef<number | null>(null);

  const sendTypingSignal = useCallback((roomId: number, typing: boolean) => {
    void fetch(`/api/chat/rooms/${roomId}/typing`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ typing }),
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setNotifPermission(Notification.permission);
    }
  }, []);

  const selectedRoom = useMemo(
    () => rooms.find((r) => r.id_room === selectedRoomId) ?? null,
    [rooms, selectedRoomId]
  );

  const scrollToBottom = useCallback(() => {
    const el = scrollBoxRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, []);

  const isNearBottom = useCallback(() => {
    const el = scrollBoxRef.current;
    if (!el) return true;
    return el.scrollHeight - el.scrollTop - el.clientHeight < 120;
  }, []);

  const fetchRooms = useCallback(
    async (selectFirstIfEmpty = false) => {
      try {
        const res = await fetch("/api/chat/rooms", { cache: "no-store" });
        if (!res.ok) return;
        const json = (await res.json()) as {
          rooms: ChatRoomSummary[];
          members: ChatUser[];
        };
        setRooms(json.rooms ?? []);
        setMembers(json.members ?? []);
        if (selectFirstIfEmpty && json.rooms?.length > 0) {
          const params =
            typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
          const roomParam = Number(params?.get("room"));
          const matched =
            Number.isSafeInteger(roomParam) && roomParam > 0
              ? json.rooms.find((r) => r.id_room === roomParam)
              : null;
          if (matched) {
            setSelectedRoomId(matched.id_room);
            setMobileView("chat");
          } else {
            setSelectedRoomId((prev) => prev ?? json.rooms[0].id_room);
          }
        }
      } catch {
        // abaikan error polling sesaat
      } finally {
        setLoadingRooms(false);
      }
    },
    []
  );

  // Load awal daftar ruang chat
  useEffect(() => {
    void fetchRooms(true);
  }, [fetchRooms]);

  // Polling daftar ruang & badge unread
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "hidden") return;
      void fetchRooms(false);
    }, ROOM_POLL_MS);
    return () => window.clearInterval(timer);
  }, [fetchRooms]);

  // Load riwayat pesan saat ruang berubah
  useEffect(() => {
    if (!selectedRoomId) return;
    let cancelled = false;
    setLoadingMsgs(true);
    setHasMore(false);
    setReaders([]);
    setTypingUsers([]);
    setReadInfoMsg(null);
    lastMsgIdRef.current = 0;
    lastTypingPingRef.current = 0;

    async function loadInitial() {
      try {
        const res = await fetch(`/api/chat/rooms/${selectedRoomId}/messages`, {
          cache: "no-store",
        });
        const json = await res.json();
        if (!res.ok) {
          if (!cancelled) showToast(json.error || "Gagal memuat pesan.", "error");
          return;
        }
        if (cancelled) return;
        const list: ChatMessageItem[] = json.messages ?? [];
        setMessages(list);
        setReaders(Array.isArray(json.readers) ? json.readers : []);
        setTypingUsers(Array.isArray(json.typingUsers) ? json.typingUsers : []);
        setHasMore(Boolean(json.hasMore));
        lastMsgIdRef.current = list[list.length - 1]?.id_message ?? 0;
        // Bersihkan badge unread ruang aktif
        setRooms((prev) =>
          prev.map((r) => (r.id_room === selectedRoomId ? { ...r, unreadCount: 0 } : r))
        );
        requestAnimationFrame(scrollToBottom);
      } catch {
        if (!cancelled) showToast("Gagal memuat riwayat chat.", "error");
      } finally {
        if (!cancelled) setLoadingMsgs(false);
      }
    }

    void loadInitial();
    return () => {
      cancelled = true;
    };
  }, [selectedRoomId, scrollToBottom, showToast]);

  // Polling pesan baru secara inkremental (?after=)
  useEffect(() => {
    if (!selectedRoomId) return;

    const timer = window.setInterval(async () => {
      if (document.visibilityState === "hidden") return;
      const afterId = lastMsgIdRef.current;
      try {
        const url = afterId
          ? `/api/chat/rooms/${selectedRoomId}/messages?after=${afterId}`
          : `/api/chat/rooms/${selectedRoomId}/messages`;
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) return;
        const json = (await res.json()) as {
          messages?: ChatMessageItem[];
          readers?: ChatReader[];
          typingUsers?: TypingUser[];
        };
        if (Array.isArray(json.readers)) {
          setReaders(json.readers);
        }
        if (Array.isArray(json.typingUsers)) {
          setTypingUsers(json.typingUsers);
        }
        const incoming = json.messages ?? [];
        if (incoming.length === 0) return;

        const stick = isNearBottom();
        setMessages((prev) => {
          const existingIds = new Set(prev.map((m) => m.id_message));
          const merged = [...prev];
          for (const msg of incoming) {
            if (!existingIds.has(msg.id_message)) merged.push(msg);
          }
          return merged;
        });
        lastMsgIdRef.current = Math.max(
          lastMsgIdRef.current,
          incoming[incoming.length - 1].id_message
        );

        const newest = incoming[incoming.length - 1];
        setRooms((prev) =>
          prev.map((r) =>
            r.id_room === selectedRoomId
              ? {
                  ...r,
                  unreadCount: 0,
                  updated_at: newest.created_at,
                  lastMessage: {
                    id_message: newest.id_message,
                    isi: newest.isi,
                    deleted: newest.deleted,
                    created_at: newest.created_at,
                    sender_nama: newest.user.nama,
                    is_mine: newest.user.id_user === currentUserId,
                  },
                }
              : r
          )
        );

        if (
          newest.user.id_user !== currentUserId &&
          typeof window !== "undefined" &&
          "Notification" in window &&
          Notification.permission === "granted" &&
          !document.hasFocus()
        ) {
          new Notification(newest.user.nama, {
            body: newest.deleted ? "Pesan dihapus" : newest.isi.slice(0, 120),
            icon: "/pwa-192x192.png",
          });
        }

        if (stick) {
          requestAnimationFrame(scrollToBottom);
        }
      } catch {
        // abaikan error polling sesaat
      }
    }, MSG_POLL_MS);

    return () => window.clearInterval(timer);
  }, [selectedRoomId, currentUserId, isNearBottom, scrollToBottom]);

  async function handleLoadOlder() {
    if (!selectedRoomId || messages.length === 0 || loadingOlder) return;
    setLoadingOlder(true);
    const oldestId = messages[0].id_message;
    const el = scrollBoxRef.current;
    const prevScrollHeight = el?.scrollHeight ?? 0;

    try {
      const res = await fetch(
        `/api/chat/rooms/${selectedRoomId}/messages?before=${oldestId}&markRead=false`,
        { cache: "no-store" }
      );
      if (!res.ok) return;
      const json = (await res.json()) as {
        messages?: ChatMessageItem[];
        hasMore?: boolean;
      };
      const older = json.messages ?? [];
      setMessages((prev) => {
        const existingIds = new Set(prev.map((m) => m.id_message));
        return [...older.filter((m) => !existingIds.has(m.id_message)), ...prev];
      });
      setHasMore(Boolean(json.hasMore));
      requestAnimationFrame(() => {
        if (el) el.scrollTop = el.scrollHeight - prevScrollHeight;
      });
    } finally {
      setLoadingOlder(false);
    }
  }

  async function handleSend(e?: React.FormEvent) {
    e?.preventDefault();
    const text = draft.trim();
    if (!text || !selectedRoomId || sending) return;

    setSending(true);
    try {
      const res = await fetch(`/api/chat/rooms/${selectedRoomId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isi: text }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal mengirim pesan.", "error");
        return;
      }
      const created: ChatMessageItem = json.message;
      setDraft("");
      lastTypingPingRef.current = 0;
      if (typingStopTimerRef.current) {
        window.clearTimeout(typingStopTimerRef.current);
        typingStopTimerRef.current = null;
      }
      setMessages((prev) => {
        if (prev.some((m) => m.id_message === created.id_message)) return prev;
        return [...prev, created];
      });
      lastMsgIdRef.current = Math.max(lastMsgIdRef.current, created.id_message);
      setRooms((prev) =>
        [
          ...prev.map((r) =>
            r.id_room === selectedRoomId
              ? {
                  ...r,
                  unreadCount: 0,
                  updated_at: created.created_at,
                  lastMessage: {
                    id_message: created.id_message,
                    isi: created.isi,
                    deleted: false,
                    created_at: created.created_at,
                    sender_nama: created.user.nama,
                    is_mine: true,
                  },
                }
              : r
          ),
        ].sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
      );
      requestAnimationFrame(scrollToBottom);
    } catch {
      showToast("Terjadi kesalahan koneksi.", "error");
    } finally {
      setSending(false);
    }
  }

  async function handleDeleteMessage(messageId: number) {
    try {
      const res = await fetch(`/api/chat/messages/${messageId}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menghapus pesan.", "error");
        return;
      }
      setMessages((prev) =>
        prev.map((m) =>
          m.id_message === messageId
            ? { ...m, deleted: true, isi: "Pesan ini telah dihapus." }
            : m
        )
      );
      showToast("Pesan dihapus.", "info");
    } catch {
      showToast("Terjadi kesalahan koneksi.", "error");
    }
  }

  async function handleStartDm(targetUserId: number) {
    setOpeningDmId(targetUserId);
    try {
      const res = await fetch("/api/chat/dm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target_user_id: targetUserId }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal membuka chat pribadi.", "error");
        return;
      }
      const dmRoom: ChatRoomSummary = json.room;
      setRooms((prev) => {
        if (prev.some((r) => r.id_room === dmRoom.id_room)) return prev;
        return [dmRoom, ...prev];
      });
      setSelectedRoomId(dmRoom.id_room);
      setMobileView("chat");
      setDmModalOpen(false);
      setMemberSearch("");
    } catch {
      showToast("Terjadi kesalahan koneksi.", "error");
    } finally {
      setOpeningDmId(null);
    }
  }

  async function handleToggleNotification() {
    if (typeof window === "undefined" || !("Notification" in window)) {
      showToast("Browser ini tidak mendukung notifikasi push.", "info");
      return;
    }

    if (Notification.permission === "default") {
      const result = await Notification.requestPermission();
      setNotifPermission(result);
      if (result === "denied") {
        showToast("Izin notifikasi ditolak di pengaturan browser.", "error");
        return;
      }
      if (result !== "granted") return;
    } else if (Notification.permission === "denied") {
      showToast("Izin notifikasi diblokir. Aktifkan kembali di pengaturan browser.", "error");
      return;
    }

    const subResult = await subscribeBrowserToPush();
    if (subResult.ok) {
      setNotifPermission("granted");
      showToast("Notifikasi push aktif! Pesan baru akan masuk walau layar HP terkunci.");
    } else if (subResult.reason === "ios_install_required") {
      showToast("Di iPhone, tambahkan web ke Layar Utama (Add to Home Screen) dulu.", "info");
    } else if (subResult.reason === "not_configured") {
      showToast("Notifikasi tab aktif. Server belum diset VAPID key untuk push latar belakang.", "info");
    } else {
      showToast("Gagal mendaftarkan perangkat untuk notifikasi push.", "error");
    }
  }

  function handleDraftChange(nextValue: string) {
    setDraft(nextValue);
    if (!selectedRoomId) return;

    if (!nextValue.trim()) {
      lastTypingPingRef.current = 0;
      if (typingStopTimerRef.current) {
        window.clearTimeout(typingStopTimerRef.current);
        typingStopTimerRef.current = null;
      }
      sendTypingSignal(selectedRoomId, false);
      return;
    }

    const now = Date.now();
    if (now - lastTypingPingRef.current >= TYPING_PING_INTERVAL_MS) {
      lastTypingPingRef.current = now;
      sendTypingSignal(selectedRoomId, true);
    }

    if (typingStopTimerRef.current) {
      window.clearTimeout(typingStopTimerRef.current);
    }
    const targetRoomId = selectedRoomId;
    typingStopTimerRef.current = window.setTimeout(() => {
      lastTypingPingRef.current = 0;
      sendTypingSignal(targetRoomId, false);
    }, 4_500);
  }

  function formatTypingText(list: TypingUser[]): string {
    if (list.length === 0) return "";
    const shortNames = list.map((u) => u.nama.split(" ")[0]);
    if (shortNames.length === 1) return `${shortNames[0]} sedang mengetik...`;
    if (shortNames.length === 2) return `${shortNames[0]} dan ${shortNames[1]} sedang mengetik...`;
    return `${shortNames[0]}, ${shortNames[1]}, dan ${shortNames.length - 2} lainnya sedang mengetik...`;
  }

  const lastOwnMessageId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].user.id_user === currentUserId && !messages[i].deleted) {
        return messages[i].id_message;
      }
    }
    return null;
  }, [messages, currentUserId]);

  function getReadersForMessage(msg: ChatMessageItem): ChatReader[] {
    const sentTime = new Date(msg.created_at).getTime();
    if (Number.isNaN(sentTime)) return [];
    return readers
      .filter((r) => new Date(r.last_read_at).getTime() >= sentTime)
      .sort(
        (a, b) => new Date(b.last_read_at).getTime() - new Date(a.last_read_at).getTime()
      );
  }

  function formatReadBySummary(msgReaders: ChatReader[], isDm: boolean): string {
    if (msgReaders.length === 0) return isDm ? "Terkirim" : "Belum dibaca";
    if (isDm) return "Dibaca";
    const firstNames = msgReaders.slice(0, 2).map((r) => r.nama.split(" ")[0]);
    const rest = msgReaders.length - firstNames.length;
    return rest > 0
      ? `Dibaca oleh ${firstNames.join(", ")} +${rest}`
      : `Dibaca oleh ${firstNames.join(", ")}`;
  }

  const filteredRooms = useMemo(() => {
    const q = roomSearch.trim().toLowerCase();
    if (!q) return rooms;
    return rooms.filter(
      (r) =>
        r.nama.toLowerCase().includes(q) ||
        (r.bidang ?? "").toLowerCase().includes(q) ||
        (r.peer?.jabatan?.nama_jabatan ?? "").toLowerCase().includes(q)
    );
  }, [rooms, roomSearch]);

  const groupedRooms = useMemo(
    () => ({
      global: filteredRooms.filter((r) => r.tipe === "global"),
      sekbid: filteredRooms.filter((r) => r.tipe === "sekbid"),
      dm: filteredRooms.filter((r) => r.tipe === "dm"),
    }),
    [filteredRooms]
  );

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.nama.toLowerCase().includes(q) ||
        m.username.toLowerCase().includes(q) ||
        (m.jabatan?.bidang ?? "").toLowerCase().includes(q) ||
        (m.jabatan?.nama_jabatan ?? "").toLowerCase().includes(q)
    );
  }, [members, memberSearch]);

  function selectRoom(roomId: number) {
    setSelectedRoomId(roomId);
    setMobileView("chat");
  }

  function renderRoomGroup(title: string, list: ChatRoomSummary[]) {
    if (list.length === 0) return null;
    return (
      <div className="space-y-1">
        <p className="px-3 pb-0.5 pt-2 text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
          {title}
        </p>
        {list.map((room) => {
          const active = room.id_room === selectedRoomId;
          return (
            <button
              key={room.id_room}
              type="button"
              onClick={() => selectRoom(room.id_room)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                active
                  ? "bg-[#065F46] text-white shadow-sm"
                  : "text-[#1C1917] hover:bg-[#ECFDF5]"
              }`}
            >
              {room.tipe === "dm" ? (
                <Avatar user={room.peer} />
              ) : (
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    active
                      ? "bg-white/20 text-white"
                      : room.tipe === "global"
                        ? "bg-[#E6F4EE] text-[#065F46]"
                        : "bg-[#FEF3C7] text-[#92400E]"
                  }`}
                >
                  {room.tipe === "global" ? (
                    <Users className="h-5 w-5" />
                  ) : (
                    <MessageCircle className="h-5 w-5" />
                  )}
                </span>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold">{room.nama}</p>
                  {room.lastMessage && (
                    <span
                      className={`shrink-0 text-[10px] tabular-nums ${
                        active ? "text-[#ECFDF5]/85" : "text-[#64748B]"
                      }`}
                    >
                      {formatTimeShort(room.lastMessage.created_at)}
                    </span>
                  )}
                </div>
                <div className="mt-0.5 flex items-center justify-between gap-2">
                  <p
                    className={`truncate text-xs ${
                      active ? "text-[#ECFDF5]/85" : "text-[#57534E]"
                    }`}
                  >
                    {room.lastMessage
                      ? room.lastMessage.deleted
                        ? "Pesan dihapus"
                        : room.tipe === "dm"
                          ? room.lastMessage.isi
                          : `${room.lastMessage.is_mine ? "Anda" : room.lastMessage.sender_nama}: ${room.lastMessage.isi}`
                      : room.tipe === "dm"
                        ? room.peer?.jabatan?.nama_jabatan ?? ROLE_LABEL[room.peer?.role ?? "pengurus"]
                        : "Belum ada pesan"}
                  </p>
                  {room.unreadCount > 0 && !active && (
                    <span className="shrink-0 rounded-full bg-[#B45309] px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-white">
                      {room.unreadCount > 99 ? "99+" : room.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#0F172A]">Ruang Chat Internal</h1>
          <p className="text-sm text-[#57534E]">
            Koordinasi seluruh pengurus, ruang per sekbid, dan pesan pribadi yang aman.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {notifPermission !== "unsupported" && (
            <button
              type="button"
              onClick={handleToggleNotification}
              className="btn-secondary px-3 py-2 text-xs"
              title="Notifikasi Browser"
            >
              {notifPermission === "granted" ? (
                <>
                  <Bell className="h-4 w-4 text-[#065F46]" />
                  <span>Notifikasi Aktif</span>
                </>
              ) : (
                <>
                  <BellOff className="h-4 w-4 text-[#64748B]" />
                  <span>Aktifkan Notifikasi</span>
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => setDmModalOpen(true)}
            className="btn-primary px-3.5 py-2 text-xs"
          >
            <Plus className="h-4 w-4" />
            <span>Pesan Pribadi</span>
          </button>
        </div>
      </div>

      {/* Container Chat 2 Kolom — di HP mode daftar ruang mengalir penuh agar tidak terpotong */}
      <div
        className={`grid overflow-hidden rounded-2xl border border-[#E7DFCE] bg-[#FFFDF8] shadow-sm lg:h-[calc(100dvh-195px)] lg:min-h-[420px] lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)] ${
          mobileView === "chat"
            ? "h-[calc(100dvh-235px)] min-h-[420px] grid-rows-[minmax(0,1fr)]"
            : "h-auto"
        }`}
      >
        {/* Daftar Ruang */}
        <aside
          className={`flex flex-col border-[#E7DFCE] bg-[#FFFDF8] lg:col-span-4 lg:flex lg:h-full lg:min-h-0 lg:overflow-hidden lg:border-r ${
            mobileView === "chat" ? "hidden" : "flex"
          }`}
        >
          <div className="shrink-0 border-b border-[#E7DFCE] p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="search"
                value={roomSearch}
                onChange={(e) => setRoomSearch(e.target.value)}
                placeholder="Cari grup atau nama pengurus..."
                className="input-osim py-2 pl-9 text-sm"
              />
            </div>
          </div>

          <div className="space-y-2 p-2 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
            {loadingRooms ? (
              <div className="flex items-center justify-center py-12 text-sm text-[#57534E]">
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#065F46]" />
                Memuat percakapan...
              </div>
            ) : filteredRooms.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-[#64748B]">
                Tidak ada percakapan ditemukan.
              </p>
            ) : (
              <>
                {renderRoomGroup("Grup Utama", groupedRooms.global)}
                {renderRoomGroup("Seksi Bidang", groupedRooms.sekbid)}
                {renderRoomGroup("Pesan Pribadi", groupedRooms.dm)}
              </>
            )}
          </div>
        </aside>

        {/* Area Pesan */}
        <section
          className={`flex h-full min-h-0 flex-col overflow-hidden bg-[#FBF9F2] lg:col-span-8 lg:flex ${
            mobileView === "list" ? "hidden" : "flex"
          }`}
        >
          {!selectedRoom ? (
            <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6F4EE] text-[#065F46]">
                <MessageCircle className="h-6 w-6" />
              </span>
              <p className="mt-3 font-heading text-base font-semibold text-[#0F172A]">
                Pilih ruang chat untuk mulai berkoordinasi
              </p>
              <p className="mt-1 max-w-xs text-xs text-[#57534E]">
                Pilih grup Semua Pengurus, grup Sekbid, atau klik tombol Pesan Pribadi di atas.
              </p>
            </div>
          ) : (
            <>
              {/* Header Ruang */}
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E7DFCE] bg-[#FFFDF8] px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setMobileView("list")}
                    className="rounded-lg border border-[#E7DFCE] p-1.5 text-[#292524] hover:bg-[#ECFDF5] lg:hidden"
                    aria-label="Kembali ke daftar chat"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  {selectedRoom.tipe === "dm" ? (
                    <Avatar user={selectedRoom.peer} />
                  ) : (
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                        selectedRoom.tipe === "global"
                          ? "bg-[#E6F4EE] text-[#065F46]"
                          : "bg-[#FEF3C7] text-[#92400E]"
                      }`}
                    >
                      {selectedRoom.tipe === "global" ? (
                        <Users className="h-5 w-5" />
                      ) : (
                        <MessageCircle className="h-5 w-5" />
                      )}
                    </span>
                  )}
                  <div className="min-w-0">
                    <h2 className="truncate font-heading text-sm font-bold text-[#0F172A] sm:text-base">
                      {selectedRoom.nama}
                    </h2>
                    <p className="flex items-center gap-1 truncate text-xs text-[#57534E]">
                      {selectedRoom.tipe === "dm" ? (
                        <>
                          <Lock className="h-3 w-3 text-[#065F46]" />
                          <span>
                            Privat •{" "}
                            {selectedRoom.peer?.jabatan?.nama_jabatan ??
                              ROLE_LABEL[selectedRoom.peer?.role ?? "pengurus"]}
                          </span>
                        </>
                      ) : (
                        <span>{selectedRoom.memberCount} anggota terdaftar</span>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Daftar Pesan */}
              <div ref={scrollBoxRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
                {hasMore && (
                  <div className="flex justify-center pb-1">
                    <button
                      type="button"
                      onClick={handleLoadOlder}
                      disabled={loadingOlder}
                      className="btn-secondary px-3 py-1.5 text-xs"
                    >
                      {loadingOlder && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      Muat pesan sebelumnya
                    </button>
                  </div>
                )}

                {loadingMsgs ? (
                  <div className="flex h-full items-center justify-center text-sm text-[#57534E]">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#065F46]" />
                    Memuat pesan...
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center text-sm text-[#64748B]">
                    <p>Belum ada pesan di ruang ini.</p>
                    <p className="mt-1 text-xs">Mulai percakapan dengan mengirim pesan pertama!</p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMine = msg.user.id_user === currentUserId;
                    const canDelete =
                      !msg.deleted &&
                      (isMine || (selectedRoom.tipe !== "dm" && currentRole === "admin"));
                    return (
                      <div
                        key={msg.id_message}
                        className={`group flex items-end gap-2 ${
                          isMine ? "justify-end" : "justify-start"
                        }`}
                      >
                        {!isMine && <Avatar user={msg.user} size="sm" />}

                        <div
                          className={`flex max-w-[78%] flex-col sm:max-w-[70%] ${
                            isMine ? "items-end" : "items-start"
                          }`}
                        >
                          {!isMine && selectedRoom.tipe !== "dm" && (
                            <span className="mb-0.5 px-1 text-[11px] font-semibold text-[#44403C]">
                              {msg.user.nama}
                              {msg.user.jabatan?.nama_jabatan
                                ? ` · ${msg.user.jabatan.nama_jabatan}`
                                : msg.user.role === "admin"
                                  ? " · Admin"
                                  : ""}
                            </span>
                          )}

                          <div className="flex items-center gap-1.5">
                            {canDelete && isMine && (
                              <button
                                type="button"
                                onClick={() => handleDeleteMessage(msg.id_message)}
                                className="rounded p-1 text-[#64748B] opacity-0 transition hover:bg-red-50 hover:text-red-600 focus:opacity-100 group-hover:opacity-100"
                                title="Hapus pesan"
                                aria-label="Hapus pesan"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}

                            <div
                              className={`rounded-2xl px-3.5 py-2 text-sm leading-relaxed shadow-sm ${
                                msg.deleted
                                  ? "border border-[#E7DFCE] bg-[#F1F5F9] italic text-[#64748B]"
                                  : isMine
                                    ? "rounded-br-md bg-[#065F46] text-white"
                                    : "rounded-bl-md border border-[#E7DFCE] bg-[#FFFDF8] text-[#1C1917]"
                              }`}
                            >
                              <p className="whitespace-pre-wrap break-words">{msg.isi}</p>
                            </div>

                            {canDelete && !isMine && (
                              <button
                                type="button"
                                onClick={() => handleDeleteMessage(msg.id_message)}
                                className="rounded p-1 text-[#64748B] opacity-0 transition hover:bg-red-50 hover:text-red-600 focus:opacity-100 group-hover:opacity-100"
                                title="Hapus pesan (moderasi admin)"
                                aria-label="Hapus pesan"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>

                          <div className="mt-0.5 flex items-center gap-1.5 px-1 text-[10px] tabular-nums text-[#64748B]">
                            <span>{formatTimeShort(msg.created_at)}</span>
                            {isMine && !msg.deleted && (() => {
                              const msgReaders = getReadersForMessage(msg);
                              const isLatestOwn = msg.id_message === lastOwnMessageId;
                              const isDm = selectedRoom.tipe === "dm";
                              const hasReaders = msgReaders.length > 0;
                              return (
                                <button
                                  type="button"
                                  onClick={() => setReadInfoMsg(msg)}
                                  className={`inline-flex items-center gap-0.5 rounded px-1 py-0.5 transition hover:bg-[#E6F4EE] ${
                                    hasReaders ? "text-[#065F46]" : "text-[#64748B]"
                                  }`}
                                  title={
                                    hasReaders
                                      ? `Dibaca oleh: ${msgReaders.map((r) => r.nama).join(", ")}`
                                      : "Lihat status baca"
                                  }
                                >
                                  {hasReaders ? (
                                    <CheckCheck className="h-3 w-3 shrink-0" />
                                  ) : (
                                    <Check className="h-3 w-3 shrink-0" />
                                  )}
                                  {isLatestOwn && (
                                    <span className="max-w-[180px] truncate font-medium">
                                      {formatReadBySummary(msgReaders, isDm)}
                                    </span>
                                  )}
                                </button>
                              );
                            })()}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Indikator Sedang Mengetik */}
              {typingUsers.length > 0 && (
                <div className="shrink-0 border-t border-[#E7DFCE]/60 bg-[#FBF9F2] px-4 py-1.5">
                  <p className="inline-flex items-center gap-2 text-xs font-medium text-[#065F46]">
                    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#065F46] [animation-delay:-0.2s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#065F46] [animation-delay:-0.1s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#065F46]" />
                    </span>
                    <span className="truncate">{formatTypingText(typingUsers)}</span>
                  </p>
                </div>
              )}

              {/* Input Pesan */}
              <form
                onSubmit={handleSend}
                className="shrink-0 border-t border-[#E7DFCE] bg-[#FFFDF8] p-3"
              >
                <div className="flex items-end gap-2">
                  <div className="relative flex-1">
                    <textarea
                      rows={1}
                      value={draft}
                      onChange={(e) => handleDraftChange(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          void handleSend();
                        }
                      }}
                      placeholder="Tulis pesan... (Enter kirim, Shift+Enter baris baru)"
                      maxLength={1000}
                      className="input-osim max-h-32 resize-none py-2.5 pr-16 text-sm"
                    />
                    <span className="pointer-events-none absolute bottom-2 right-3 text-[10px] tabular-nums text-[#64748B]">
                      {draft.length}/1000
                    </span>
                  </div>
                  <button
                    type="submit"
                    disabled={sending || !draft.trim()}
                    className="btn-primary h-[42px] shrink-0 px-4"
                    aria-label="Kirim pesan"
                  >
                    {sending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    <span className="hidden sm:inline">Kirim</span>
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      </div>

      {/* Modal Info Pembaca Pesan */}
      {readInfoMsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="flex max-h-[75vh] w-full max-w-sm flex-col overflow-hidden rounded-2xl border border-[#E7DFCE] bg-[#FFFDF8] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E7DFCE] px-5 py-4">
              <div>
                <h2 className="font-heading text-base font-bold text-[#0F172A]">Info Pesan</h2>
                <p className="text-xs text-[#57534E]">
                  Daftar anggota yang sudah membaca pesan ini.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReadInfoMsg(null)}
                className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9]"
                aria-label="Tutup"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="border-b border-[#E7DFCE] bg-[#FBF9F2] px-5 py-3">
              <p className="line-clamp-2 text-xs text-[#1C1917]">{readInfoMsg.isi}</p>
              <p className="mt-1 text-[10px] tabular-nums text-[#64748B]">
                Dikirim {formatTimeShort(readInfoMsg.created_at)}
              </p>
            </div>

            <div className="flex-1 divide-y divide-[#E7DFCE]/60 overflow-y-auto p-2">
              {(() => {
                const list = getReadersForMessage(readInfoMsg);
                if (list.length === 0) {
                  return (
                    <p className="px-4 py-8 text-center text-sm text-[#64748B]">
                      Belum ada anggota lain yang membaca pesan ini.
                    </p>
                  );
                }
                return list.map((reader) => (
                  <div key={reader.id_user} className="flex items-center gap-3 px-3 py-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#065F46] text-xs font-bold text-white">
                      {reader.foto_profil ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={reader.foto_profil}
                          alt={reader.nama}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        getInitials(reader.nama)
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#0F172A]">
                        {reader.nama}
                      </p>
                      <p className="inline-flex items-center gap-1 text-[11px] tabular-nums text-[#065F46]">
                        <CheckCheck className="h-3.5 w-3.5" />
                        <span>Terakhir membaca {formatTimeShort(reader.last_read_at)}</span>
                      </p>
                    </div>
                  </div>
                ));
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Modal Mulai Chat Pribadi (DM) */}
      {dmModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="flex max-h-[80vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-[#E7DFCE] bg-[#FFFDF8] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E7DFCE] px-5 py-4">
              <div>
                <h2 className="font-heading text-base font-bold text-[#0F172A]">
                  Mulai Pesan Pribadi
                </h2>
                <p className="text-xs text-[#57534E]">
                  Percakapan pribadi hanya dapat dilihat oleh Anda berdua.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDmModalOpen(false)}
                className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9]"
                aria-label="Tutup"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="border-b border-[#E7DFCE] p-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="search"
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder="Cari nama, username, atau sekbid..."
                  className="input-osim py-2 pl-9 text-sm"
                  autoFocus
                />
              </div>
            </div>

            <div className="flex-1 divide-y divide-[#E7DFCE]/60 overflow-y-auto p-2">
              {filteredMembers.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-[#64748B]">
                  Pengurus tidak ditemukan.
                </p>
              ) : (
                filteredMembers.map((member) => (
                  <button
                    key={member.id_user}
                    type="button"
                    disabled={openingDmId === member.id_user}
                    onClick={() => handleStartDm(member.id_user)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-[#ECFDF5] disabled:opacity-60"
                  >
                    <Avatar user={member} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#0F172A]">{member.nama}</p>
                      <p className="truncate text-xs text-[#57534E]">
                        {member.jabatan
                          ? `${member.jabatan.nama_jabatan} (${member.jabatan.bidang})`
                          : ROLE_LABEL[member.role]}
                      </p>
                    </div>
                    {openingDmId === member.id_user && (
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#065F46]" />
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
