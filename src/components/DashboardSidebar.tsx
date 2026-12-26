"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Briefcase,
  CalendarDays,
  Home,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Users,
  X,
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import { getInitials, ROLE_LABEL } from "@/lib/format";
import { useToast } from "@/components/ToastProvider";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

const SIDEBAR_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/dashboard/kegiatan", label: "Kelola Kegiatan", icon: CalendarDays },
  { href: "/dashboard/galeri", label: "Kelola Galeri", icon: Images },
  { href: "/dashboard/aspirasi", label: "Aspirasi Masuk", icon: MessageSquareText },
  { href: "/dashboard/jabatan", label: "Kelola Jabatan", icon: Briefcase, adminOnly: true },
  { href: "/dashboard/users", label: "Kelola Users", icon: Users, adminOnly: true },
];

export function DashboardSidebar({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);

  const visibleItems = SIDEBAR_ITEMS.filter(
    (item) => !item.adminOnly || user.role === "admin"
  );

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
    <div className="flex h-full flex-col bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 h-16">
          <Link href="/dashboard" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-osim.jpg"
              alt="Logo OSIM MAKN Ende"
              className="h-9 w-9 shrink-0 rounded-lg bg-white object-contain"
            />
            <div className="leading-tight">
              <span className="block font-heading text-sm font-bold text-[#0F172A]">OSIM MAKN Ende</span>
              <span className="text-[11px] font-medium text-[#065F46]">
                {ROLE_LABEL[user.role]}
              </span>
            </div>
          </Link>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 lg:hidden"
          aria-label="Tutup sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-emerald-50 text-[#059669]"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <div className="my-3 border-t border-slate-100" />

        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        >
          <Home className="h-4 w-4 shrink-0" />
          <span>Lihat Website</span>
        </Link>
      </nav>

      <div className="border-t border-slate-200 p-3">
        <div className="mb-2 flex items-center gap-2.5 rounded-lg bg-slate-50 px-3 py-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#059669] text-xs font-semibold text-white">
            {getInitials(user.nama)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">{user.nama}</p>
            <p className="truncate text-xs text-slate-500">
              {user.jabatan?.nama_jabatan ?? ROLE_LABEL[user.role]}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" />
          Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* Desktop sidebar (240px) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[240px] border-r border-slate-200 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="relative z-10 w-[240px] shadow-xl">{sidebarContent}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-[240px]">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700"
            aria-label="Buka menu dashboard"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-heading text-sm font-bold text-slate-900">Dashboard OSIM</span>
          <Link href="/" className="text-xs font-medium text-[#059669]">
            Beranda
          </Link>
        </header>

        <main className="mx-auto w-full max-w-container flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
