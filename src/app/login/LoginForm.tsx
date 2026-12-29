"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { isSafeNextPath } from "@/lib/auth-rules";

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
      if (isSafeNextPath(next)) {
        router.push(next!);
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
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#FFFDF5] via-[#FBF9F2] to-[#FEF7E6] px-4 py-12">
      {/* Ornamen sudut kanan atas & kiri bawah serasi dengan Beranda */}
      <svg
        className="pointer-events-none absolute -right-12 -top-12 h-64 w-64"
        viewBox="0 0 240 240"
        fill="none"
        aria-hidden="true"
      >
        <path d="M100 0C152 38 198 92 240 165V0H100Z" fill="#059669" fillOpacity="0.9" />
        <path d="M78 0C132 42 182 102 240 190" stroke="#F59E0B" strokeWidth="7" strokeOpacity="0.85" />
      </svg>
      <svg
        className="pointer-events-none absolute -bottom-10 -left-10 h-48 w-48"
        viewBox="0 0 180 180"
        fill="none"
        aria-hidden="true"
      >
        <path d="M0 55C50 82 96 128 130 180H0V55Z" fill="#059669" fillOpacity="0.86" />
        <path d="M0 35C60 66 112 118 152 180" stroke="#F59E0B" strokeWidth="6" strokeOpacity="0.85" />
      </svg>

      <div className="relative w-full max-w-[420px] overflow-hidden rounded-2xl border border-[#E7DFCE] bg-[#FFFDF8] shadow-xl">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#16A34A] via-[#059669] to-[#D97706]" />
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
