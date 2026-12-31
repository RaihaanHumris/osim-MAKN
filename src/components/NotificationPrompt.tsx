"use client";

import { useEffect, useState } from "react";
import { Bell, X } from "lucide-react";
import {
  isIosSafariNotInstalled,
  isPushSupported,
  subscribeBrowserToPush,
} from "@/lib/push-client";

const DISMISS_KEY = "osim_notif_prompt_dismissed";

export function NotificationPrompt() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Jika izin sudah pernah diberikan sebelumnya, pastikan perangkat ini tersubscribe ke Web Push
    if (isPushSupported() && Notification.permission === "granted") {
      void subscribeBrowserToPush();
      return;
    }

    if (isIosSafariNotInstalled()) return;
    if (!isPushSupported()) return;
    if (Notification.permission !== "default") return;
    if (sessionStorage.getItem(DISMISS_KEY) === "1") return;

    let cancelled = false;

    async function requestOnOpen() {
      try {
        // Coba minta izin langsung (bekerja di beberapa browser desktop)
        const result = await Notification.requestPermission();
        if (cancelled) return;
        if (result === "granted") {
          await subscribeBrowserToPush();
          return;
        }
        // Jika browser memblokir prompt otomatis karena butuh klik user (HP/Chrome ketat),
        // tampilkan kartu kecil agar user bisa tap "Izinkan".
        if (result === "default") {
          setShowBanner(true);
        }
      } catch {
        if (!cancelled) setShowBanner(true);
      }
    }

    const timer = window.setTimeout(() => {
      void requestOnOpen();
    }, 600);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  async function handleAllow() {
    if (!isPushSupported()) return;
    try {
      const result = await Notification.requestPermission();
      if (result === "granted") {
        await subscribeBrowserToPush();
      }
    } finally {
      setShowBanner(false);
      sessionStorage.setItem(DISMISS_KEY, "1");
    }
  }

  function handleDismiss() {
    setShowBanner(false);
    sessionStorage.setItem(DISMISS_KEY, "1");
  }

  if (!showBanner) return null;

  return (
    <div
      role="dialog"
      aria-label="Aktifkan Notifikasi"
      className="fixed bottom-20 left-4 right-4 z-50 mx-auto max-w-sm rounded-2xl border border-[#E7DFCE] bg-[#FFFDF8] p-4 shadow-xl lg:bottom-5 lg:left-auto lg:right-5"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6F4EE] text-[#065F46]">
          <Bell className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-heading text-sm font-bold text-[#0F172A]">
            Aktifkan Notifikasi Chat?
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-[#57534E]">
            Izinkan notifikasi agar Anda langsung tahu saat ada pesan baru walau layar HP terkunci
            atau aplikasi ditutup.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={handleAllow}
              className="btn-primary px-3.5 py-1.5 text-xs"
            >
              Izinkan
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              Nanti
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9]"
          aria-label="Tutup"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
