import Link from "next/link";
import { MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#0F172A] text-[#F8FAFC]">
      <div className="h-1.5 w-full bg-gradient-to-r from-[#047857] via-[#065F46] to-[#B45309]" />
      <div className="container-osim py-12">
        <div className="grid grid-cols-1 gap-8 border-b border-[#475569]/40 pb-8 md:grid-cols-12">
          {/* Brand & Address */}
          <div className="flex flex-col gap-4 md:col-span-5">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logo-osim.jpg"
                alt="Logo OSIM MAKN Ende"
                className="h-12 w-12 shrink-0 rounded-lg bg-white object-contain p-1"
              />
              <div className="flex flex-col">
                <span className="font-heading text-lg font-semibold text-[#F8FAFC]">
                  OSIM MAKN Ende
                </span>
                <span className="text-xs font-medium text-[#CBD5E1]">
                  Periode Kepengurusan 2026/2027
                </span>
              </div>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#CBD5E1]">
              Organisasi Siswa Intra Madrasah — Madrasah Aliyah Kejuruan Negeri Ende. Menggerakkan
              kolaborasi, prestasi vokasi, dan akhlak mulia.
            </p>
            <div className="flex items-start gap-2.5 text-sm text-[#CBD5E1]">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#34D399]" />
              <span>
                Jl. Raya Ende–Bajawa Km. 12, Nangaba, Kec. Ende, Kab. Ende, Nusa Tenggara Timur
                86352
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col gap-4 md:col-span-3">
            <h3 className="font-heading text-base font-semibold text-[#F8FAFC]">Tautan Cepat</h3>
            <ul className="flex flex-col gap-2.5 text-sm text-[#CBD5E1]">
              <li>
                <Link href="/" className="transition-colors duration-150 hover:text-[#F8FAFC]">
                  Beranda
                </Link>
              </li>
              <li>
                <Link
                  href="/struktur-osim"
                  className="transition-colors duration-150 hover:text-[#F8FAFC]"
                >
                  Profil &amp; Pengurus
                </Link>
              </li>
              <li>
                <Link
                  href="/kegiatan"
                  className="transition-colors duration-150 hover:text-[#F8FAFC]"
                >
                  Program &amp; Kegiatan
                </Link>
              </li>
              <li>
                <Link
                  href="/galeri"
                  className="transition-colors duration-150 hover:text-[#F8FAFC]"
                >
                  Galeri Dokumentasi
                </Link>
              </li>
              <li>
                <Link
                  href="/dokumen"
                  className="transition-colors duration-150 hover:text-[#F8FAFC]"
                >
                  Dokumen &amp; Juknis
                </Link>
              </li>
              <li>
                <Link
                  href="/aspirasi"
                  className="transition-colors duration-150 hover:text-[#F8FAFC]"
                >
                  Kotak Aspirasi
                </Link>
              </li>
            </ul>
          </div>

          {/* Social Media */}
          <div className="flex flex-col gap-4 md:col-span-4">
            <h3 className="font-heading text-base font-semibold text-[#F8FAFC]">Ikuti Kami</h3>
            <p className="text-sm leading-relaxed text-[#CBD5E1]">
              Dokumentasi kegiatan, galeri foto, dan pembaruan harian OSIM MAKN Ende.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="#instagram"
                aria-label="Instagram OSIM MAKN Ende"
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-[#F8FAFC] transition-colors duration-150 hover:bg-[#065F46]"
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
              <a
                href="#youtube"
                aria-label="YouTube OSIM MAKN Ende"
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-[#F8FAFC] transition-colors duration-150 hover:bg-[#065F46]"
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
                  <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
                </svg>
              </a>
              <a
                href="#tiktok"
                aria-label="TikTok OSIM MAKN Ende"
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-[#F8FAFC] transition-colors duration-150 hover:bg-[#065F46]"
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 pt-6 text-xs font-medium text-[#CBD5E1] sm:flex-row">
          <span>© 2026 OSIM MAKN Ende. Seluruh hak cipta dilindungi.</span>
          <span>Madrasah Aliyah Kejuruan Negeri Ende, Nusa Tenggara Timur</span>
        </div>
      </div>
    </footer>
  );
}
