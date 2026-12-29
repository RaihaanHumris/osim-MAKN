import Link from "next/link";
import { CalendarDays, Home } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center bg-gradient-to-br from-[#FFFDF5] via-[#FBF9F2] to-[#FEF7E6] px-4 py-16 text-center">
      <div className="w-full max-w-md rounded-2xl border border-[#E7DFCE] bg-[#FFFDF8] p-8 shadow-sm">
        <span className="badge-pill">404</span>
        <h1 className="mt-4 font-heading text-2xl font-bold text-[#0F172A]">
          Halaman Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#475569]">
          Alamat yang Anda buka mungkin sudah dipindahkan atau tidak tersedia.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="btn-primary">
            <Home className="h-4 w-4" />
            Ke Beranda
          </Link>
          <Link href="/kegiatan" className="btn-secondary">
            <CalendarDays className="h-4 w-4" />
            Lihat Kegiatan
          </Link>
        </div>
      </div>
    </div>
  );
}
