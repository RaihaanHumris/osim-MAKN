"use client";

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function isPushSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

export function isIosSafariNotInstalled(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as { standalone?: boolean }).standalone === true;
  return isIOS && !isStandalone;
}

export interface SubscribePushResult {
  ok: boolean;
  reason?:
    | "unsupported"
    | "ios_install_required"
    | "denied"
    | "not_configured"
    | "error";
}

/**
 * Daftarkan perangkat ini ke Web Push (Service Worker + PushManager + DB).
 * Aman dipanggil ulang (idempotent).
 */
export async function subscribeBrowserToPush(): Promise<SubscribePushResult> {
  if (isIosSafariNotInstalled()) {
    return { ok: false, reason: "ios_install_required" };
  }
  if (!isPushSupported()) {
    return { ok: false, reason: "unsupported" };
  }
  if (Notification.permission === "denied") {
    return { ok: false, reason: "denied" };
  }

  try {
    const statusRes = await fetch("/api/push/status", { cache: "no-store" });
    if (!statusRes.ok) {
      return { ok: false, reason: "error" };
    }
    const statusJson = (await statusRes.json()) as {
      configured?: boolean;
      publicKey?: string | null;
    };
    if (!statusJson.configured || !statusJson.publicKey) {
      return { ok: false, reason: "not_configured" };
    }

    // Pastikan service worker aktif
    await navigator.serviceWorker.register("/sw.js").catch(() => {});
    const registration = await navigator.serviceWorker.ready;

    let subscription = await registration.pushManager.getSubscription();
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(statusJson.publicKey),
      });
    }

    const saveRes = await fetch("/api/push/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(subscription.toJSON()),
    });

    if (!saveRes.ok) {
      return { ok: false, reason: "error" };
    }
    return { ok: true };
  } catch (err) {
    console.error("subscribeBrowserToPush error:", err);
    return { ok: false, reason: "error" };
  }
}
