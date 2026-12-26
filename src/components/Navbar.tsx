"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  User as UserIcon,
  X,
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import { getInitials, ROLE_LABEL } from "@/lib/format";
import { useToast } from "@/components/ToastProvider";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/struktur-osim", label: "Struktur OSIM" },
  { href: "/kegiatan", label: "Kegiatan" },
  { href: "/galeri", label: "Galeri" },
  { href: "/aspirasi", label: "Aspirasi" },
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
    <header className="sticky top-0 z-50 border-b border-[#E2E8F0] bg-white/85 backdrop-blur-md">
      <div className="container-osim flex h-16 items-center justify-between gap-4">
        {/* Kiri: Logo OSIM */}
        <Link href="/" className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo-osim.jpg"
            alt="Logo OSIM MAKN Ende"
            className="h-10 w-10 shrink-0 rounded-lg bg-white object-contain"
          />
          <div className="leading-tight">
            <span className="block font-heading text-sm font-bold text-[#0F172A]">
              OSIM MAKN Ende
            </span>
            <span className="hidden text-[11px] text-[#64748B] sm:block">
              Organisasi Siswa Intra Madrasah
            </span>
          </div>
        </Link>

        {/* Tengah: Menu sesuai UI/UX spec */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi Utama">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-[#ECFDF5] text-[#059669]"
                    : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Kanan: Tombol Masuk / Profil User */}
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-white py-1 pl-1.5 pr-3 text-sm font-medium text-[#0F172A] transition hover:bg-[#F8FAFC]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#059669] text-xs font-semibold text-white">
                  {getInitials(user.nama)}
                </span>
                <span className="max-w-[120px] truncate">{user.nama}</span>
                <ChevronDown className="h-4 w-4 text-[#64748B]" />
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
                        className="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#059669] hover:bg-[#ECFDF5]"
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
            <Link href="/login" className="btn-primary px-4 py-2 text-sm">
              Masuk
            </Link>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#0F172A] md:hidden"
          aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E2E8F0] bg-white px-4 pb-4 pt-2 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                  isActive(link.href)
                    ? "bg-[#ECFDF5] text-[#059669]"
                    : "text-[#475569] hover:bg-[#F1F5F9]"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-3 border-t border-[#E2E8F0] pt-3">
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
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#059669] hover:bg-[#ECFDF5]"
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
                Masuk
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
