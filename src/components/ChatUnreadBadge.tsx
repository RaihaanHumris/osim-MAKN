"use client";

import { useEffect, useRef, useState } from "react";

const POLL_INTERVAL_MS = 25_000;

export function ChatUnreadBadge({ initialCount = 0 }: { initialCount?: number }) {
  const [count, setCount] = useState(initialCount);
  const prevRef = useRef(initialCount);

  useEffect(() => {
    setCount(initialCount);
    prevRef.current = initialCount;
  }, [initialCount]);

  useEffect(() => {
    let active = true;

    async function fetchUnread() {
      if (document.visibilityState === "hidden") return;
      try {
        const res = await fetch("/api/chat/unread", { cache: "no-store" });
        if (!res.ok) return;
        const json = (await res.json()) as { count?: number };
        const next = Number(json.count ?? 0);
        if (!active) return;

        // Tampilkan notifikasi browser bila ada pesan baru & izin sudah diberikan
        if (
          next > prevRef.current &&
          typeof window !== "undefined" &&
          "Notification" in window &&
          Notification.permission === "granted" &&
          !document.hasFocus()
        ) {
          new Notification("Pesan Baru — OSIM MAKN Ende", {
            body: `Anda memiliki ${next} pesan belum dibaca di Ruang Chat.`,
            icon: "/pwa-192x192.png",
          });
        }

        prevRef.current = next;
        setCount(next);
      } catch {
        // abaikan gangguan koneksi sesaat
      }
    }

    const timer = window.setInterval(fetchUnread, POLL_INTERVAL_MS);
    const onFocus = () => void fetchUnread();
    window.addEventListener("focus", onFocus);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  if (count <= 0) return null;

  return (
    <span className="rounded-full bg-[#B45309] px-2 py-0.5 text-[11px] font-bold tabular-nums text-white">
      {count > 99 ? "99+" : count}
    </span>
  );
}
