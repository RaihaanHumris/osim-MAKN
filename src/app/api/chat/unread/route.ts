import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getUnreadChatCount } from "@/lib/chat";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ count: 0 }, { status: 200 });
  }
  const count = await getUnreadChatCount(session.id_user);
  return NextResponse.json(
    { count },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
