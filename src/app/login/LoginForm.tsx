"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Login gagal.", "error");
        return;
      }

      showToast(`Selamat datang, ${json.user.nama}.`);
      const next = searchParams.get("next");
      if (next && next.startsWith("/") && !next.startsWith("//")) {
        router.push(next);
      } else if (json.user.role === "admin" || json.user.role === "pengurus") {
        router.push("/dashboard");
      } else {
        router.push("/aspirasi");
      }
      router.refresh();
    } catch {
      showToast("Terjadi kesalahan koneksi.", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#F8FAFC] px-4 py-12">
      {/* Subtle Islamic geometric background accent */}
      <svg
        className="pointer-events-none absolute right-0 top-0 h-96 w-96 text-[#065F46] opacity-5"
        viewBox="0 0 200 200"
        fill="none"
        aria-hidden="true"
      >
        <pattern id="islamic-geo-login" width="40" height="40" patternUnits="userSpaceOnUse">
          <path
            d="M20 0L25 15L40 20L25 25L20 40L15 25L0 20L15 15Z"
            stroke="currentColor"
            strokeWidth="1"
          />
          <circle cx="20" cy="20" r="6" stroke="currentColor" strokeWidth="0.75" />
        </pattern>
        <rect width="200" height="200" fill="url(#islamic-geo-login)" />
      </svg>

      <div className="relative w-full max-w-[420px] overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-lg">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#065F46] via-[#10B981] to-[#D97706]" />
        <div className="p-7 sm:p-8">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-osim.jpg"
              alt="Logo OSIM MAKN Ende"
              className="h-12 w-12 shrink-0 rounded-lg bg-white object-contain"
            />
            <div className="leading-tight">
              <span className="badge-pill mb-1 px-2.5 py-0.5 text-[11px]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
                Portal Pengurus
              </span>
              <h1 className="font-heading text-xl font-bold text-[#0F172A]">Masuk OSIM MAKN Ende</h1>
            </div>
          </div>
          <p className="mt-3 text-xs text-[#64748B]">
            Akses khusus Admin dan Pengurus aktif periode 2026/2027.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="username" className="mb-1.5 block text-sm font-semibold text-[#0F172A]">
                Username
              </label>
              <input
                id="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username"
                className="input-osim"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-[#0F172A]">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="input-osim pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A]"
                  aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Memproses..." : "Masuk"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#64748B]">
            Belum punya akun? Hubungi Admin/Pembina OSIM MAKN Ende.
          </p>

          <div className="mt-4 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-[#475569]">
            <p className="font-semibold text-[#0F172A]">Akun uji coba (setelah seed):</p>
            <p className="mt-1">
              Admin: <code>admin</code> / <code>admin123</code> • Pengurus: <code>ketua_osim</code> /{" "}
              <code>osim123</code>
            </p>
          </div>
        </div>
      </div>

      <Link
        href="/"
        className="relative mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] transition-colors hover:text-[#065F46]"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Beranda
      </Link>
    </div>
  );
}
