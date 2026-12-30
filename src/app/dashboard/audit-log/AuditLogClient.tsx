"use client";

import { useMemo, useState } from "react";
import { Download, ScrollText, Search } from "lucide-react";
import { Pagination } from "@/components/Pagination";
import { downloadCsv } from "@/lib/csv";
import { formatDateTimeId } from "@/lib/format";

export interface AuditLogRow {
  id_log: number;
  nama_user: string;
  role_user: string;
  aksi: string;
  modul: string;
  deskripsi: string;
  created_at: string;
}

const AKSI_BADGE: Record<string, string> = {
  tambah: "bg-[#D1FAE5] text-[#065F46]",
  unggah: "bg-[#DBEAFE] text-[#1E40AF]",
  ubah: "bg-[#FEF3C7] text-[#92400E]",
  tanggapi: "bg-[#ECFDF5] text-[#047857]",
  hapus: "bg-red-100 text-red-700",
  login_sukses: "bg-[#D1FAE5] text-[#065F46]",
  login_gagal: "bg-red-100 text-red-700",
  logout: "bg-slate-100 text-slate-700",
  ganti_password: "bg-[#FEF3C7] text-[#92400E]",
};

const AKSI_LABEL: Record<string, string> = {
  tambah: "Tambah",
  unggah: "Unggah",
  ubah: "Ubah",
  tanggapi: "Tanggapi",
  hapus: "Hapus",
  login_sukses: "Login Sukses",
  login_gagal: "Login Gagal",
  logout: "Logout",
  ganti_password: "Ganti Password",
};

const MODUL_LABEL: Record<string, string> = {
  auth: "Autentikasi",
  kegiatan: "Kegiatan",
  galeri: "Galeri",
  dokumen: "Dokumen PDF",
  kas: "Buku Kas",
  aspirasi: "Aspirasi",
  user: "User",
  jabatan: "Jabatan",
  foto_profil: "Foto Profil",
  portofolio: "Portofolio",
};

const PAGE_SIZE = 10;

export function AuditLogClient({ initialItems }: { initialItems: AuditLogRow[] }) {
  const [query, setQuery] = useState("");
  const [filterModul, setFilterModul] = useState("all");
  const [filterAksi, setFilterAksi] = useState("all");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialItems.filter((it) => {
      if (filterModul !== "all" && it.modul !== filterModul) return false;
      if (filterAksi !== "all" && it.aksi !== filterAksi) return false;
      if (
        q &&
        !it.nama_user.toLowerCase().includes(q) &&
        !it.deskripsi.toLowerCase().includes(q) &&
        !it.modul.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [initialItems, query, filterModul, filterAksi]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">Log Aktivitas Pengurus</h1>
          <p className="text-sm text-slate-600">
            Catatan otomatis siapa yang menambah, mengubah, menanggapi, atau menghapus data
            dashboard (khusus Admin, menampilkan hingga 200 aktivitas terbaru).
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            downloadCsv(
              "audit-log-osim",
              ["Waktu", "Pengguna", "Role", "Aksi", "Modul", "Deskripsi"],
              filtered.map((it) => [
                formatDateTimeId(it.created_at),
                it.nama_user,
                it.role_user,
                it.aksi,
                MODUL_LABEL[it.modul] ?? it.modul,
                it.deskripsi,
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
            placeholder="Cari nama pengurus atau deskripsi aktivitas..."
            className="input-osim pl-9"
          />
        </div>
        <select
          value={filterModul}
          onChange={(e) => {
            setFilterModul(e.target.value);
            setPage(1);
          }}
          className="input-osim sm:w-44"
          aria-label="Filter modul"
        >
          <option value="all">Semua Modul</option>
          {Object.entries(MODUL_LABEL).map(([val, label]) => (
            <option key={val} value={val}>
              {label}
            </option>
          ))}
        </select>
        <select
          value={filterAksi}
          onChange={(e) => {
            setFilterAksi(e.target.value);
            setPage(1);
          }}
          className="input-osim sm:w-40"
          aria-label="Filter aksi"
        >
          <option value="all">Semua Aksi</option>
          {Object.entries(AKSI_LABEL).map(([val, label]) => (
            <option key={val} value={val}>
              {label}
            </option>
          ))}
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
            <div className="px-4 py-10 text-center text-sm text-slate-500">
              <ScrollText className="mx-auto mb-2 h-6 w-6 text-slate-300" />
              Belum ada catatan aktivitas yang sesuai filter.
            </div>
          ) : (
            paginated.map((it) => (
              <div key={it.id_log} className="space-y-1.5 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        AKSI_BADGE[it.aksi] ?? "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {AKSI_LABEL[it.aksi] ?? it.aksi}
                    </span>
                    <span className="text-xs font-medium text-slate-600">
                      {MODUL_LABEL[it.modul] ?? it.modul}
                    </span>
                  </div>
                  <span className="text-[11px] tabular-nums text-slate-500">
                    {formatDateTimeId(it.created_at)}
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-900">
                  {it.nama_user}{" "}
                  <span className="text-xs font-normal capitalize text-slate-500">
                    ({it.role_user})
                  </span>
                </p>
                <p className="text-xs leading-relaxed text-slate-600">{it.deskripsi}</p>
              </div>
            ))
          )}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Waktu</th>
                <th className="px-4 py-3">Pengguna</th>
                <th className="px-4 py-3">Aksi</th>
                <th className="px-4 py-3">Modul</th>
                <th className="px-4 py-3">Deskripsi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    <ScrollText className="mx-auto mb-2 h-6 w-6 text-slate-300" />
                    Belum ada catatan aktivitas yang sesuai filter.
                  </td>
                </tr>
              ) : (
                paginated.map((it) => (
                  <tr key={it.id_log} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3 text-xs tabular-nums text-slate-500">
                      {formatDateTimeId(it.created_at)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <p className="font-medium text-slate-900">{it.nama_user}</p>
                      <p className="text-xs capitalize text-slate-500">{it.role_user}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          AKSI_BADGE[it.aksi] ?? "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {AKSI_LABEL[it.aksi] ?? it.aksi}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-slate-700">
                      {MODUL_LABEL[it.modul] ?? it.modul}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{it.deskripsi}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
