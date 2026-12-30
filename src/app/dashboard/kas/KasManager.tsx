"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Download,
  Loader2,
  Plus,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import type { JenisKas } from "@prisma/client";
import { ConfirmModal } from "@/components/ConfirmModal";
import { Pagination } from "@/components/Pagination";
import { useToast } from "@/components/ToastProvider";
import { downloadCsv } from "@/lib/csv";
import { formatDateId, toDateInputValue } from "@/lib/format";

export interface KasRow {
  id_kas: number;
  jenis: JenisKas;
  tanggal: string;
  keterangan: string;
  kategori: string;
  nominal: number;
  user: { nama: string };
}

function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

const PAGE_SIZE = 10;

export function KasManager({ initialItems }: { initialItems: KasRow[] }) {
  const { showToast } = useToast();
  const [items, setItems] = useState<KasRow[]>(initialItems);
  const [filterJenis, setFilterJenis] = useState<"all" | JenisKas>("all");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [jenis, setJenis] = useState<JenisKas>("masuk");
  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [keterangan, setKeterangan] = useState("");
  const [kategori, setKategori] = useState("Iuran / Kas");
  const [nominal, setNominal] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<KasRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const totals = useMemo(() => {
    let masuk = 0;
    let keluar = 0;
    for (const it of items) {
      if (it.jenis === "masuk") masuk += it.nominal;
      else keluar += it.nominal;
    }
    return { masuk, keluar, saldo: masuk - keluar };
  }, [items]);

  const filtered = useMemo(() => {
    if (filterJenis === "all") return items;
    return items.filter((it) => it.jenis === filterJenis);
  }, [items, filterJenis]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/kas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jenis,
          tanggal,
          keterangan,
          kategori,
          nominal: Number(nominal),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menyimpan transaksi.", "error");
        return;
      }
      setItems((prev) => [json.data, ...prev]);
      setModalOpen(false);
      setKeterangan("");
      setNominal("");
      showToast("Transaksi kas berhasil dicatat.");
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
      const res = await fetch(`/api/kas/${deleteTarget.id_kas}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menghapus transaksi.", "error");
        return;
      }
      setItems((prev) => prev.filter((it) => it.id_kas !== deleteTarget.id_kas));
      setDeleteTarget(null);
      showToast("Transaksi kas dihapus.");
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
          <h1 className="font-heading text-2xl font-bold text-slate-900">Buku Kas OSIM</h1>
          <p className="text-sm text-slate-600">
            Catatan pemasukan, pengeluaran, dan saldo kas internal untuk bendahara &amp; pembina.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                "buku-kas-osim",
                ["Tanggal", "Jenis", "Kategori", "Keterangan", "Nominal (IDR)", "Dicatat Oleh"],
                filtered.map((it) => [
                  toDateInputValue(it.tanggal),
                  it.jenis === "masuk" ? "Pemasukan" : "Pengeluaran",
                  it.kategori,
                  it.keterangan,
                  it.nominal,
                  it.user.nama,
                ])
              )
            }
            className="btn-secondary"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            Catat Transaksi
          </button>
        </div>
      </div>

      {/* Ringkasan Saldo */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card-osim flex items-center gap-4 p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#065F46]">
            <ArrowDownLeft className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#64748B]">Total Pemasukan</p>
            <p className="font-heading text-xl font-bold tabular-nums text-[#065F46]">
              {formatRupiah(totals.masuk)}
            </p>
          </div>
        </div>
        <div className="card-osim flex items-center gap-4 p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <ArrowUpRight className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#64748B]">Total Pengeluaran</p>
            <p className="font-heading text-xl font-bold tabular-nums text-red-600">
              {formatRupiah(totals.keluar)}
            </p>
          </div>
        </div>
        <div className="card-osim flex items-center gap-4 p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#92400E]">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#64748B]">Saldo Akhir</p>
            <p className="font-heading text-xl font-bold tabular-nums text-[#0F172A]">
              {formatRupiah(totals.saldo)}
            </p>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="card-osim flex flex-wrap items-center gap-2 p-4">
        {(
          [
            ["all", "Semua"],
            ["masuk", "Pemasukan"],
            ["keluar", "Pengeluaran"],
          ] as const
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => {
              setFilterJenis(val);
              setPage(1);
            }}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
              filterJenis === val
                ? "border-[#065F46] bg-[#065F46] text-white"
                : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#065F46]/40"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tabel */}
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
              Belum ada transaksi kas.
            </p>
          ) : (
            paginated.map((it) => (
              <div key={it.id_kas} className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{it.keterangan}</p>
                    <p className="text-xs text-slate-500">
                      {it.kategori} • {formatDateId(it.tanggal)}
                    </p>
                  </div>
                  <p
                    className={`shrink-0 text-sm font-bold tabular-nums ${
                      it.jenis === "masuk" ? "text-[#065F46]" : "text-red-600"
                    }`}
                  >
                    {it.jenis === "masuk" ? "+" : "-"}
                    {formatRupiah(it.nominal)}
                  </p>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">dicatat oleh {it.user.nama}</span>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(it)}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-red-50 hover:text-red-600"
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
          <table className="w-full min-w-[660px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Keterangan</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Jenis</th>
                <th className="px-4 py-3 text-right">Nominal</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    Belum ada transaksi kas.
                  </td>
                </tr>
              ) : (
                paginated.map((it) => (
                  <tr key={it.id_kas} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600 tabular-nums">
                      {formatDateId(it.tanggal)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{it.keterangan}</p>
                      <p className="text-xs text-slate-500">dicatat oleh {it.user.nama}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{it.kategori}</td>
                    <td className="px-4 py-3">
                      {it.jenis === "masuk" ? (
                        <span className="rounded-full bg-[#D1FAE5] px-2.5 py-0.5 text-xs font-semibold text-[#065F46]">
                          Masuk
                        </span>
                      ) : (
                        <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                          Keluar
                        </span>
                      )}
                    </td>
                    <td
                      className={`whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums ${
                        it.jenis === "masuk" ? "text-[#065F46]" : "text-red-600"
                      }`}
                    >
                      {it.jenis === "masuk" ? "+" : "-"}
                      {formatRupiah(it.nominal)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(it)}
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-red-50 hover:text-red-600"
                        title="Hapus"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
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
                Catat Transaksi Kas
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
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Jenis</label>
                  <select
                    value={jenis}
                    onChange={(e) => setJenis(e.target.value as JenisKas)}
                    className="input-osim"
                  >
                    <option value="masuk">Pemasukan</option>
                    <option value="keluar">Pengeluaran</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Tanggal</label>
                  <input
                    type="date"
                    value={tanggal}
                    onChange={(e) => setTanggal(e.target.value)}
                    className="input-osim"
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Kategori</label>
                  <input
                    type="text"
                    list="kategori-kas-options"
                    value={kategori}
                    onChange={(e) => setKategori(e.target.value)}
                    className="input-osim"
                    maxLength={80}
                    required
                  />
                  <datalist id="kategori-kas-options">
                    <option value="Iuran / Kas" />
                    <option value="Dana Kegiatan" />
                    <option value="Donasi / Sponsor" />
                    <option value="Perlengkapan" />
                    <option value="Konsumsi" />
                    <option value="Operasional" />
                  </datalist>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Nominal (Rp)
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={nominal}
                    onChange={(e) => setNominal(e.target.value)}
                    placeholder="Contoh: 50000"
                    className="input-osim tabular-nums"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Keterangan</label>
                <input
                  type="text"
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  placeholder="Contoh: Pembelian spanduk Class Meeting"
                  className="input-osim"
                  maxLength={200}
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
                  Simpan Transaksi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Transaksi?"
        description={`Transaksi "${deleteTarget?.keterangan}" (${deleteTarget ? formatRupiah(deleteTarget.nominal) : ""}) akan dihapus.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
