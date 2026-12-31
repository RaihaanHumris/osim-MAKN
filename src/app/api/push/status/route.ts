import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getVapidPublicKey, hasWebPushConfig } from "@/lib/web-push";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ configured: false, publicKey: null }, { status: 401 });
  }
  return NextResponse.json(
    {
      configured: hasWebPushConfig(),
      publicKey: getVapidPublicKey(),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
