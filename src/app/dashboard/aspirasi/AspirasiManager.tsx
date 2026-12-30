"use client";

import { useMemo, useState } from "react";
import { Download, Loader2, MessageSquareReply, Search, Trash2, X } from "lucide-react";
import type { Role, StatusAspirasi } from "@prisma/client";
import { StatusAspirasiBadge } from "@/components/StatusBadges";
import { ConfirmModal } from "@/components/ConfirmModal";
import { Pagination } from "@/components/Pagination";
import { useToast } from "@/components/ToastProvider";
import { downloadCsv } from "@/lib/csv";
import { formatDateTimeId } from "@/lib/format";

export interface AspirasiAdminRow {
  id_aspirasi: number;
  kode_lacak?: string | null;
  nama_pengirim?: string | null;
  kelas_pengirim?: string | null;
  judul: string;
  pesan: string;
  status: StatusAspirasi;
  tanggapan: string | null;
  tanggal_tanggapan: string | null;
  created_at: string;
  pengirim: { id_user: number; nama: string; kelas: string | null; username: string } | null;
  penanggap: { id_user: number; nama: string; role: Role } | null;
}

function getPengirimNama(item: AspirasiAdminRow): string {
  return item.pengirim?.nama ?? item.nama_pengirim ?? "Anonim";
}

function getPengirimKelas(item: AspirasiAdminRow): string | null {
  return item.pengirim?.kelas ?? item.kelas_pengirim ?? null;
}

const PAGE_SIZE = 10;

