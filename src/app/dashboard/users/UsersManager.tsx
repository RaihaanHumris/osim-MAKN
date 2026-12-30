"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Download, Loader2, Pencil, Plus, Printer, Search, Trash2, X } from "lucide-react";
import type { Role } from "@prisma/client";
import { ConfirmModal } from "@/components/ConfirmModal";
import { Pagination } from "@/components/Pagination";
import { ProfilePhotoUploader } from "@/components/ProfilePhotoUploader";
import { useToast } from "@/components/ToastProvider";
import { downloadCsv } from "@/lib/csv";
import { getInitials, KELAS_GROUPS, KELAS_OPTIONS, ROLE_LABEL } from "@/lib/format";

export interface UserRow {
  id_user: number;
  id_jabatan: number | null;
  nama: string;
  username: string;
  kelas: string | null;
  periode: string;
  foto_profil: string | null;
  role: Role;
  jabatan: { id_jabatan: number; nama_jabatan: string; bidang: string } | null;
}

const DEFAULT_PERIODE = "2026/2027";
const PERIODE_SUGGESTIONS = ["2027/2028", "2026/2027", "2025/2026", "2024/2025", "2023/2024"];

const BIDANG_ORDER = [
  "bph",
  "sekbid pendidikan",
  "sekbid keamanan",
  "sekbid keagamaan",
  "sekbid humas",
  "sekbid olahraga",
];

function getBidangRank(bidang: string): number {
  const idx = BIDANG_ORDER.indexOf(bidang.trim().toLowerCase());
  return idx === -1 ? BIDANG_ORDER.length : idx;
}

function getJabatanRank(nama: string): number {
  const lower = nama.trim().toLowerCase();
  if (lower.startsWith("ketua")) return 0;
  if (lower.startsWith("wakil")) return 1;
  if (lower.startsWith("sekretaris")) return 2;
  if (lower.startsWith("bendahara")) return 3;
  if (lower.startsWith("koordinator")) return 4;
  if (lower.startsWith("anggota")) return 5;
  return 6;
}

interface JabatanOption {
  id_jabatan: number;
  nama_jabatan: string;
  bidang: string;
}

const PAGE_SIZE = 10;

