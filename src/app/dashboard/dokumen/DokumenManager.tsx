"use client";

import { useRef, useState } from "react";
import { Download, FileText, Loader2, Lock, Plus, Trash2, X } from "lucide-react";
import type { Role } from "@prisma/client";
import { ConfirmModal } from "@/components/ConfirmModal";
import { Pagination } from "@/components/Pagination";
import { useToast } from "@/components/ToastProvider";
import { formatDateId } from "@/lib/format";

export interface DokumenRow {
  id_dokumen: number;
  id_user: number;
  judul: string;
  kategori: string;
  nama_file: string;
  ukuran_bytes: number;
  publik: boolean;
  created_at: string;
  user: { nama: string };
}

const KATEGORI_LABEL: Record<string, string> = {
  juknis: "Juknis Lomba",
  edaran: "Surat Edaran",
  rundown: "Rundown Acara",
  laporan: "Laporan / LPJ",
  lainnya: "Lainnya",
};

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const PAGE_SIZE = 10;

export function DokumenManager({
  initialItems,
  currentUserId,
  currentRole,
}: {
  initialItems: DokumenRow[];
  currentUserId: number;
  currentRole: Role;
}) {
  const { showToast } = useToast();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [items, setItems] = useState<DokumenRow[]>(initialItems);
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [judul, setJudul] = useState("");
  const [kategori, setKategori] = useState("juknis");
  const [publik, setPublik] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DokumenRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = items.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedFile) {
      showToast("Pilih file PDF terlebih dahulu.", "error");
      return;
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      showToast("Ukuran file PDF maksimal 10 MB.", "error");
      return;
    }
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("judul", judul);
      formData.append("kategori", kategori);
      formData.append("publik", String(publik));
      formData.append("file", selectedFile);

      const res = await fetch("/api/dokumen", { method: "POST", body: formData });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal mengunggah dokumen.", "error");
        return;
      }
      setItems((prev) => [json.data, ...prev]);
      setModalOpen(false);
      setJudul("");
      setKategori("juknis");
      setPublik(true);
      setSelectedFile(null);
      if (fileRef.current) fileRef.current.value = "";
      showToast("Dokumen PDF berhasil diunggah.");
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
      const res = await fetch(`/api/dokumen/${deleteTarget.id_dokumen}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menghapus dokumen.", "error");
        return;
      }
      setItems((prev) => prev.filter((it) => it.id_dokumen !== deleteTarget.id_dokumen));
      setDeleteTarget(null);
      showToast("Dokumen berhasil dihapus.");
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
          <h1 className="font-heading text-2xl font-bold text-slate-900">Dokumen &amp; Juknis</h1>
          <p className="text-sm text-slate-600">
            Kelola surat edaran, juknis lomba, rundown, dan LPJ dalam format PDF (maks. 10 MB).
          </p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          Unggah PDF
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
              Belum ada dokumen PDF yang diunggah.
            </p>
          ) : (
            paginated.map((doc) => {
              const canDelete = currentRole === "admin" || doc.id_user === currentUserId;
              return (
                <div key={doc.id_dokumen} className="space-y-2.5 p-4">
                  <div className="flex items-start gap-2.5">
                    <FileText className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-900">{doc.judul}</p>
                      <p className="text-xs text-slate-500">
                        {formatSize(doc.ukuran_bytes)} • {formatDateId(doc.created_at)}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-medium text-[#065F46]">
                        {KATEGORI_LABEL[doc.kategori] ?? doc.kategori}
                      </span>
                      {doc.publik ? (
                        <span className="rounded-full bg-[#DBEAFE] px-2.5 py-0.5 text-[11px] font-medium text-[#1E40AF]">
                          Publik
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-medium text-[#92400E]">
                          <Lock className="h-3 w-3" />
                          Internal
                        </span>
                      )}
                    </div>
                    <div className="flex gap-1.5">
                      <a
                        href={`/api/dokumen/${doc.id_dokumen}/file`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-emerald-50 hover:text-[#065F46]"
                        title="Unduh / Buka PDF"
                      >
                        <Download className="h-4 w-4" />
                      </a>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(doc)}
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
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Dokumen</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Akses</th>
                <th className="px-4 py-3">Ukuran</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    Belum ada dokumen PDF yang diunggah.
                  </td>
                </tr>
              ) : (
                paginated.map((doc) => {
                  const canDelete = currentRole === "admin" || doc.id_user === currentUserId;
                  return (
                    <tr key={doc.id_dokumen} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <FileText className="h-5 w-5 shrink-0 text-red-600" />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900">{doc.judul}</p>
                            <p className="text-xs text-slate-500">
                              {doc.nama_file} • oleh {doc.user.nama} • {formatDateId(doc.created_at)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-medium text-[#065F46]">
                          {KATEGORI_LABEL[doc.kategori] ?? doc.kategori}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {doc.publik ? (
                          <span className="rounded-full bg-[#DBEAFE] px-2.5 py-0.5 text-xs font-medium text-[#1E40AF]">
                            Publik
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-medium text-[#92400E]">
                            <Lock className="h-3 w-3" />
                            Internal
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600 tabular-nums">
                        {formatSize(doc.ukuran_bytes)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1.5">
                          <a
                            href={`/api/dokumen/${doc.id_dokumen}/file`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-emerald-50 hover:text-[#065F46]"
                            title="Unduh / Buka PDF"
                          >
                            <Download className="h-4 w-4" />
                          </a>
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(doc)}
                              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-red-50 hover:text-red-600"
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
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="relative my-auto w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-semibold text-slate-900">
                Unggah Dokumen PDF
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpload} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Judul Dokumen
                </label>
                <input
                  type="text"
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  placeholder="Contoh: Juknis Class Meeting 2026"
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
                    <option value="juknis">Juknis Lomba</option>
                    <option value="edaran">Surat Edaran</option>
                    <option value="rundown">Rundown Acara</option>
                    <option value="laporan">Laporan / LPJ</option>
                    <option value="lainnya">Lainnya</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Akses</label>
                  <select
                    value={publik ? "true" : "false"}
                    onChange={(e) => setPublik(e.target.value === "true")}
                    className="input-osim"
                  >
                    <option value="true">Publik (Bisa diunduh siswa)</option>
                    <option value="false">Internal OSIM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  File PDF (Maks. 10 MB)
                </label>
                <input
                  ref={fileRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                  className="input-osim py-2"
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
                  Unggah Dokumen
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Dokumen?"
        description={`Dokumen "${deleteTarget?.judul}" akan dihapus permanen dari Neon S3 storage.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
