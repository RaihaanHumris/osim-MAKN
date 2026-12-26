"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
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
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <div className="w-full max-w-[400px] rounded-xl border border-[#E2E8F0] bg-white p-7 sm:p-8">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo-osim.jpg"
            alt="Logo OSIM MAKN Ende"
            className="h-12 w-12 shrink-0 rounded-lg bg-white object-contain"
          />
          <div className="leading-tight">
            <h1 className="font-heading text-xl font-bold text-[#0F172A]">Masuk Pengurus</h1>
            <p className="text-xs text-[#64748B]">Khusus Admin &amp; Pengurus OSIM MAKN Ende</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="username" className="mb-1.5 block text-sm font-medium text-[#0F172A]">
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
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-[#0F172A]">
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

        <div className="mt-4 border-t border-[#E2E8F0] pt-4 text-xs text-[#64748B]">
          <p className="font-semibold text-[#475569]">Akun uji coba (setelah seed):</p>
          <p className="mt-1">
            Admin: <code>admin</code> / <code>admin123</code> • Pengurus: <code>ketua_osim</code> / <code>osim123</code>
          </p>
        </div>
      </div>

      <Link href="/" className="mt-5 text-sm text-[#64748B] hover:text-[#065F46]">
        ← Kembali ke Beranda
      </Link>
    </div>
  );
}
