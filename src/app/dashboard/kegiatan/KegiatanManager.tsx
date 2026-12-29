"use client";

import { useMemo, useState } from "react";
import { Download, Loader2, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import type { KategoriKegiatan, Role, StatusKegiatan } from "@prisma/client";
import { KategoriBadge, StatusKegiatanBadge } from "@/components/StatusBadges";
import { ConfirmModal } from "@/components/ConfirmModal";
import { ImageField } from "@/components/ImageField";
import { useToast } from "@/components/ToastProvider";
import { downloadCsv } from "@/lib/csv";
import { formatDateId, toDateInputValue } from "@/lib/format";

export interface KegiatanRow {
  id_kegiatan: number;
  id_user: number;
  judul: string;
  isi: string;
  tanggal_kegiatan: string;
  kategori_kegiatan: KategoriKegiatan;
  lokasi: string;
  thumbnail: string;
  status: StatusKegiatan;
  user: { id_user: number; nama: string; role: Role };
  _count: { galeri: number };
}

interface FormState {
  judul: string;
  isi: string;
  tanggal_kegiatan: string;
  kategori_kegiatan: KategoriKegiatan;
  lokasi: string;
  thumbnail: string;
  status: StatusKegiatan;
}

const DEFAULT_FORM: FormState = {
  judul: "",
  isi: "",
  tanggal_kegiatan: new Date().toISOString().slice(0, 10),
  kategori_kegiatan: "publik",
  lokasi: "",
  thumbnail: "/images/kegiatan-maulid.svg",
  status: "draft",
};

const PAGE_SIZE = 8;

export function KegiatanManager({
  initialItems,
  currentUserId,
  currentRole,
}: {
  initialItems: KegiatanRow[];
  currentUserId: number;
  currentRole: Role;
}) {
  const { showToast } = useToast();
  const [items, setItems] = useState<KegiatanRow[]>(initialItems);
  const [query, setQuery] = useState("");
  const [filterKategori, setFilterKategori] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<KegiatanRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filterKategori !== "all" && item.kategori_kegiatan !== filterKategori) return false;
      if (filterStatus !== "all" && item.status !== filterStatus) return false;
      if (q && !item.judul.toLowerCase().includes(q) && !item.lokasi.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [items, query, filterKategori, filterStatus]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function openCreate() {
    setEditingId(null);
    setForm(DEFAULT_FORM);
    setModalOpen(true);
  }

  function openEdit(item: KegiatanRow) {
    setEditingId(item.id_kegiatan);
    setForm({
      judul: item.judul,
      isi: item.isi,
      tanggal_kegiatan: toDateInputValue(item.tanggal_kegiatan),
      kategori_kegiatan: item.kategori_kegiatan,
      lokasi: item.lokasi,
      thumbnail: item.thumbnail,
      status: item.status,
    });
    setModalOpen(true);
  }

  async function refreshList() {
    const res = await fetch("/api/kegiatan?scope=dashboard");
    if (res.ok) {
      const json = await res.json();
      setItems(json.data ?? []);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/kegiatan/${editingId}` : "/api/kegiatan";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menyimpan kegiatan.", "error");
        return;
      }
      await refreshList();
      setModalOpen(false);
      showToast(
        editingId
          ? "Kegiatan berhasil diperbarui."
          : form.status === "draft"
            ? "Kegiatan disimpan sebagai draft."
            : "Kegiatan berhasil ditambahkan."
      );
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
      const res = await fetch(`/api/kegiatan/${deleteTarget.id_kegiatan}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menghapus kegiatan.", "error");
        return;
      }
      setItems((prev) => prev.filter((item) => item.id_kegiatan !== deleteTarget.id_kegiatan));
      setDeleteTarget(null);
      showToast("Kegiatan berhasil dihapus.");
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
          <h1 className="font-heading text-2xl font-bold text-slate-900">Kelola Kegiatan</h1>
          <p className="text-sm text-slate-600">
            Buat, ubah, dan atur publikasi agenda publik maupun internal OSIM.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                "kegiatan-osim",
                ["Judul", "Tanggal", "Lokasi", "Kategori", "Status", "Penulis", "Jumlah Foto"],
                filtered.map((it) => [
                  it.judul,
                  toDateInputValue(it.tanggal_kegiatan),
                  it.lokasi,
                  it.kategori_kegiatan,
                  it.status,
                  it.user.nama,
                  it._count.galeri,
                ])
              )
            }
            className="btn-secondary"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button type="button" onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" />
            Tambah Kegiatan
          </button>
        </div>
      </div>

      {/* Filters */}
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
            placeholder="Cari judul atau lokasi..."
            className="input-osim pl-9"
          />
        </div>
        <select
          value={filterKategori}
          onChange={(e) => {
            setFilterKategori(e.target.value);
            setPage(1);
          }}
          className="input-osim sm:w-44"
        >
          <option value="all">Semua Kategori</option>
          <option value="publik">Publik</option>
          <option value="osim">Internal OSIM</option>
        </select>
        <select
          value={filterStatus}
          onChange={(e) => {
            setFilterStatus(e.target.value);
            setPage(1);
          }}
          className="input-osim sm:w-40"
        >
          <option value="all">Semua Status</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="selesai">Selesai</option>
        </select>
      </div>

      {/* Table */}
      <div className="card-osim overflow-hidden">
        {/* Tampilan kartu untuk layar HP */}
        <div className="divide-y divide-slate-100 md:hidden">
          {paginated.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-slate-500">
              Tidak ada data kegiatan.
            </p>
          ) : (
            paginated.map((item) => {
              const canDelete = currentRole === "admin" || item.id_user === currentUserId;
              return (
                <div key={item.id_kegiatan} className="space-y-2.5 p-4">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{item.judul}</p>
                    <p className="text-xs text-slate-500">
                      {formatDateId(item.tanggal_kegiatan)} • {item.lokasi}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <KategoriBadge kategori={item.kategori_kegiatan} />
                      <StatusKegiatanBadge status={item.status} />
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-emerald-50 hover:text-[#059669]"
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-red-50 hover:text-red-600"
                          title="Hapus"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Kegiatan</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Foto</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    Tidak ada data kegiatan.
                  </td>
                </tr>
              ) : (
                paginated.map((item) => {
                  const canDelete = currentRole === "admin" || item.id_user === currentUserId;
                  return (
                    <tr key={item.id_kegiatan} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="line-clamp-1 font-medium text-slate-900">{item.judul}</p>
                        <p className="text-xs text-slate-500">
                          {item.lokasi} • oleh {item.user.nama}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {formatDateId(item.tanggal_kegiatan)}
                      </td>
                      <td className="px-4 py-3">
                        <KategoriBadge kategori={item.kategori_kegiatan} />
                      </td>
                      <td className="px-4 py-3">
                        <StatusKegiatanBadge status={item.status} />
                      </td>
                      <td className="px-4 py-3 text-slate-600">{item._count.galeri}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-emerald-50 hover:text-[#059669]"
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-red-50 hover:text-red-600"
                              title="Hapus"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-sm">
            <span className="text-slate-500">
              Halaman {page} dari {totalPages} ({filtered.length} data)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                Sebelumnya
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                Berikutnya
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="relative my-auto w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-semibold text-slate-900">
                {editingId ? "Edit Kegiatan" : "Tambah Kegiatan Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Judul Kegiatan</label>
                <input
                  type="text"
                  value={form.judul}
                  onChange={(e) => setForm({ ...form, judul: e.target.value })}
                  className="input-osim"
                  maxLength={150}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Tanggal Kegiatan</label>
                  <input
                    type="date"
                    value={form.tanggal_kegiatan}
                    onChange={(e) => setForm({ ...form, tanggal_kegiatan: e.target.value })}
                    className="input-osim"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Lokasi</label>
                  <input
                    type="text"
                    value={form.lokasi}
                    onChange={(e) => setForm({ ...form, lokasi: e.target.value })}
                    placeholder="Contoh: Aula Madrasah"
                    className="input-osim"
                    maxLength={150}
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Kategori</label>
                  <select
                    value={form.kategori_kegiatan}
                    onChange={(e) =>
                      setForm({ ...form, kategori_kegiatan: e.target.value as KategoriKegiatan })
                    }
                    className="input-osim"
                  >
                    <option value="publik">Publik (Semua Orang)</option>
                    <option value="osim">Internal OSIM (Khusus Pengurus/Admin)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as StatusKegiatan })}
                    className="input-osim"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="selesai">Selesai</option>
                  </select>
                </div>
              </div>

              <ImageField
                label="Thumbnail Kegiatan"
                value={form.thumbnail}
                onChange={(thumbnail) => setForm({ ...form, thumbnail })}
              />

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Isi / Deskripsi Kegiatan</label>
                <textarea
                  rows={5}
                  value={form.isi}
                  onChange={(e) => setForm({ ...form, isi: e.target.value })}
                  className="input-osim resize-y"
                  required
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
                  {editingId ? "Simpan Perubahan" : "Simpan Kegiatan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Kegiatan?"
        description={`Apakah Anda yakin ingin menghapus "${deleteTarget?.judul}"? Foto galeri terkait tidak akan ikut terhapus (tautan menjadi kosong).`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
