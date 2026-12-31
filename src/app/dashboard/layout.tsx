import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { canAccessDashboard } from "@/lib/auth-rules";
import { getUnreadChatCount } from "@/lib/chat";
import { DashboardSidebar } from "@/components/DashboardSidebar";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSession();
  if (!user) {
    redirect("/login?next=/dashboard");
  }
  if (!canAccessDashboard(user.role)) {
    redirect("/");
  }

  const [pendingAspirasiCount, unreadChatCount] = await Promise.all([
    prisma.aspirasi.count({ where: { status: "menunggu" } }),
    getUnreadChatCount(user.id_user),
  ]);

  return (
    <DashboardSidebar
      user={user}
      pendingAspirasiCount={pendingAspirasiCount}
      unreadChatCount={unreadChatCount}
    >
      {children}
    </DashboardSidebar>
  );
}
