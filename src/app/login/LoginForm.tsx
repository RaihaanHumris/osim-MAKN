"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Eye,
  EyeOff,
  Loader2,
  MessageSquareText,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { isSafeNextPath } from "@/lib/auth-rules";

const FEATURES = [
  {
    icon: CalendarDays,
    title: "Kegiatan & Galeri",
    desc: "Publikasi program kerja, berita, dan dokumentasi resmi.",
  },
  {
    icon: MessageSquareText,
    title: "Tindak Lanjut Aspirasi",
    desc: "Kelola masukan siswa dengan status & tanggapan transparan.",
  },
  {
    icon: Wallet,
    title: "Buku Kas & Dokumen",
    desc: "Pencatatan keuangan dan arsip PDF juknis terpusat.",
  },
];

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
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

  function handlePasswordKeyState(e: React.KeyboardEvent<HTMLInputElement>) {
    setCapsLockOn(e.getModifierState("CapsLock"));
  }

  return (
    <div className="grid min-h-screen bg-[#FBF9F2] lg:grid-cols-12">
      {/* Panel Kiri — Khusus Desktop */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#0F766E] p-10 text-white lg:col-span-6 lg:flex xl:col-span-7 xl:p-14">
        {/* Motif geometris Islami halus */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full text-[#FEF3C7] opacity-[0.07]"
          viewBox="0 0 400 400"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          aria-hidden="true"
        >
          <pattern id="islamic-geo-login" width="52" height="52" patternUnits="userSpaceOnUse">
            <path
              d="M26 0L32 20L52 26L32 32L26 52L20 32L0 26L20 20Z"
              stroke="currentColor"
              strokeWidth="1"
            />
            <rect
              x="18"
              y="18"
              width="16"
              height="16"
              transform="rotate(45 26 26)"
              stroke="currentColor"
              strokeWidth="0.7"
            />
          </pattern>
          <rect width="400" height="400" fill="url(#islamic-geo-login)" />
        </svg>

        {/* Aksen garis tipis emas di sisi kanan */}
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-1 bg-gradient-to-b from-[#FCD34D] via-[#B45309] to-[#064E3B]"
          aria-hidden="true"
        />

        {/* Brand */}
        <div className="relative flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo-osim.jpg"
            alt="Logo OSIM MAKN Ende"
            className="h-12 w-12 shrink-0 rounded-xl bg-white object-contain p-0.5 shadow-md"
          />
          <div className="leading-tight">
            <p className="font-heading text-lg font-bold text-white">OSIM MAKN Ende</p>
            <p className="text-xs font-medium text-[#ECFDF5]/85">
              Organisasi Siswa Intra Madrasah
            </p>
          </div>
        </div>

        {/* Konten Utama Panel Kiri */}
        <div className="relative my-auto max-w-xl space-y-6 py-8">
          <div className="overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-1.5 shadow-2xl backdrop-blur-sm">
            <div className="aspect-[16/10] overflow-hidden rounded-xl bg-[#064E3B]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero-osim.jpg"
                alt="Pengurus OSIM MAKN Ende"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="font-heading text-2xl font-bold leading-snug text-white xl:text-3xl">
              Portal Pengelolaan Pengurus &amp; Admin
            </h2>
            <p className="text-sm leading-relaxed text-[#ECFDF5]/90">
              Satu ruang kerja terpadu untuk mengelola informasi madrasah, melayani aspirasi siswa,
              dan menjaga administrasi OSIM tetap rapi.
            </p>
          </div>

          <ul className="space-y-3 pt-1">
            {FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15 text-[#FEF3C7]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="leading-snug">
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="text-xs text-[#ECFDF5]/80">{item.desc}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Footer Panel Kiri */}
        <p className="relative text-xs font-medium text-[#ECFDF5]/80">
          Madrasah Aliyah Kejuruan Negeri Ende · Periode 2026/2027
        </p>
      </aside>

      {/* Panel Kanan — Form Login */}
      <main className="relative flex flex-col justify-center px-5 py-10 sm:px-10 lg:col-span-6 xl:col-span-5">
        <div className="mx-auto w-full max-w-[420px]">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#44403C] transition-colors hover:text-[#065F46]"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>

          <div className="overflow-hidden rounded-2xl border border-[#E7DFCE] bg-[#FFFDF8] shadow-xl">
            <div className="h-1.5 w-full bg-gradient-to-r from-[#047857] via-[#065F46] to-[#B45309]" />
            <div className="p-7 sm:p-8">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/logo-osim.jpg"
                  alt="Logo OSIM MAKN Ende"
                  className="h-12 w-12 shrink-0 rounded-lg bg-white object-contain lg:hidden"
                />
                <div className="leading-tight">
                  <span className="badge-pill mb-1.5 px-2.5 py-0.5 text-[11px]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#065F46]" aria-hidden="true" />
                    Portal Pengurus
                  </span>
                  <h1 className="font-heading text-xl font-bold text-[#0F172A] sm:text-2xl">
                    Masuk OSIM MAKN Ende
                  </h1>
                </div>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-[#57534E]">
                Akses khusus Admin dan Pengurus aktif periode 2026/2027.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="username"
                    className="mb-1.5 block text-sm font-semibold text-[#0F172A]"
                  >
                    Username
                  </label>
                  <input
                    id="username"
                    type="text"
                    autoComplete="username"
                    autoFocus
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Masukkan username"
                    className="input-osim"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-1.5 block text-sm font-semibold text-[#0F172A]"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyUp={handlePasswordKeyState}
                      onKeyDown={handlePasswordKeyState}
                      onBlur={() => setCapsLockOn(false)}
                      placeholder="Masukkan password"
                      className="input-osim pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#475569] hover:text-[#0F172A]"
                      aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {capsLockOn && (
                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#92400E]">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      Caps Lock sedang aktif.
                    </p>
                  )}
                </div>

                <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {loading ? "Memproses..." : "Masuk"}
                </button>
              </form>

              <div className="mt-5 flex items-start gap-2 rounded-lg border border-[#E7DFCE] bg-[#FBF9F2] px-3 py-2.5 text-[11px] leading-relaxed text-[#44403C]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#065F46]" aria-hidden="true" />
                <span>
                  Sesi dilindungi &amp; percobaan login dibatasi untuk menjaga keamanan akun.
                </span>
              </div>

              <p className="mt-4 text-center text-xs text-[#57534E]">
                Belum punya akun? Hubungi Admin/Pembina OSIM MAKN Ende.
              </p>
            </div>
          </div>

          {/* Arahkan siswa yang ingin mengirim aspirasi tanpa login */}
          <div className="mt-4 rounded-xl border border-[#E7DFCE] bg-[#FFFDF8] px-4 py-3 text-center text-xs text-[#44403C]">
            Siswa yang ingin menyampaikan masukan tanpa login?{" "}
            <Link
              href="/aspirasi"
              className="inline-flex items-center gap-1 font-semibold text-[#92400E] hover:underline"
            >
              <span>Buka Kotak Aspirasi</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
