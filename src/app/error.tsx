"use client";

import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-gradient-to-br from-[#FFFDF5] via-[#FBF9F2] to-[#FEF7E6] px-4 py-16 text-center">
      <div className="w-full max-w-md rounded-2xl border border-[#E7DFCE] bg-[#FFFDF8] p-8 shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-red-50 text-red-600">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-heading text-2xl font-bold text-[#0F172A]">
          Terjadi Kendala di Server
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#475569]">
          Halaman gagal dimuat sementara. Silakan coba muat ulang beberapa saat lagi.
        </p>
        {error.digest && (
          <p className="mt-3 rounded-lg bg-[#F8FAFC] px-3 py-1.5 font-mono text-xs text-[#64748B]">
            Kode: {error.digest}
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={reset} className="btn-primary">
            <RotateCcw className="h-4 w-4" />
            Coba Lagi
          </button>
          <Link href="/" className="btn-secondary">
            <Home className="h-4 w-4" />
            Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
