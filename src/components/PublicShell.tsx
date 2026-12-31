import { getSession } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { NotificationPrompt } from "@/components/NotificationPrompt";

export async function PublicShell({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  return (
    <div className="flex min-h-screen flex-col pb-16 lg:pb-0">
      <Navbar user={user} />
      <main className="flex-1">{children}</main>
      <Footer />
      <MobileBottomNav />
      {user && <NotificationPrompt />}
    </div>
  );
}
