"use client";

import { useState } from "react";
import { Loader2, MessageSquareText, Reply, Send } from "lucide-react";
import type { StatusAspirasi } from "@prisma/client";
import { StatusAspirasiBadge } from "@/components/StatusBadges";
import { EmptyState } from "@/components/EmptyState";
import { useToast } from "@/components/ToastProvider";
import { formatDateTimeId } from "@/lib/format";

export interface AspirasiHistoryItem {
  id_aspirasi: number;
  judul: string;
  pesan: string;
  status: StatusAspirasi;
  tanggapan: string | null;
  tanggal_tanggapan: string | null;
  created_at: string;
  penanggap: {
    nama: string;
    role: string;
  } | null;
}

export function AspirasiClient({ initialItems }: { initialItems: AspirasiHistoryItem[] }) {
  const { showToast } = useToast();
  const [items, setItems] = useState<AspirasiHistoryItem[]>(initialItems);
  const [judul, setJudul] = useState("");
  const [pesan, setPesan] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/aspirasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ judul, pesan }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal mengirim aspirasi.", "error");
        return;
      }
      setItems((prev) => [json.data, ...prev]);
      setJudul("");
      setPesan("");
      showToast("Aspirasi berhasil dikirim.");
    } catch {
      showToast("Terjadi kesalahan saat mengirim aspirasi.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Kiri: Form Kirim Aspirasi */}
      <div className="lg:col-span-5">
        <div className="card-osim p-6">
          <h2 className="font-heading text-xl font-bold text-[#0F172A]">Kirim Aspirasi Baru</h2>
          <p className="mt-1 text-sm text-[#475569]">
            Sampaikan ide, saran, atau keluhan secara sopan dan jelas agar cepat ditindaklanjuti.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="judul-aspirasi"
                className="mb-1.5 block text-sm font-semibold text-[#0F172A]"
              >
                Judul Aspirasi
              </label>
              <input
                id="judul-aspirasi"
                type="text"
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Contoh: Usulan penambahan rak buku perpustakaan"
                className="input-osim"
                maxLength={150}
                required
              />
            </div>

            <div>
              <label
                htmlFor="pesan-aspirasi"
                className="mb-1.5 block text-sm font-semibold text-[#0F172A]"
              >
                Pesan / Detail
              </label>
              <textarea
                id="pesan-aspirasi"
                rows={5}
                value={pesan}
                onChange={(e) => setPesan(e.target.value)}
                placeholder="Jelaskan saran, usulan, atau kendala yang kamu alami..."
                className="input-osim resize-y"
                maxLength={5000}
                required
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-amber w-full">
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {submitting ? "Mengirim..." : "Kirim Aspirasi"}
            </button>
          </form>
        </div>
      </div>

      {/* Kanan: Riwayat Aspirasi Saya */}
      <div className="lg:col-span-7">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-heading text-xl font-bold text-[#0F172A]">Riwayat Aspirasi Saya</h2>
          <span className="rounded-full bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#065F46] tabular-nums">
            {items.length} aspirasi
          </span>
        </div>

        {items.length === 0 ? (
          <EmptyState
            icon={MessageSquareText}
            title="Belum ada aspirasi yang dikirim"
            description="Yuk sampaikan idemu melalui formulir di samping! Semua riwayat dan balasan pengurus akan tampil di sini."
          />
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.id_aspirasi} className="card-osim p-6">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-heading text-base font-semibold text-[#0F172A]">
                      {item.judul}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#64748B] tabular-nums">
                      Dikirim {formatDateTimeId(item.created_at)}
                    </p>
                  </div>
                  <StatusAspirasiBadge status={item.status} />
                </div>

                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#475569]">
                  {item.pesan}
                </p>

                {item.tanggapan && (
                  <div className="mt-4 rounded-xl border border-emerald-200 bg-[#ECFDF5] p-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#065F46]">
                      <Reply className="h-4 w-4" />
                      <span>Tanggapan dari {item.penanggap?.nama ?? "Pengurus OSIM"}</span>
                      {item.tanggal_tanggapan && (
                        <span className="font-normal text-[#047857] tabular-nums">
                          • {formatDateTimeId(item.tanggal_tanggapan)}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#0F172A]">
                      {item.tanggapan}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
