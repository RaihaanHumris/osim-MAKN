"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  FileText,
  Home,
  Images,
  LayoutDashboard,
  LogIn,
  LogOut,
  Megaphone,
  Menu,
  User as UserIcon,
  Users,
  X,
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import { getInitials, ROLE_LABEL } from "@/lib/format";
import { useToast } from "@/components/ToastProvider";
import { PWAInstallButton } from "@/components/PWAInstallButton";

const NAV_LINKS = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/struktur-osim", label: "Struktur OSIM", icon: Users },
  { href: "/kegiatan", label: "Kegiatan", icon: CalendarDays },
  { href: "/galeri", label: "Galeri", icon: Images },
  { href: "/dokumen", label: "Dokumen", icon: FileText },
];

export function Navbar({ user }: { user: SessionUser | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const isStaff = user?.role === "admin" || user?.role === "pengurus";

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setMenuOpen(false);
    setMobileOpen(false);
    showToast("Berhasil keluar dari akun.", "info");
    router.push("/");
    router.refresh();
  }

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#E7DFCE] bg-white/95 backdrop-blur-md">
      {/* Top Info Strip hijau tua → emerald → amber tua agar teks putih mudah dibaca */}
      <div className="bg-gradient-to-r from-[#047857] via-[#065F46] to-[#B45309] text-white">
        <div className="container-osim flex min-h-8 flex-wrap items-center justify-center gap-x-3 gap-y-1 py-1.5 text-center text-[11px] font-medium sm:text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Megaphone className="h-3.5 w-3.5 text-[#FEF3C7]" aria-hidden="true" />
            <span>INFO TERKINI: Kotak Aspirasi Siswa Periode 2026/2027 Dibuka!</span>
          </span>
          <span className="hidden opacity-60 sm:inline">•</span>
          <Link
            href="/kegiatan"
            className="hidden items-center gap-1 font-semibold text-[#FEF3C7] transition hover:text-white sm:inline-flex"
          >
            <span>Lihat Detail</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="container-osim flex h-[72px] items-center justify-between gap-3">
        {/* Left: Logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo-osim.jpg"
            alt="Logo OSIM MAKN Ende"
            className="h-11 w-11 shrink-0 rounded-lg bg-white object-contain"
          />
          <div className="flex flex-col leading-tight">
            <span className="whitespace-nowrap font-heading text-base font-bold text-[#0F172A]">
              OSIM MAKN Ende
            </span>
            <span className="hidden whitespace-nowrap text-[11px] font-medium text-[#44403C] sm:block lg:hidden xl:block">
              Madrasah Aliyah Kejuruan Negeri Ende
            </span>
          </div>
        </Link>

        {/* Center: Menu Links satu baris tanpa wrap + pill aktif kontras tinggi */}
        <nav className="hidden shrink-0 items-center gap-0.5 lg:flex xl:gap-1" aria-label="Navigasi Utama">
          {NAV_LINKS.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-[13px] font-semibold transition-all duration-150 ease-out xl:px-3 xl:text-sm ${
                  active
                    ? "bg-[#065F46] text-white shadow-sm"
                    : "text-[#292524] hover:bg-[#ECFDF5] hover:text-[#065F46]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right: PWA Install + Prominent Amber CTA + Auth */}
        <div className="hidden shrink-0 items-center gap-1.5 lg:flex xl:gap-2">
          <div className="shrink-0 whitespace-nowrap">
            <PWAInstallButton variant="navbar" />
          </div>
          <Link
            href="/aspirasi"
            className="btn-amber shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-[13px] xl:px-4 xl:text-sm"
          >
            <Megaphone className="h-4 w-4 shrink-0" />
            <span>Kotak Aspirasi</span>
          </Link>

          {user ? (
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#CBD5E1] bg-white py-1 pl-1.5 pr-3 text-sm font-medium text-[#0F172A] transition hover:bg-[#F1F5F9]"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#065F46] text-xs font-semibold text-white">
                  {user.foto_profil ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.foto_profil}
                      alt={user.nama}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    getInitials(user.nama)
                  )}
                </span>
                <span className="hidden max-w-[120px] truncate xl:inline">{user.nama}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-[#475569]" />
              </button>

              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-lg">
                    <div className="border-b border-[#E2E8F0] px-3 py-2">
                      <p className="truncate text-sm font-semibold text-[#0F172A]">{user.nama}</p>
                      <p className="text-xs text-[#64748B]">
                        @{user.username} • {ROLE_LABEL[user.role]}
                      </p>
                    </div>
                    {isStaff && (
                      <Link
                        href="/dashboard"
                        onClick={() => setMenuOpen(false)}
                        className="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#065F46] hover:bg-[#ECFDF5]"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        Dashboard
                      </Link>
                    )}
                    <Link
                      href="/profil"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#475569] hover:bg-[#F1F5F9]"
                    >
                      <UserIcon className="h-4 w-4" />
                      Profil Saya
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Keluar
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="btn-secondary shrink-0 whitespace-nowrap px-3.5 py-2 text-sm"
              title="Masuk Pengurus & Admin"
            >
              <LogIn className="h-4 w-4 text-[#065F46]" />
              <span>Masuk</span>
            </Link>
          )}
        </div>

        {/* Mobile actions */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/aspirasi"
            className="btn-amber px-3 py-2 text-xs"
            aria-label="Kotak Aspirasi"
          >
            <Megaphone className="h-4 w-4" />
            <span>Aspirasi</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#0F172A]"
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E7DFCE] bg-[#FFFDF8] px-4 pb-4 pt-2 lg:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`inline-flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                    isActive(link.href)
                      ? "bg-[#065F46] text-white"
                      : "text-[#292524] hover:bg-[#ECFDF5]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/aspirasi"
              onClick={() => setMobileOpen(false)}
              className={`rounded-lg px-3 py-2.5 text-sm font-semibold ${
                isActive("/aspirasi")
                  ? "bg-[#FEF3C7] text-[#92400E]"
                  : "text-[#475569] hover:bg-[#F1F5F9]"
              }`}
            >
              Kotak Aspirasi
            </Link>
          </nav>

          <div className="mt-3 space-y-2.5 border-t border-[#E2E8F0] pt-3">
            <PWAInstallButton variant="mobile" />
            {user ? (
              <div className="space-y-1">
                <div className="px-3 py-1">
                  <p className="text-sm font-semibold text-[#0F172A]">{user.nama}</p>
                  <p className="text-xs text-[#64748B]">
                    @{user.username} • {ROLE_LABEL[user.role]}
                  </p>
                </div>
                {isStaff && (
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#065F46] hover:bg-[#ECFDF5]"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>
                )}
                <Link
                  href="/profil"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#475569] hover:bg-[#F1F5F9]"
                >
                  <UserIcon className="h-4 w-4" />
                  Profil Saya
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  Keluar
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="btn-primary w-full"
              >
                <LogIn className="h-4 w-4" />
                Masuk Pengurus
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
