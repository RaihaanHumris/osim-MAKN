import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { canAccessDashboard } from "@/lib/auth-rules";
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

  return <DashboardSidebar user={user}>{children}</DashboardSidebar>;
}
