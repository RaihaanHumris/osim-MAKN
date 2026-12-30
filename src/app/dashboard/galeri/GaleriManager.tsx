"use client";

import { useMemo, useState } from "react";
import { Loader2, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { ConfirmModal } from "@/components/ConfirmModal";
import { ImageField } from "@/components/ImageField";
import { Pagination } from "@/components/Pagination";
import { useToast } from "@/components/ToastProvider";
import { formatDateId } from "@/lib/format";

export interface GaleriRow {
  id_galeri: number;
  id_kegiatan: number | null;
  judul: string;
  foto: string;
  created_at: string;
  kegiatan: { id_kegiatan: number; judul: string } | null;
  user: { id_user: number; nama: string };
}

const PAGE_SIZE = 10;

export function GaleriManager({
  initialItems,
  kegiatanOptions,
}: {
  initialItems: GaleriRow[];
  kegiatanOptions: { id_kegiatan: number; judul: string }[];
}) {
  const { showToast } = useToast();
  const [items, setItems] = useState<GaleriRow[]>(initialItems);
  const [query, setQuery] = useState("");
  const [filterKegiatan, setFilterKegiatan] = useState("all");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [judul, setJudul] = useState("");
  const [foto, setFoto] = useState("");
  const [idKegiatan, setIdKegiatan] = useState<string>("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<GaleriRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filterKegiatan === "none" && item.id_kegiatan !== null) return false;
      if (
        filterKegiatan !== "all" &&
        filterKegiatan !== "none" &&
        item.id_kegiatan !== Number(filterKegiatan)
      ) {
        return false;
      }
      if (q && !item.judul.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, query, filterKegiatan]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function openCreate() {
    setEditingId(null);
    setJudul("");
    setFoto("");
    setIdKegiatan("");
    setModalOpen(true);
  }

  function openEdit(item: GaleriRow) {
    setEditingId(item.id_galeri);
    setJudul(item.judul);
    setFoto(item.foto);
    setIdKegiatan(item.id_kegiatan ? String(item.id_kegiatan) : "");
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        judul,
        foto,
        id_kegiatan: idKegiatan ? Number(idKegiatan) : null,
      };
      const url = editingId ? `/api/galeri/${editingId}` : "/api/galeri";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menyimpan foto galeri.", "error");
        return;
      }
      if (editingId) {
        setItems((prev) => prev.map((it) => (it.id_galeri === editingId ? json.data : it)));
        showToast("Foto galeri berhasil diperbarui.");
      } else {
        setItems((prev) => [json.data, ...prev]);
        showToast("Foto berhasil ditambahkan ke galeri.");
      }
      setModalOpen(false);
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
      const res = await fetch(`/api/galeri/${deleteTarget.id_galeri}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menghapus foto.", "error");
        return;
      }
      setItems((prev) => prev.filter((it) => it.id_galeri !== deleteTarget.id_galeri));
      setDeleteTarget(null);
      showToast("Foto berhasil dihapus dari galeri.");
    } catch {
      showToast("Terjadi kesalahan koneksi.", "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">Kelola Galeri</h1>
          <p className="text-sm text-slate-600">
            Unggah dokumentasi kegiatan atau foto umum OSIM.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Unggah Foto
        </button>
      </div>

      <div className="card-osim flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Cari judul foto..."
            className="input-osim pl-9"
          />
        </div>
        <select
          value={filterKegiatan}
          onChange={(e) => {
            setFilterKegiatan(e.target.value);
            setPage(1);
          }}
          className="input-osim sm:w-72"
        >
          <option value="all">Semua Foto</option>
          <option value="none">Galeri Umum (Tanpa Kegiatan)</option>
          {kegiatanOptions.map((keg) => (
            <option key={keg.id_kegiatan} value={String(keg.id_kegiatan)}>
              {keg.judul}
            </option>
          ))}
        </select>
      </div>

      {filtered.length > PAGE_SIZE && (
        <div className="overflow-hidden rounded-xl border border-[#E7DFCE] shadow-sm">
          <Pagination
            page={currentPage}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
            className="border-b-0"
          />
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="card-osim p-10 text-center text-sm text-slate-500">
          Belum ada foto galeri yang sesuai filter.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {paginated.map((item) => (
            <div key={item.id_galeri} className="card-osim overflow-hidden">
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.foto} alt={item.judul} className="h-full w-full object-cover" />
              </div>
              <div className="p-2.5 sm:p-4">
                <h3 className="line-clamp-1 font-heading text-xs font-semibold text-slate-900 sm:text-sm">
                  {item.judul}
                </h3>
                <p className="mt-0.5 truncate text-[11px] text-slate-500 sm:mt-1 sm:text-xs">
                  {item.kegiatan?.judul ?? "Galeri Umum"} • {formatDateId(item.created_at)}
                </p>
                <div className="mt-2 flex items-center justify-end gap-1 border-t border-slate-100 pt-2 sm:mt-3 sm:gap-1.5 sm:pt-3">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-emerald-50 hover:text-[#059669] sm:p-2"
                    title="Edit"
                  >
                    <Pencil className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-red-50 hover:text-red-600 sm:p-2"
                    title="Hapus"
                  >
                    <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Add/Edit */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="relative my-auto w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-semibold text-slate-900">
                {editingId ? "Edit Foto Galeri" : "Tambah Foto Galeri"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Judul Foto</label>
                <input
                  type="text"
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  className="input-osim"
                  maxLength={150}
                  required
                />
              </div>

              <ImageField
                label="File / URL Foto"
                value={foto}
                onChange={setFoto}
                placeholder="/images/galeri-pelantikan.svg atau https://..."
              />

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Tautkan ke Kegiatan (Opsional)
                </label>
                <select
                  value={idKegiatan}
                  onChange={(e) => setIdKegiatan(e.target.value)}
                  className="input-osim"
                >
                  <option value="">Tidak ditautkan (Galeri Umum)</option>
                  {kegiatanOptions.map((keg) => (
                    <option key={keg.id_kegiatan} value={String(keg.id_kegiatan)}>
                      {keg.judul}
                    </option>
                  ))}
                </select>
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
                  {editingId ? "Simpan Perubahan" : "Simpan Foto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Foto Galeri?"
        description={`Apakah Anda yakin ingin menghapus foto "${deleteTarget?.judul}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
