"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Award,
  ExternalLink,
  FolderKanban,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { ConfirmModal } from "@/components/ConfirmModal";
import { useToast } from "@/components/ToastProvider";

export interface PortofolioRow {
  id_portofolio: number;
  judul: string;
  kategori: string;
  tahun: string;
  deskripsi: string | null;
  tautan: string | null;
}

const KATEGORI_OPTIONS = [
  { value: "prestasi", label: "Prestasi / Lomba" },
  { value: "proyek", label: "Proyek" },
  { value: "kepanitiaan", label: "Kepanitiaan" },
  { value: "organisasi", label: "Organisasi" },
  { value: "karya", label: "Karya / Publikasi" },
] as const;

const KATEGORI_META: Record<string, { label: string; className: string; icon: typeof Award }> = {
  prestasi: { label: "Prestasi", className: "bg-[#FEF3C7] text-[#92400E]", icon: Award },
  proyek: { label: "Proyek", className: "bg-[#DBEAFE] text-[#1E40AF]", icon: FolderKanban },
  kepanitiaan: { label: "Kepanitiaan", className: "bg-[#D1FAE5] text-[#065F46]", icon: Users },
  organisasi: { label: "Organisasi", className: "bg-[#ECFDF5] text-[#065F46]", icon: Users },
  karya: { label: "Karya", className: "bg-[#F1F5F9] text-[#475569]", icon: Sparkles },
};

export function PortofolioManager({
  userId,
  initialItems,
}: {
  userId: number;
  initialItems: PortofolioRow[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [items, setItems] = useState<PortofolioRow[]>(initialItems);
  const [modalOpen, setModalOpen] = useState(false);
  const [judul, setJudul] = useState("");
  const [kategori, setKategori] = useState<string>("prestasi");
  const [tahun, setTahun] = useState(String(new Date().getFullYear()));
  const [deskripsi, setDeskripsi] = useState("");
  const [tautan, setTautan] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PortofolioRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/portofolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_user: userId,
          judul,
          kategori,
          tahun,
          deskripsi: deskripsi.trim() || null,
          tautan: tautan.trim() || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menambahkan portofolio.", "error");
        return;
      }
      setItems((prev) => [json.data, ...prev]);
      setModalOpen(false);
      setJudul("");
      setKategori("prestasi");
      setTahun(String(new Date().getFullYear()));
      setDeskripsi("");
      setTautan("");
      showToast("Portofolio berhasil ditambahkan.");
      router.refresh();
    } catch {
      showToast("Terjadi kesalahan koneksi.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/portofolio/${deleteTarget.id_portofolio}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menghapus portofolio.", "error");
        return;
      }
      setItems((prev) => prev.filter((it) => it.id_portofolio !== deleteTarget.id_portofolio));
      setDeleteTarget(null);
      showToast("Item portofolio dihapus.");
      router.refresh();
    } catch {
      showToast("Terjadi kesalahan koneksi.", "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-heading text-lg font-bold text-[#0F172A]">Portofolio &amp; Prestasi</h3>
          <p className="text-xs text-[#64748B]">
            Tampil di halaman profil publik Struktur OSIM Anda.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="btn-primary px-3.5 py-2 text-xs"
        >
          <Plus className="h-3.5 w-3.5" />
          Tambah Portofolio
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-5 py-8 text-center text-sm text-[#64748B]">
          Belum ada portofolio. Tambahkan prestasi lomba, proyek, kepanitiaan, atau karya Anda.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const meta = KATEGORI_META[item.kategori] ?? KATEGORI_META.karya;
            const Icon = meta.icon;
            return (
              <div
                key={item.id_portofolio}
                className="flex items-start justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${meta.className}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${meta.className}`}
                      >
                        {meta.label}
                      </span>
                      <span className="text-[11px] font-semibold tabular-nums text-[#64748B]">
                        {item.tahun}
                      </span>
                    </div>
                    <p className="mt-1 font-heading text-sm font-semibold text-[#0F172A]">
                      {item.judul}
                    </p>
                    {item.deskripsi && (
                      <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                        {item.deskripsi}
                      </p>
                    )}
                    {item.tautan && (
                      <a
                        href={item.tautan}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#065F46] hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Lihat Tautan
                      </a>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="shrink-0 rounded-lg border border-[#E2E8F0] bg-white p-2 text-[#64748B] hover:bg-red-50 hover:text-red-600"
                  title="Hapus"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="relative my-auto w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                Tambah Portofolio / Prestasi
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Judul Portofolio / Prestasi
                </label>
                <input
                  type="text"
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  placeholder="Contoh: Juara 1 Lomba Web Design Tingkat Provinsi"
                  className="input-osim"
                  maxLength={150}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Kategori</label>
                  <select
                    value={kategori}
                    onChange={(e) => setKategori(e.target.value)}
                    className="input-osim"
                  >
                    {KATEGORI_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Tahun</label>
                  <input
                    type="text"
                    value={tahun}
                    onChange={(e) => setTahun(e.target.value)}
                    placeholder="2026"
                    className="input-osim tabular-nums"
                    maxLength={20}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Deskripsi (Opsional)
                </label>
                <textarea
                  rows={3}
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Ceritakan singkat peran, pencapaian, atau penyelenggara..."
                  className="input-osim resize-y"
                  maxLength={2000}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Tautan Bukti / Proyek (Opsional)
                </label>
                <input
                  type="url"
                  value={tautan}
                  onChange={(e) => setTautan(e.target.value)}
                  placeholder="https://drive.google.com/... atau https://github.com/..."
                  className="input-osim"
                  maxLength={255}
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary"
                  disabled={saving}
                >
                  Batal
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Simpan Portofolio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Portofolio?"
        description={`Item "${deleteTarget?.judul}" akan dihapus dari profil Anda.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