export function UsersManager({
  initialItems,
  jabatanOptions,
  currentUserId,
}: {
  initialItems: UserRow[];
  jabatanOptions: JabatanOption[];
  currentUserId: number;
}) {
  const { showToast } = useToast();
  const [items, setItems] = useState<UserRow[]>(initialItems);
  const [jabatanList, setJabatanList] = useState<JabatanOption[]>(jabatanOptions);
  const [query, setQuery] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [filterPeriode, setFilterPeriode] = useState("all");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [nama, setNama] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [kelas, setKelas] = useState("");
  const [periode, setPeriode] = useState(DEFAULT_PERIODE);
  const [role, setRole] = useState<Role>("pengurus");
  const [idJabatan, setIdJabatan] = useState("");
  const [editingFotoUrl, setEditingFotoUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<UserRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const groupedJabatan = useMemo(() => {
    const map = new Map<string, JabatanOption[]>();
    for (const jab of jabatanList) {
      const list = map.get(jab.bidang) ?? [];
      list.push(jab);
      map.set(jab.bidang, list);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => {
        const rankDiff = getBidangRank(a) - getBidangRank(b);
        if (rankDiff !== 0) return rankDiff;
        return a.localeCompare(b, "id");
      })
      .map(([bidang, list]) => [
        bidang,
        [...list].sort((a, b) => {
          const rankDiff = getJabatanRank(a.nama_jabatan) - getJabatanRank(b.nama_jabatan);
          if (rankDiff !== 0) return rankDiff;
          return a.nama_jabatan.localeCompare(b.nama_jabatan, "id");
        }),
      ] as const);
  }, [jabatanList]);

  const periodeOptions = useMemo(() => {
    const unique = new Set(items.map((it) => it.periode));
    return Array.from(unique).sort((a, b) => b.localeCompare(a));
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filterRole !== "all" && item.role !== filterRole) return false;
      if (filterPeriode !== "all" && item.periode !== filterPeriode) return false;
      if (
        q &&
        !item.nama.toLowerCase().includes(q) &&
        !item.username.toLowerCase().includes(q) &&
        !(item.kelas ?? "").toLowerCase().includes(q) &&
        !item.periode.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [items, query, filterRole, filterPeriode]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  async function refreshJabatanOptions() {
    try {
      const res = await fetch("/api/jabatan", { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      if (Array.isArray(json.data)) {
        setJabatanList(json.data);
      }
    } catch {
      // gunakan data jabatan awal jika refresh gagal
    }
  }

  function openCreate() {
    setEditingId(null);
    setNama("");
    setUsername("");
    setPassword("");
    setKelas("");
    setPeriode(DEFAULT_PERIODE);
    setRole("pengurus");
    setIdJabatan("");
    setEditingFotoUrl(null);
    setModalOpen(true);
    void refreshJabatanOptions();
  }

  function openEdit(item: UserRow) {
    setEditingId(item.id_user);
    setNama(item.nama);
    setUsername(item.username);
    setPassword("");
    setKelas(item.kelas ?? "");
    setPeriode(item.periode || DEFAULT_PERIODE);
    setRole(item.role === "siswa" ? "pengurus" : item.role);
    setIdJabatan(item.id_jabatan ? String(item.id_jabatan) : "");
    setEditingFotoUrl(item.foto_profil);
    setModalOpen(true);
    void refreshJabatanOptions();
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        nama,
        username,
        password: password || undefined,
        kelas: kelas || null,
        periode,
        role,
        id_jabatan: role === "siswa" || !idJabatan ? null : Number(idJabatan),
      };
      const url = editingId ? `/api/users/${editingId}` : "/api/users";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menyimpan pengguna.", "error");
        return;
      }
      if (editingId) {
        setItems((prev) => prev.map((it) => (it.id_user === editingId ? json.data : it)));
        showToast("Data pengguna berhasil diperbarui.");
      } else {
        setItems((prev) => [json.data, ...prev]);
        showToast("Pengguna baru berhasil ditambahkan.");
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
      const res = await fetch(`/api/users/${deleteTarget.id_user}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menghapus pengguna.", "error");
        return;
      }
      setItems((prev) => prev.filter((it) => it.id_user !== deleteTarget.id_user));
      setDeleteTarget(null);
      showToast("Pengguna berhasil dihapus.");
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
          <h1 className="font-heading text-2xl font-bold text-slate-900">Kelola Users</h1>
          <p className="text-sm text-slate-600">
            Atur akun admin, pengurus OSIM, serta penetapan jabatan (khusus Admin).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/struktur-osim/cetak-massal${
              filterPeriode !== "all" ? `?periode=${encodeURIComponent(filterPeriode)}` : ""
            }`}
            className="btn-secondary"
          >
            <Printer className="h-4 w-4" />
            Cetak Massal
          </Link>
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                `pengurus-osim-${filterPeriode === "all" ? "semua" : filterPeriode.replace("/", "-")}`,
                ["Nama", "Username", "Kelas", "Periode", "Role", "Jabatan", "Bidang"],
                filtered.map((it) => [
                  it.nama,
                  it.username,
                  it.kelas ?? "",
                  it.periode,
                  ROLE_LABEL[it.role],
                  it.jabatan?.nama_jabatan ?? "",
                  it.jabatan?.bidang ?? "",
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
            Tambah User
          </button>
        </div>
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
            placeholder="Cari nama, username, atau kelas..."
            className="input-osim pl-9"
          />
        </div>
        <select
          value={filterRole}
          onChange={(e) => {
            setFilterRole(e.target.value);
            setPage(1);
          }}
          className="input-osim sm:w-44"
        >
          <option value="all">Semua Role</option>
          <option value="admin">Admin</option>
          <option value="pengurus">Pengurus</option>
        </select>
        <select
          value={filterPeriode}
          onChange={(e) => {
            setFilterPeriode(e.target.value);
            setPage(1);
          }}
          className="input-osim sm:w-44"
          aria-label="Filter periode"
        >
          <option value="all">Semua Periode</option>
          {periodeOptions.map((p) => (
            <option key={p} value={p}>
              Periode {p}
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
            <p className="px-4 py-10 text-center text-sm text-slate-500">
              Tidak ada data pengguna.
            </p>
          ) : (
            paginated.map((item) => (
              <div key={item.id_user} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-[#ECFDF5] text-xs font-semibold text-[#065F46]">
                      {item.foto_profil ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.foto_profil}
                          alt={item.nama}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        getInitials(item.nama)
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">{item.nama}</p>
                      <p className="text-xs text-slate-500">
                        @{item.username} • {item.kelas || "-"}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                      item.role === "admin"
                        ? "border-violet-200 bg-violet-50 text-violet-700"
                        : item.role === "pengurus"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-slate-200 bg-slate-50 text-slate-700"
                    }`}
                  >
                    {ROLE_LABEL[item.role]}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 font-semibold tabular-nums text-[#475569]">
                      {item.periode}
                    </span>
                    {item.jabatan && (
                      <span className="text-slate-600">
                        {item.jabatan.nama_jabatan} ({item.jabatan.bidang})
                      </span>
                    )}
                  </div>
                  <div className="flex gap-1.5">
                    {item.jabatan && (
                      <Link
                        href={`/struktur-osim/${item.id_user}/kartu`}
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-amber-50 hover:text-[#92400E]"
                        title="Cetak Kartu Anggota"
                      >
                        <Printer className="h-4 w-4" />
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-emerald-50 hover:text-[#059669]"
                      title="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    {item.id_user !== currentUserId && (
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
            ))
          )}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Nama &amp; Username</th>
                <th className="px-4 py-3">Kelas</th>
                <th className="px-4 py-3">Periode</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Jabatan</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    Tidak ada data pengguna.
                  </td>
                </tr>
              ) : (
                paginated.map((item) => (
                  <tr key={item.id_user} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-[#ECFDF5] text-xs font-semibold text-[#065F46]">
                          {item.foto_profil ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.foto_profil}
                              alt={item.nama}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            getInitials(item.nama)
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-900">{item.nama}</p>
                          <p className="text-xs text-slate-500">@{item.username}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{item.kelas || "-"}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#475569]">
                        {item.periode}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          item.role === "admin"
                            ? "border-violet-200 bg-violet-50 text-violet-700"
                            : item.role === "pengurus"
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "border-slate-200 bg-slate-50 text-slate-700"
                        }`}
                      >
                        {ROLE_LABEL[item.role]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {item.jabatan ? (
                        <span>
                          {item.jabatan.nama_jabatan}{" "}
                          <span className="text-xs text-slate-400">({item.jabatan.bidang})</span>
                        </span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        {item.jabatan && (
                          <Link
                            href={`/struktur-osim/${item.id_user}/kartu`}
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-amber-50 hover:text-[#92400E]"
                            title="Cetak Kartu Anggota"
                          >
                            <Printer className="h-4 w-4" />
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-emerald-50 hover:text-[#059669]"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        {item.id_user !== currentUserId && (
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

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="relative my-auto w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-semibold text-slate-900">
                {editingId ? "Edit Pengguna" : "Tambah Pengguna Baru"}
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
              {editingId ? (
                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <ProfilePhotoUploader
                    key={editingId}
                    userId={editingId}
                    nama={nama || "Pengurus"}
                    initialUrl={editingFotoUrl}
                    onUpdated={(nextUrl) => {
                      setEditingFotoUrl(nextUrl);
                      setItems((prev) =>
                        prev.map((it) =>
                          it.id_user === editingId ? { ...it, foto_profil: nextUrl } : it
                        )
                      );
                    }}
                  />
                </div>
              ) : (
                <p className="rounded-lg border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#64748B]">
                  Foto profil (maks. 3 MB) dapat diunggah setelah akun disimpan melalui tombol{" "}
                  <strong>Edit</strong>.
                </p>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="input-osim"
                  maxLength={100}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="input-osim"
                    maxLength={50}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="user-kelas" className="mb-1.5 block text-sm font-medium text-slate-700">
                    Kelas (Opsional)
                  </label>
                  <select
                    id="user-kelas"
                    value={kelas}
                    onChange={(e) => setKelas(e.target.value)}
                    className="input-osim"
                  >
                    <option value="">— Pilih kelas —</option>
                    {kelas && !KELAS_OPTIONS.includes(kelas) && (
                      <option value={kelas}>{kelas} (sebelumnya)</option>
                    )}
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

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Password {editingId ? "(Kosongkan jika tidak diubah)" : ""}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter (huruf & angka)"
                  className="input-osim"
                  required={!editingId}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Periode Kepengurusan
                </label>
                <input
                  type="text"
                  list="periode-osim-options"
                  value={periode}
                  onChange={(e) => setPeriode(e.target.value)}
                  placeholder="Contoh: 2026/2027 atau 2025/2026"
                  pattern="\d{4}/\d{4}"
                  className="input-osim tabular-nums"
                  maxLength={20}
                  required
                />
                <datalist id="periode-osim-options">
                  {Array.from(new Set([...PERIODE_SUGGESTIONS, ...periodeOptions]))
                    .sort((a, b) => b.localeCompare(a))
                    .map((p) => (
                      <option key={p} value={p} />
                    ))}
                </datalist>
                <p className="mt-1 text-[11px] text-slate-500">
                  Format YYYY/YYYY. Ubah ke periode lama (mis. 2025/2026) untuk arsip pengurus
                  sebelumnya.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Role</label>
                  <select
                    value={role}
                    onChange={(e) => {
                      const next = e.target.value as Role;
                      setRole(next);
                    }}
                    className="input-osim"
                  >
                    <option value="pengurus">Pengurus</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Jabatan OSIM
                  </label>
                  <select
                    value={idJabatan}
                    onChange={(e) => setIdJabatan(e.target.value)}
                    className="input-osim"
                    disabled={role === "siswa"}
                  >
                    <option value="">— Tanpa jabatan —</option>
                    {groupedJabatan.map(([bidang, list]) => (
                      <optgroup key={bidang} label={bidang}>
                        {list.map((jab) => (
                          <option key={jab.id_jabatan} value={String(jab.id_jabatan)}>
                            {jab.nama_jabatan}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  {jabatanList.length === 0 ? (
                    <p className="mt-1 text-xs text-amber-700">
                      Belum ada data jabatan. Tambahkan dulu di menu Kelola Jabatan.
                    </p>
                  ) : (
                    <p className="mt-1 text-[11px] text-slate-500">
                      Dikelompokkan per bidang (Koordinator &amp; Anggota).
                    </p>
                  )}
                </div>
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
                  {editingId ? "Simpan Perubahan" : "Simpan User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Pengguna?"
        description={`Apakah Anda yakin ingin menghapus akun "${deleteTarget?.nama}" (@${deleteTarget?.username})? Kegiatan dan galeri yang pernah dibuat pengguna ini akan dialihkan ke akun Anda.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
