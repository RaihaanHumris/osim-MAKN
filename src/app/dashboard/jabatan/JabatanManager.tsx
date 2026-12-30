"use client";

import { useState } from "react";
import { Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { ConfirmModal } from "@/components/ConfirmModal";
import { Pagination } from "@/components/Pagination";
import { useToast } from "@/components/ToastProvider";

export interface JabatanRow {
  id_jabatan: number;
  nama_jabatan: string;
  bidang: string;
  deskripsi: string | null;
  _count: { users: number };
}

const PAGE_SIZE = 10;

export function JabatanManager({ initialItems }: { initialItems: JabatanRow[] }) {
  const { showToast } = useToast();
  const [items, setItems] = useState<JabatanRow[]>(initialItems);
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [namaJabatan, setNamaJabatan] = useState("");
  const [bidang, setBidang] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<JabatanRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = items.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function openCreate() {
    setEditingId(null);
    setNamaJabatan("");
    setBidang("");
    setDeskripsi("");
    setModalOpen(true);
  }

  function openEdit(item: JabatanRow) {
    setEditingId(item.id_jabatan);
    setNamaJabatan(item.nama_jabatan);
    setBidang(item.bidang);
    setDeskripsi(item.deskripsi ?? "");
    setModalOpen(true);
  }

  async function refresh() {
    const res = await fetch("/api/jabatan");
    if (res.ok) {
      const json = await res.json();
      setItems(json.data ?? []);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/jabatan/${editingId}` : "/api/jabatan";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama_jabatan: namaJabatan,
          bidang,
          deskripsi: deskripsi || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menyimpan jabatan.", "error");
        return;
      }
      await refresh();
      setModalOpen(false);
      showToast(editingId ? "Jabatan berhasil diperbarui." : "Jabatan baru berhasil ditambahkan.");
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
      const res = await fetch(`/api/jabatan/${deleteTarget.id_jabatan}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menghapus jabatan.", "error");
        return;
      }
      setItems((prev) => prev.filter((it) => it.id_jabatan !== deleteTarget.id_jabatan));
      setDeleteTarget(null);
      showToast("Jabatan berhasil dihapus.");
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
          <h1 className="font-heading text-2xl font-bold text-slate-900">Kelola Jabatan</h1>
          <p className="text-sm text-slate-600">
            Master data jabatan dan bidang kepengurusan OSIM (khusus Admin).
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Tambah Jabatan
        </button>
      </div>

      <div className="card-osim overflow-hidden">
        <Pagination
          page={currentPage}
          totalItems={items.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />

        {/* Tampilan kartu untuk layar HP */}
        <div className="divide-y divide-slate-100 md:hidden">
          {paginated.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-slate-500">
              Belum ada data jabatan.
            </p>
          ) : (
            paginated.map((item) => (
              <div key={item.id_jabatan} className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900">{item.nama_jabatan}</p>
                    <span className="mt-1 inline-block rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-[#047857]">
                      {item.bidang}
                    </span>
                  </div>
                  <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-500">
                    {item._count.users} pengurus
                  </span>
                </div>
                {item.deskripsi && (
                  <p className="line-clamp-2 text-xs text-slate-600">{item.deskripsi}</p>
                )}
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-emerald-50 hover:text-[#059669]"
                    title="Edit"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-red-50 hover:text-red-600"
                    title="Hapus"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Nama Jabatan</th>
                <th className="px-4 py-3">Bidang</th>
                <th className="px-4 py-3">Deskripsi Tugas</th>
                <th className="px-4 py-3">Pengurus</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    Belum ada data jabatan.
                  </td>
                </tr>
              ) : (
                paginated.map((item) => (
                  <tr key={item.id_jabatan} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-medium text-slate-900">{item.nama_jabatan}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-[#047857]">
                        {item.bidang}
                      </span>
                    </td>
                    <td className="max-w-sm px-4 py-3 text-slate-600">
                      <p className="line-clamp-2 text-xs">{item.deskripsi || "-"}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{item._count.users}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-emerald-50 hover:text-[#059669]"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-red-50 hover:text-red-600"
                          title="Hapus"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="relative my-auto w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-semibold text-slate-900">
                {editingId ? "Edit Jabatan" : "Tambah Jabatan Baru"}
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
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Nama Jabatan
                </label>
                <input
                  type="text"
                  value={namaJabatan}
                  onChange={(e) => setNamaJabatan(e.target.value)}
                  placeholder="Contoh: Ketua OSIM"
                  className="input-osim"
                  maxLength={100}
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Bidang</label>
                <input
                  type="text"
                  list="bidang-osim-options"
                  value={bidang}
                  onChange={(e) => setBidang(e.target.value)}
                  placeholder="Contoh: BPH, Sekbid Pendidikan, Sekbid Humas"
                  className="input-osim"
                  maxLength={100}
                  required
                />
                <datalist id="bidang-osim-options">
                  <option value="BPH" />
                  <option value="Sekbid Pendidikan" />
                  <option value="Sekbid Keamanan" />
                  <option value="Sekbid Keagamaan" />
                  <option value="Sekbid Humas" />
                  <option value="Sekbid Olahraga" />
                </datalist>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Deskripsi Tugas
                </label>
                <textarea
                  rows={3}
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Uraian singkat tanggung jawab jabatan..."
                  className="input-osim resize-y"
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
                  {editingId ? "Simpan Perubahan" : "Simpan Jabatan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Jabatan?"
        description={`Menghapus jabatan "${deleteTarget?.nama_jabatan}" akan melepas jabatan dari pengurus yang sedang memegangnya (akun pengguna tidak terhapus).`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
