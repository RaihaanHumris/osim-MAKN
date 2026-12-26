"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, Loader2, UserPlus } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

export function RegisterForm() {
  const router = useRouter();
  const { showToast } = useToast();
  const [nama, setNama] = useState("");
  const [kelas, setKelas] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nama, kelas, username, password, confirmPassword }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Registrasi gagal.", "error");
        return;
      }
      showToast("Akun siswa berhasil dibuat! Selamat datang.");
      router.push("/aspirasi");
      router.refresh();
    } catch {
      showToast("Terjadi kesalahan koneksi.", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <div className="card-osim w-full max-w-[420px] p-7 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <Link href="/" className="shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-osim.jpg"
              alt="Logo OSIM MAKN Ende"
              className="h-14 w-14 rounded-xl bg-white object-contain p-0.5 shadow-sm ring-1 ring-[#E2E8F0]"
            />
          </Link>
          <h1 className="mt-4 font-heading text-2xl font-bold text-slate-900">
            Daftar Akun Siswa
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Buat akun untuk mengirim dan memantau aspirasimu.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="nama" className="mb-1.5 block text-sm font-medium text-slate-700">
              Nama Lengkap
            </label>
            <input
              id="nama"
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Ahmad Zaki"
              className="input-osim"
              required
            />
          </div>

          <div>
            <label htmlFor="kelas" className="mb-1.5 block text-sm font-medium text-slate-700">
              Kelas
            </label>
            <input
              id="kelas"
              type="text"
              value={kelas}
              onChange={(e) => setKelas(e.target.value)}
              placeholder="Contoh: X IPA 1"
              className="input-osim"
              maxLength={20}
              required
            />
          </div>

          <div>
            <label htmlFor="username" className="mb-1.5 block text-sm font-medium text-slate-700">
              Username
            </label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Huruf, angka, titik, atau underscore"
              className="input-osim"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="input-osim pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-slate-700">
              Konfirmasi Password
            </label>
            <input
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi password"
              className="input-osim"
              required
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
            {loading ? "Mendaftarkan..." : "Daftar"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-semibold text-[#059669] hover:text-[#047857]">
            Masuk
          </Link>
        </p>
      </div>

      <Link href="/" className="mt-5 text-sm font-medium text-slate-500 hover:text-[#059669]">
        ← Kembali ke Beranda
      </Link>
    </div>
  );
}
