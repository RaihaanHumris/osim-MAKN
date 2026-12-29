import { NextResponse } from "next/server";
import { clearSessionCookie, getSession, revokeCurrentSessionToken } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const session = await getSession();
  await revokeCurrentSessionToken();
  await clearSessionCookie();
  if (session) {
    await logAudit({
      user: { id_user: session.id_user, nama: session.nama, role: session.role },
      aksi: "logout",
      modul: "auth",
      deskripsi: `Keluar dari portal (IP: ${getClientIp(req)}).`,
    });
  }
  return NextResponse.json({ ok: true });
}
