"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-4 font-sans text-[#0F172A]">
        <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold">Aplikasi Sedang Mengalami Gangguan</h1>
          <p className="mt-2 text-sm text-[#475569]">
            Maaf, terjadi kesalahan tak terduga. Silakan muat ulang halaman ini.
          </p>
          {error.digest && (
            <p className="mt-3 rounded-lg bg-[#F8FAFC] px-3 py-1.5 font-mono text-xs text-[#64748B]">
              Kode: {error.digest}
            </p>
          )}
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={reset}
              className="rounded-lg bg-[#065F46] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#047857]"
            >
              Muat Ulang
            </button>
            <a
              href="/"
              className="rounded-lg border border-[#E2E8F0] bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-[#F1F5F9]"
            >
              Beranda
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
