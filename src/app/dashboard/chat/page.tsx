import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { canAccessDashboard } from "@/lib/auth-rules";
import { ChatClient } from "@/app/dashboard/chat/ChatClient";

export const dynamic = "force-dynamic";

export default async function DashboardChatPage() {
  const user = await getSession();
  if (!user) {
    redirect("/login?next=/dashboard/chat");
  }
  if (!canAccessDashboard(user.role)) {
    redirect("/");
  }

  return <ChatClient currentUserId={user.id_user} currentRole={user.role} />;
}
