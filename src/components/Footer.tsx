import Link from "next/link";
import { MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#E2E8F0] bg-white">
      <div className="container-osim py-10">
        <div className="grid grid-cols-1 gap-8 border-b border-[#E2E8F0] pb-8 md:grid-cols-12">
          <div className="space-y-3 md:col-span-5">
            <div className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logo-osim.jpg"
                alt="Logo OSIM MAKN Ende"
                className="h-10 w-10 shrink-0 rounded-lg bg-white object-contain"
              />
              <div>
                <p className="font-heading text-base font-bold text-[#0F172A]">OSIM MAKN Ende</p>
                <p className="text-xs text-[#64748B]">Organisasi Siswa Intra Madrasah</p>
              </div>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#475569]">
              Portal resmi informasi kepengurusan, kegiatan, dokumentasi galeri, dan penyampaian
              aspirasi siswa MAKN Ende.
            </p>
            <p className="flex items-start gap-2 text-xs text-[#64748B]">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]" />
              <span>Jl. Raya Ende–Bajawa Km. 12, Nangaba, Kec. Ende, Kab. Ende, NTT 86352</span>
            </p>
          </div>

          <div className="space-y-3 md:col-span-3">
            <h3 className="font-heading text-sm font-semibold text-[#0F172A]">Tautan Cepat</h3>
            <ul className="space-y-2 text-sm text-[#475569]">
              <li><Link href="/" className="hover:text-[#059669]">Beranda</Link></li>
              <li><Link href="/struktur-osim" className="hover:text-[#059669]">Struktur OSIM</Link></li>
              <li><Link href="/kegiatan" className="hover:text-[#059669]">Kegiatan</Link></li>
              <li><Link href="/galeri" className="hover:text-[#059669]">Galeri</Link></li>
              <li><Link href="/aspirasi" className="hover:text-[#059669]">Aspirasi</Link></li>
            </ul>
          </div>

          <div className="space-y-3 md:col-span-4">
            <h3 className="font-heading text-sm font-semibold text-[#0F172A]">Media Sosial</h3>
            <p className="text-sm text-[#475569]">
              Ikuti dokumentasi kegiatan harian OSIM MAKN Ende.
            </p>
            <div className="flex items-center gap-2.5">
              <a
                href="#instagram"
                aria-label="Instagram OSIM MAKN Ende"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] transition hover:border-[#059669] hover:text-[#059669]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
              <a
                href="#youtube"
                aria-label="YouTube OSIM MAKN Ende"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] transition hover:border-[#059669] hover:text-[#059669]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
                  <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
                </svg>
              </a>
              <a
                href="#tiktok"
                aria-label="TikTok OSIM MAKN Ende"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] transition hover:border-[#059669] hover:text-[#059669]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 pt-5 text-xs text-[#64748B] sm:flex-row">
          <span>© 2026 OSIM MAKN Ende. Hak cipta dilindungi.</span>
          <span>Madrasah Aliyah Kejuruan Negeri Ende, Nusa Tenggara Timur</span>
        </div>
      </div>
    </footer>
  );
}
