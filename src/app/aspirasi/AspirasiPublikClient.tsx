"use client";

import { useState } from "react";
import { Check, Copy, Loader2, Reply, Search, Send } from "lucide-react";
import type { StatusAspirasi } from "@prisma/client";
import { StatusAspirasiBadge } from "@/components/StatusBadges";
import { useToast } from "@/components/ToastProvider";
import { formatDateTimeId, KELAS_GROUPS } from "@/lib/format";

interface TrackedAspirasi {
  kode_lacak: string;
  judul: string;
  pesan: string;
  status: StatusAspirasi;
  tanggapan: string | null;
  tanggal_tanggapan: string | null;
  created_at: string;
  penanggap: { nama: string } | null;
}

export function AspirasiPublikClient() {
  const { showToast } = useToast();

  // Form kirim aspirasi publik
  const [anonim, setAnonim] = useState(false);
  const [nama, setNama] = useState("");
  const [kelas, setKelas] = useState("");
  const [judul, setJudul] = useState("");
  const [pesan, setPesan] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [createdCode, setCreatedCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Form lacak kode
  const [kodeInput, setKodeInput] = useState("");
  const [searching, setSearching] = useState(false);
  const [tracked, setTracked] = useState<TrackedAspirasi | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/aspirasi/publik", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama_pengirim: anonim ? "Anonim" : nama.trim() || "Anonim",
          kelas_pengirim: anonim ? null : kelas.trim() || null,
          judul,
          pesan,
          website,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal mengirim aspirasi.", "error");
        return;
      }
      const kode: string = json.data?.kode_lacak;
      setCreatedCode(kode);
      setKodeInput(kode);
      setJudul("");
      setPesan("");
      setNama("");
      setKelas("");
      showToast("Aspirasi berhasil dikirim! Simpan kode lacak Anda.");
    } catch {
      showToast("Terjadi kesalahan koneksi.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopyCode() {
    if (!createdCode) return;
    try {
      await navigator.clipboard.writeText(createdCode);
      setCopied(true);
      showToast("Kode lacak disalin.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("Gagal menyalin kode.", "error");
    }
  }

  async function handleTrack(e: React.FormEvent) {
    e.preventDefault();
    setTrackError(null);
    setTracked(null);
    const cleaned = kodeInput.trim().toUpperCase();
    if (!cleaned) return;
    setSearching(true);
    try {
      const res = await fetch(`/api/aspirasi/lacak?kode=${encodeURIComponent(cleaned)}`);
      const json = await res.json();
      if (!res.ok) {
        setTrackError(json.error || "Kode lacak tidak ditemukan.");
        return;
      }
      setTracked(json.data);
    } catch {
      setTrackError("Terjadi kesalahan koneksi.");
    } finally {
      setSearching(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Kiri: Form Kirim Aspirasi Publik */}
      <div className="lg:col-span-6">
        <div className="card-osim p-6">
          <h2 className="font-heading text-xl font-bold text-[#0F172A]">Kirim Aspirasi</h2>
          <p className="mt-1 text-sm text-[#475569]">
            Tidak perlu login. Kamu bisa menulis nama atau mengirim secara anonim.
          </p>

          {createdCode && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-[#ECFDF5] p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#065F46]">
                Aspirasi Terkirim — Simpan Kode Lacak Anda
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-white px-3 py-1.5 font-mono text-base font-bold tracking-wider text-[#0F172A] shadow-sm">
                  {createdCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-[#065F46]" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Tersalin" : "Salin"}
                </button>
              </div>
              <p className="mt-2 text-xs text-[#047857]">
                Gunakan kode ini di panel sebelah kanan untuk memantau status &amp; tanggapan pengurus.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {/* Honeypot */}
            <input
              type="text"
              name="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />

            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#475569]">
              <input
                type="checkbox"
                checked={anonim}
                onChange={(e) => setAnonim(e.target.checked)}
                className="h-4 w-4 rounded border-[#CBD5E1] text-[#065F46] focus:ring-[#065F46]"
              />
              Kirim sebagai Anonim (sembunyikan nama)
            </label>

            {!anonim && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="pub-nama" className="mb-1.5 block text-sm font-semibold text-[#0F172A]">
                    Nama (Opsional)
                  </label>
                  <input
                    id="pub-nama"
                    type="text"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Contoh: Budi Santoso"
                    className="input-osim"
                    maxLength={100}
                  />
                </div>
                <div>
                  <label htmlFor="pub-kelas" className="mb-1.5 block text-sm font-semibold text-[#0F172A]">
                    Kelas (Opsional)
                  </label>
                  <select
                    id="pub-kelas"
                    value={kelas}
                    onChange={(e) => setKelas(e.target.value)}
                    className="input-osim"
                  >
                    <option value="">— Pilih kelas —</option>
                    {KELAS_GROUPS.map((group) => (
                      <optgroup key={group.label} label={group.label}>
                        {group.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div>
              <label htmlFor="pub-judul" className="mb-1.5 block text-sm font-semibold text-[#0F172A]">
                Judul Aspirasi
              </label>
              <input
                id="pub-judul"
                type="text"
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Contoh: Usulan penambahan sudut baca"
                className="input-osim"
                maxLength={150}
                required
              />
            </div>

            <div>
              <label htmlFor="pub-pesan" className="mb-1.5 block text-sm font-semibold text-[#0F172A]">
                Pesan / Usulan
              </label>
              <textarea
                id="pub-pesan"
                rows={5}
                value={pesan}
                onChange={(e) => setPesan(e.target.value)}
                placeholder="Sampaikan masukan secara jelas dan sopan..."
                className="input-osim resize-y"
                maxLength={5000}
                required
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-amber w-full">
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {submitting ? "Mengirim..." : "Kirim Aspirasi"}
            </button>
          </form>
        </div>
      </div>

      {/* Kanan: Lacak Status Aspirasi */}
      <div className="lg:col-span-6">
        <div className="card-osim p-6">
          <h2 className="font-heading text-xl font-bold text-[#0F172A]">Lacak Status Aspirasi</h2>
          <p className="mt-1 text-sm text-[#475569]">
            Masukkan kode lacak yang kamu terima untuk melihat status &amp; tanggapan resmi OSIM.
          </p>

          <form onSubmit={handleTrack} className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              value={kodeInput}
              onChange={(e) => setKodeInput(e.target.value.toUpperCase())}
              placeholder="Contoh: ASP-2026-A1B2C3D4E5F6"
              className="input-osim flex-1 font-mono uppercase"
              maxLength={24}
              required
            />
            <button type="submit" disabled={searching} className="btn-primary shrink-0">
              {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              Cek Status
            </button>
          </form>

          {trackError && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {trackError}
            </div>
          )}

          {tracked && (
            <div className="mt-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-bold text-[#065F46]">
                    {tracked.kode_lacak}
                  </span>
                  <h3 className="mt-1 font-heading text-base font-bold text-[#0F172A]">
                    {tracked.judul}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#64748B] tabular-nums">
                    Dikirim {formatDateTimeId(tracked.created_at)}
                  </p>
                </div>
                <StatusAspirasiBadge status={tracked.status} />
              </div>

              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#475569]">
                {tracked.pesan}
              </p>

              {tracked.tanggapan ? (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-[#ECFDF5] p-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#065F46]">
                    <Reply className="h-4 w-4" />
                    <span>Tanggapan dari {tracked.penanggap?.nama ?? "Pengurus OSIM"}</span>
                    {tracked.tanggal_tanggapan && (
                      <span className="font-normal text-[#047857] tabular-nums">
                        • {formatDateTimeId(tracked.tanggal_tanggapan)}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#0F172A]">
                    {tracked.tanggapan}
                  </p>
                </div>
              ) : (
                <p className="mt-4 rounded-lg bg-[#FEF3C7]/60 px-3 py-2 text-xs text-[#92400E]">
                  Belum ada tanggapan resmi. Silakan cek kembali beberapa saat lagi.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
