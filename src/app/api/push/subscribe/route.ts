import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { isValidPushEndpoint } from "@/lib/web-push";

const subscribeSchema = z.object({
  endpoint: z
    .string()
    .trim()
    .min(10)
    .max(500)
    .refine(isValidPushEndpoint, "Endpoint push harus berupa URL https:// yang valid."),
  keys: z.object({
    p256dh: z.string().trim().min(10).max(255),
    auth: z.string().trim().min(8).max(255),
  }),
});

export async function POST(req: Request) {
  const auth = await requireRole(["admin", "pengurus"]);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = subscribeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data langganan notifikasi tidak valid." }, { status: 400 });
    }

    const userAgent = req.headers.get("user-agent")?.slice(0, 255) ?? null;

    await prisma.pushSubscription.upsert({
      where: { endpoint: parsed.data.endpoint },
      update: {
        id_user: auth.user.id_user,
        p256dh: parsed.data.keys.p256dh,
        auth: parsed.data.keys.auth,
        user_agent: userAgent,
      },
      create: {
        id_user: auth.user.id_user,
        endpoint: parsed.data.endpoint,
        p256dh: parsed.data.keys.p256dh,
        auth: parsed.data.keys.auth,
        user_agent: userAgent,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST push subscribe error:", err);
    return NextResponse.json({ error: "Gagal menyimpan langganan notifikasi." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const auth = await requireRole(["admin", "pengurus"]);
  if (auth.error) return auth.error;

  try {
    const body = (await req.json().catch(() => ({}))) as { endpoint?: string };
    const endpoint = typeof body.endpoint === "string" ? body.endpoint.trim() : "";
    if (!endpoint) {
      return NextResponse.json({ error: "Endpoint wajib diisi." }, { status: 400 });
    }

    await prisma.pushSubscription.deleteMany({
      where: { endpoint, id_user: auth.user.id_user },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE push subscribe error:", err);
    return NextResponse.json({ error: "Gagal menghapus langganan notifikasi." }, { status: 500 });
  }
}
