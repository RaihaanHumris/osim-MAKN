"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Briefcase,
  CalendarDays,
  FileText,
  Home,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  MessageSquareText,
  ScrollText,
  UserCog,
  Users,
  Wallet,
  X,
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import { getInitials, ROLE_LABEL } from "@/lib/format";
import { useToast } from "@/components/ToastProvider";
import { PWAInstallButton } from "@/components/PWAInstallButton";
import { ChatUnreadBadge } from "@/components/ChatUnreadBadge";
import { NotificationPrompt } from "@/components/NotificationPrompt";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

interface NavGroup {
  title: string;
  adminOnly?: boolean;
  items: NavItem[];
}

const SIDEBAR_GROUPS: NavGroup[] = [
  {
    title: "Utama",
    items: [{ href: "/dashboard", label: "Ringkasan", icon: LayoutDashboard }],
  },
  {
    title: "Konten & Operasional",
    items: [
      { href: "/dashboard/chat", label: "Ruang Chat", icon: MessageCircle },
      { href: "/dashboard/kegiatan", label: "Kelola Kegiatan", icon: CalendarDays },
      { href: "/dashboard/galeri", label: "Kelola Galeri", icon: Images },
      { href: "/dashboard/dokumen", label: "Dokumen & Juknis", icon: FileText },
      { href: "/dashboard/kas", label: "Buku Kas", icon: Wallet },
      { href: "/dashboard/aspirasi", label: "Aspirasi Masuk", icon: MessageSquareText },
    ],
  },
  {
    title: "Administrasi",
    adminOnly: true,
    items: [
      { href: "/dashboard/jabatan", label: "Kelola Jabatan", icon: Briefcase, adminOnly: true },
      { href: "/dashboard/users", label: "Kelola Users", icon: Users, adminOnly: true },
      { href: "/dashboard/audit-log", label: "Log Aktivitas", icon: ScrollText, adminOnly: true },
    ],
  },
];

export function DashboardSidebar({
  user,
  pendingAspirasiCount = 0,
  unreadChatCount = 0,
  children,
}: {
  user: SessionUser;
  pendingAspirasiCount?: number;
  unreadChatCount?: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);

  const visibleGroups = SIDEBAR_GROUPS.filter(
    (group) => !group.adminOnly || user.role === "admin"
  ).map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.adminOnly || user.role === "admin"),
  }));

  function isActive(href: string) {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    showToast("Berhasil keluar dari dashboard.", "info");
    router.push("/login");
    router.refresh();
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#FFFDF8]">
      <div className="h-1 w-full shrink-0 bg-gradient-to-r from-[#047857] via-[#065F46] to-[#B45309]" />
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#E7DFCE] px-5">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#065F46]/30"
          onClick={() => setOpen(false)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo-osim.jpg"
            alt="Logo OSIM MAKN Ende"
            className="h-9 w-9 shrink-0 rounded-lg bg-white object-contain"
          />
          <div className="leading-tight">
            <span className="block font-heading text-sm font-bold text-[#0F172A]">
              OSIM MAKN Ende
            </span>
            <span className="text-[11px] font-semibold text-[#065F46]">
              {ROLE_LABEL[user.role]}
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9] lg:hidden"
          aria-label="Tutup sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {visibleGroups.map((group) => (
          <div key={group.title} className="space-y-1">
            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
              {group.title}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#065F46]/30 ${
                    active
                      ? "bg-[#065F46] text-white shadow-sm"
                      : "text-[#292524] hover:bg-[#ECFDF5] hover:text-[#065F46]"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? "text-white" : "text-[#44403C]"
                    }`}
                  />
                  <span className="flex-1">{item.label}</span>
                  {item.href === "/dashboard/chat" && (
                    <ChatUnreadBadge initialCount={unreadChatCount} />
                  )}
                  {item.href === "/dashboard/aspirasi" && pendingAspirasiCount > 0 && (
                    <span className="rounded-full bg-[#B45309] px-2 py-0.5 text-[11px] font-bold tabular-nums text-white">
                      {pendingAspirasiCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}

        <div className="space-y-1 border-t border-[#E2E8F0] pt-4">
          <Link
            href="/profil"
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#065F46]/30 ${
              isActive("/profil")
                ? "bg-[#ECFDF5] text-[#065F46]"
                : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
            }`}
          >
            <UserCog className="h-4 w-4 shrink-0 text-[#64748B]" />
            <span>Profil &amp; Password</span>
          </Link>

          <Link
            href="/"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-[#475569] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#065F46]/30"
          >
            <Home className="h-4 w-4 shrink-0 text-[#64748B]" />
            <span>Lihat Website</span>
          </Link>
        </div>
      </nav>

      <div className="shrink-0 border-t border-[#E2E8F0] px-3 pb-5 pt-3">
        <div className="mb-2">
          <PWAInstallButton variant="sidebar" />
        </div>
        <div className="mb-2 flex items-center gap-2.5 rounded-xl bg-[#F8FAFC] px-3 py-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#065F46] text-xs font-semibold text-white">
            {user.foto_profil ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.foto_profil}
                alt={user.nama}
                className="h-full w-full object-cover object-top"
              />
            ) : (
              getInitials(user.nama)
            )}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#0F172A]">{user.nama}</p>
            <p className="truncate text-xs text-[#64748B]">
              {user.jabatan?.nama_jabatan ?? ROLE_LABEL[user.role]}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
        >
          <LogOut className="h-4 w-4" />
          Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FBF9F2]">
      {/* Desktop sidebar (248px) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] border-r border-[#E7DFCE] lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0F172A]/50"
            onClick={() => setOpen(false)}
          />
          <aside className="relative z-10 w-[248px] shadow-xl">{sidebarContent}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-[248px]">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#E2E8F0] bg-white/95 px-4 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#0F172A]"
            aria-label="Buka menu dashboard"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-heading text-sm font-bold text-[#0F172A]">Dashboard OSIM</span>
          <Link href="/" className="text-xs font-semibold text-[#065F46]">
            Beranda
          </Link>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
      <NotificationPrompt />
    </div>
  );
}
