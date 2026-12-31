import * as webpush from "web-push";
import { prisma } from "@/lib/prisma";

export interface PushPayload {
  title: string;
  body: string;
  url: string;
  tag?: string;
}

let vapidInitialized = false;

export function getVapidPublicKey(): string | null {
  return process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim() || null;
}

export function hasWebPushConfig(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim() &&
      process.env.VAPID_PRIVATE_KEY?.trim()
  );
}

function ensureVapidConfigured(): boolean {
  if (!hasWebPushConfig()) return false;
  if (!vapidInitialized) {
    const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!.trim();
    const privateKey = process.env.VAPID_PRIVATE_KEY!.trim();
    const subject = process.env.VAPID_SUBJECT?.trim() || "mailto:admin@osim-makn.local";
    webpush.setVapidDetails(subject, publicKey, privateKey);
    vapidInitialized = true;
  }
  return true;
}

/** Validasi endpoint push hanya boleh HTTPS (mencegah SSRF ke alamat lokal/HTTP). */
export function isValidPushEndpoint(endpoint: string): boolean {
  try {
    const parsed = new URL(endpoint);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/** Kirim Web Push terenkripsi ke semua perangkat terdaftar milik daftar userId. */
export async function sendPushToUsers(
  userIds: number[],
  payload: PushPayload
): Promise<void> {
  if (userIds.length === 0 || !ensureVapidConfigured()) return;

  try {
    const subscriptions = await prisma.pushSubscription.findMany({
      where: { id_user: { in: userIds } },
      select: {
        id_sub: true,
        endpoint: true,
        p256dh: true,
        auth: true,
      },
    });
    if (subscriptions.length === 0) return;

    const data = JSON.stringify({
      title: payload.title,
      body: payload.body.slice(0, 180),
      url: payload.url,
      tag: payload.tag ?? "osim-chat",
    });

    const staleIds: number[] = [];

    await Promise.allSettled(
      subscriptions.map(async (sub) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: {
                p256dh: sub.p256dh,
                auth: sub.auth,
              },
            },
            data,
            { TTL: 60 * 60 * 24 } // Antrekan hingga 24 jam bila HP sedang offline/mati
          );
        } catch (err) {
          const status = (err as { statusCode?: number }).statusCode;
          // Hapus langganan yang sudah tidak aktif / di-unsubscribe browser
          if (status === 404 || status === 410) {
            staleIds.push(sub.id_sub);
          } else {
            console.error("Gagal kirim web push:", status ?? err);
          }
        }
      })
    );

    if (staleIds.length > 0) {
      await prisma.pushSubscription
        .deleteMany({ where: { id_sub: { in: staleIds } } })
        .catch(() => {});
    }
  } catch (err) {
    console.error("sendPushToUsers error:", err);
  }
}
