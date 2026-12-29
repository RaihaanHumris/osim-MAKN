"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Home, Images, Megaphone, Users } from "lucide-react";

const ITEMS = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/struktur-osim", label: "Struktur", icon: Users },
  { href: "/kegiatan", label: "Kegiatan", icon: CalendarDays },
  { href: "/galeri", label: "Galeri", icon: Images },
  { href: "/aspirasi", label: "Aspirasi", icon: Megaphone },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  return (
    <nav
      aria-label="Navigasi Bawah Mobile"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E7DFCE] bg-[#FFFDF8]/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(15,23,42,0.06)] backdrop-blur-md lg:hidden"
    >
      <div className="grid grid-cols-5">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          const isAspirasi = item.href === "/aspirasi";
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition-colors ${
                active
                  ? isAspirasi
                    ? "text-[#92400E]"
                    : "text-[#065F46]"
                  : "text-[#44403C] hover:text-[#065F46]"
              }`}
            >
              <span
                className={`flex h-7 w-10 items-center justify-center rounded-full transition-colors ${
                  active
                    ? isAspirasi
                      ? "bg-[#FEF3C7]"
                      : "bg-[#E6F4EE]"
                    : "bg-transparent"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