export function AspirasiManager({
  initialItems,
  currentRole,
}: {
  initialItems: AspirasiAdminRow[];
  currentRole: Role;
}) {
  const { showToast } = useToast();
  const [items, setItems] = useState<AspirasiAdminRow[]>(initialItems);
  const [query, setQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [activeItem, setActiveItem] = useState<AspirasiAdminRow | null>(null);
  const [status, setStatus] = useState<StatusAspirasi>("diproses");
  const [tanggapan, setTanggapan] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<AspirasiAdminRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filterStatus !== "all" && item.status !== filterStatus) return false;
      if (
        q &&
        !item.judul.toLowerCase().includes(q) &&
        !getPengirimNama(item).toLowerCase().includes(q) &&
        !(item.kode_lacak ?? "").toLowerCase().includes(q) &&
        !item.pesan.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [items, query, filterStatus]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function openRespond(item: AspirasiAdminRow) {
    setActiveItem(item);
    setStatus(item.status === "menunggu" ? "diproses" : item.status);
    setTanggapan(item.tanggapan ?? "");
  }

  async function handleRespond(e: React.FormEvent) {
    e.preventDefault();
    if (!activeItem) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/aspirasi/${activeItem.id_aspirasi}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, tanggapan }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menyimpan tanggapan.", "error");
        return;
      }
      setItems((prev) =>
        prev.map((it) => (it.id_aspirasi === activeItem.id_aspirasi ? json.data : it))
      );
      setActiveItem(null);
      showToast("Tanggapan aspirasi berhasil disimpan.");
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
      const res = await fetch(`/api/aspirasi/${deleteTarget.id_aspirasi}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menghapus aspirasi.", "error");
        return;
      }
      setItems((prev) => prev.filter((it) => it.id_aspirasi !== deleteTarget.id_aspirasi));
      setDeleteTarget(null);
      showToast("Aspirasi berhasil dihapus.");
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
          <h1 className="font-heading text-2xl font-bold text-slate-900">Aspirasi Masuk</h1>
          <p className="text-sm text-slate-600">
            Tinjau, ubah status, dan berikan tanggapan resmi atas aspirasi yang dikirim siswa.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            downloadCsv(
              "aspirasi-osim",
              ["Kode Lacak", "Judul", "Pesan", "Pengirim", "Kelas", "Status", "Tanggapan", "Penanggap", "Tanggal Masuk"],
              filtered.map((it) => [
                it.kode_lacak ?? "",
                it.judul,
                it.pesan,
                getPengirimNama(it),
                getPengirimKelas(it) ?? "",
                it.status,
                it.tanggapan ?? "",
                it.penanggap?.nama ?? "",
                formatDateTimeId(it.created_at),
              ])
            )
          }
          className="btn-secondary"
        >
          <Download className="h-4 w-4" />
          Export CSV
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
            placeholder="Cari judul, isi pesan, atau nama siswa..."
            className="input-osim pl-9"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => {
            setFilterStatus(e.target.value);
            setPage(1);
          }}
          className="input-osim sm:w-44"
        >
          <option value="all">Semua Status</option>
          <option value="menunggu">Menunggu</option>
          <option value="diproses">Diproses</option>
          <option value="selesai">Selesai</option>
          <option value="ditolak">Ditolak</option>
        </select>
      </div>

      <div className="card-osim overflow-hidden">
        <Pagination
          page={currentPage}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />

        {/* Tampilan kartu untuk layar HP */}
        <div className="divide-y divide-slate-100 md:hidden">
          {paginated.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-slate-500">
              Tidak ada aspirasi masuk.
            </p>
          ) : (
            paginated.map((item) => (
              <div key={item.id_aspirasi} className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    {item.kode_lacak && (
                      <span className="mb-1 inline-block rounded bg-[#ECFDF5] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#065F46]">
                        {item.kode_lacak}
                      </span>
                    )}
                    <p className="font-semibold text-slate-900">{item.judul}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{item.pesan}</p>
                  </div>
                  <StatusAspirasiBadge status={item.status} />
                </div>
                <p className="text-xs text-slate-500">
                  {getPengirimNama(item)} ({getPengirimKelas(item) || "-"}) •{" "}
                  {formatDateTimeId(item.created_at)}
                </p>
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => openRespond(item)}
                    className="btn-outline-brand px-3 py-1.5 text-xs"
                  >
                    <MessageSquareReply className="h-3.5 w-3.5" />
                    Tanggapi
                  </button>
                  {currentRole === "admin" && (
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
            ))
          )}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Aspirasi</th>
                <th className="px-4 py-3">Pengirim</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Ditanggapi Oleh</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    Tidak ada aspirasi masuk.
                  </td>
                </tr>
              ) : (
                paginated.map((item) => (
                  <tr key={item.id_aspirasi} className="hover:bg-slate-50/70">
                    <td className="max-w-xs px-4 py-3">
                      {item.kode_lacak && (
                        <span className="mb-0.5 inline-block rounded bg-[#ECFDF5] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#065F46]">
                          {item.kode_lacak}
                        </span>
                      )}
                      <p className="line-clamp-1 font-medium text-slate-900">{item.judul}</p>
                      <p className="line-clamp-1 text-xs text-slate-500">{item.pesan}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <p className="font-medium text-slate-800">{getPengirimNama(item)}</p>
                      <p className="text-xs text-slate-500">
                        {getPengirimKelas(item) || "-"} • {formatDateTimeId(item.created_at)}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusAspirasiBadge status={item.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                      {item.penanggap ? (
                        <div>
                          <p className="font-medium text-slate-800">{item.penanggap.nama}</p>
                          <p>{formatDateTimeId(item.tanggal_tanggapan)}</p>
                        </div>
                      ) : (
                        <span className="text-slate-400">Belum ditanggapi</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openRespond(item)}
                          className="btn-outline-brand px-3 py-1.5 text-xs"
                        >
                          <MessageSquareReply className="h-3.5 w-3.5" />
                          Tanggapi
                        </button>
                        {currentRole === "admin" && (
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
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tanggapi Aspirasi */}
      {activeItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="relative my-auto w-full max-w-xl rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-semibold text-slate-900">
                Tanggapi Aspirasi
              </h2>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900">{activeItem.judul}</p>
                <StatusAspirasiBadge status={activeItem.status} />
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Oleh {getPengirimNama(activeItem)}{" "}
                {getPengirimKelas(activeItem) ? `(${getPengirimKelas(activeItem)})` : ""} •{" "}
                {formatDateTimeId(activeItem.created_at)}
              </p>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {activeItem.pesan}
              </p>
            </div>

            <form onSubmit={handleRespond} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Ubah Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as StatusAspirasi)}
                  className="input-osim"
                >
                  <option value="diproses">Diproses</option>
                  <option value="selesai">Selesai</option>
                  <option value="ditolak">Ditolak</option>
                  <option value="menunggu">Menunggu</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Isi Tanggapan Resmi
                </label>
                <textarea
                  rows={4}
                  value={tanggapan}
                  onChange={(e) => setTanggapan(e.target.value)}
                  placeholder="Tuliskan penjelasan atau tindak lanjut yang dilakukan OSIM..."
                  className="input-osim resize-y"
                  required
                />
                <p className="mt-1 text-xs text-slate-500">
                  Nama Anda dan waktu tanggapan akan tercatat otomatis oleh sistem.
                </p>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveItem(null)}
                  className="btn-secondary"
                  disabled={saving}
                >
                  Batal
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Kirim Tanggapan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Aspirasi?"
        description={`Apakah Anda yakin ingin menghapus aspirasi "${deleteTarget?.judul}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
