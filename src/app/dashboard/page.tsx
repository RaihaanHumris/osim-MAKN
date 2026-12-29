import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  FileText,
  Images,
  MessageSquareText,
  Plus,
  ScrollText,
  Users,
  Wallet,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { StatusAspirasiBadge, StatusKegiatanBadge } from "@/components/StatusBadges";
import { DashboardCharts } from "@/components/DashboardCharts";
import { APP_TIMEZONE, formatDateId, formatDateTimeId } from "@/lib/format";

export const dynamic = "force-dynamic";

function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

const AKSI_BADGE: Record<string, string> = {
  tambah: "bg-[#D1FAE5] text-[#065F46]",
  unggah: "bg-[#DBEAFE] text-[#1E40AF]",
  ubah: "bg-[#FEF3C7] text-[#92400E]",
  tanggapi: "bg-[#ECFDF5] text-[#065F46]",
  hapus: "bg-red-100 text-red-700",
  login_sukses: "bg-[#D1FAE5] text-[#065F46]",
  login_gagal: "bg-red-100 text-red-700",
  logout: "bg-slate-200 text-slate-800",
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

export default async function DashboardOverviewPage() {
  const user = await getSession();
  const isAdmin = user?.role === "admin";

  const latestPeriodeRow = await prisma.user.findFirst({
    where: { id_jabatan: { not: null } },
    orderBy: { periode: "desc" },
    select: { periode: true },
  });
  const activePeriode = latestPeriodeRow?.periode ?? "2026/2027";

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setUTCDate(1);
  sixMonthsAgo.setUTCHours(0, 0, 0, 0);
  sixMonthsAgo.setUTCMonth(sixMonthsAgo.getUTCMonth() - 5);

  const [
    totalKegiatan,
    totalGaleri,
    totalDokumen,
    aspirasiMenunggu,
    aspirasiDiproses,
    aspirasiSelesai,
    aspirasiDitolak,
    totalPengurus,
    kasMasukAgg,
    kasKeluarAgg,
    kasSixMonths,
    recentKegiatan,
    recentAspirasi,
    recentLogs,
  ] = await Promise.all([
    prisma.kegiatan.count(),
    prisma.galeri.count(),
    prisma.dokumen.count(),
    prisma.aspirasi.count({ where: { status: "menunggu" } }),
    prisma.aspirasi.count({ where: { status: "diproses" } }),
    prisma.aspirasi.count({ where: { status: "selesai" } }),
    prisma.aspirasi.count({ where: { status: "ditolak" } }),
    prisma.user.count({ where: { id_jabatan: { not: null }, periode: activePeriode } }),
    prisma.kasTransaksi.aggregate({
      where: { jenis: "masuk" },
      _sum: { nominal: true },
    }),
    prisma.kasTransaksi.aggregate({
      where: { jenis: "keluar" },
      _sum: { nominal: true },
    }),
    prisma.kasTransaksi.findMany({
      where: { tanggal: { gte: sixMonthsAgo } },
      select: { jenis: true, tanggal: true, nominal: true },
    }),
    prisma.kegiatan.findMany({
      orderBy: { created_at: "desc" },
      take: 5,
      select: {
        id_kegiatan: true,
        judul: true,
        tanggal_kegiatan: true,
        kategori_kegiatan: true,
        status: true,
      },
    }),
    prisma.aspirasi.findMany({
      orderBy: { created_at: "desc" },
      take: 5,
      select: {
        id_aspirasi: true,
        judul: true,
        status: true,
        created_at: true,
        nama_pengirim: true,
        pengirim: { select: { nama: true, kelas: true } },
      },
    }),
    isAdmin
      ? prisma.auditLog.findMany({
          orderBy: { created_at: "desc" },
          take: 5,
          select: {
            id_log: true,
            nama_user: true,
            aksi: true,
            modul: true,
            deskripsi: true,
            created_at: true,
          },
        })
      : Promise.resolve([]),
  ]);

  const totalAspirasi =
    aspirasiMenunggu + aspirasiDiproses + aspirasiSelesai + aspirasiDitolak;
  const pct = (n: number) => (totalAspirasi > 0 ? Math.round((n / totalAspirasi) * 100) : 0);

  const totalMasuk = kasMasukAgg._sum.nominal ?? 0;
  const totalKeluar = kasKeluarAgg._sum.nominal ?? 0;
  const saldoKas = totalMasuk - totalKeluar;

  // Agregasi 6 bulan terakhir untuk BarChart Recharts
  const monthBuckets = new Map<string, { bulan: string; masuk: number; keluar: number }>();
  const monthFmt = new Intl.DateTimeFormat("id-ID", {
    month: "short",
    year: "2-digit",
    timeZone: APP_TIMEZONE,
  });
  for (let i = 0; i < 6; i++) {
    const d = new Date(sixMonthsAgo);
    d.setUTCMonth(sixMonthsAgo.getUTCMonth() + i);
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    monthBuckets.set(key, { bulan: monthFmt.format(d), masuk: 0, keluar: 0 });
  }
  for (const row of kasSixMonths) {
    const key = `${row.tanggal.getUTCFullYear()}-${String(row.tanggal.getUTCMonth() + 1).padStart(2, "0")}`;
    const bucket = monthBuckets.get(key);
    if (!bucket) continue;
    if (row.jenis === "masuk") bucket.masuk += row.nominal;
    else bucket.keluar += row.nominal;
  }
  const kasMonthly = Array.from(monthBuckets.values());
  const aspirasiPie = [
    { name: "Menunggu", value: aspirasiMenunggu, color: "#F59E0B" },
    { name: "Diproses", value: aspirasiDiproses, color: "#3B82F6" },
    { name: "Selesai", value: aspirasiSelesai, color: "#065F46" },
    { name: "Ditolak", value: aspirasiDitolak, color: "#EF4444" },
  ];

  const todayLabel = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: APP_TIMEZONE,
  }).format(new Date());

  return (
    <div className="space-y-6">
      {/* Header & Aksi Cepat */}
      <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="badge-pill px-2.5 py-0.5 text-[11px]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
              Periode {activePeriode}
            </span>
            <span className="text-xs font-medium text-[#64748B]">{todayLabel}</span>
          </div>
          <h1 className="font-heading text-2xl font-bold text-[#0F172A] sm:text-3xl">
            Ringkasan Dashboard
          </h1>
          <p className="mt-0.5 text-sm text-[#64748B]">
            Selamat datang kembali, <strong className="text-[#0F172A]">{user?.nama ?? "Pengurus"}</strong>.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <Link href="/dashboard/kegiatan" className="btn-primary whitespace-nowrap px-3.5 py-2 text-xs">
            <Plus className="h-3.5 w-3.5" />
            Kegiatan
          </Link>
          <Link href="/dashboard/galeri" className="btn-secondary whitespace-nowrap px-3.5 py-2 text-xs">
            <Images className="h-3.5 w-3.5 text-[#065F46]" />
            Foto Galeri
          </Link>
          <Link href="/dashboard/dokumen" className="btn-secondary whitespace-nowrap px-3.5 py-2 text-xs">
            <FileText className="h-3.5 w-3.5 text-[#065F46]" />
            Dokumen PDF
          </Link>
          <Link href="/dashboard/kas" className="btn-secondary whitespace-nowrap px-3.5 py-2 text-xs">
            <Wallet className="h-3.5 w-3.5 text-[#D97706]" />
            Catat Kas
          </Link>
        </div>
      </div>

      {/* 4 Kartu Statistik Utama */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Link
          href="/dashboard/kegiatan"
          className="card-osim flex items-center gap-3.5 p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#065F46]/40 hover:shadow-md sm:p-5"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#065F46]">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div>
            <p className="font-heading text-2xl font-bold tabular-nums text-[#0F172A]">
              {totalKegiatan}
            </p>
            <p className="text-xs font-medium text-[#64748B]">Total Kegiatan</p>
          </div>
        </Link>

        <Link
          href="/dashboard/galeri"
          className="card-osim flex items-center gap-3.5 p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#065F46]/40 hover:shadow-md sm:p-5"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D1FAE5] text-[#065F46]">
            <Images className="h-5 w-5" />
          </div>
          <div>
            <p className="font-heading text-2xl font-bold tabular-nums text-[#0F172A]">
              {totalGaleri}
            </p>
            <p className="text-xs font-medium text-[#64748B]">Foto Galeri</p>
          </div>
        </Link>

        <Link
          href="/dashboard/aspirasi"
          className="card-osim flex items-center gap-3.5 p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#D97706]/50 hover:shadow-md sm:p-5"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#92400E]">
            <MessageSquareText className="h-5 w-5" />
          </div>
          <div>
            <p className="font-heading text-2xl font-bold tabular-nums text-[#0F172A]">
              {aspirasiMenunggu}
            </p>
            <p className="text-xs font-medium text-[#92400E]">Aspirasi Menunggu</p>
          </div>
        </Link>

        <Link
          href={isAdmin ? "/dashboard/users" : "/struktur-osim"}
          className="card-osim flex items-center gap-3.5 p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#065F46]/40 hover:shadow-md sm:p-5"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#065F46]">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="font-heading text-2xl font-bold tabular-nums text-[#0F172A]">
              {totalPengurus}
            </p>
            <p className="text-xs font-medium text-[#64748B]">Pengurus Aktif</p>
          </div>
        </Link>
      </div>

      {/* Status Aspirasi + Ringkasan Saldo Kas */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="card-osim p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-sm font-semibold text-[#0F172A]">
              Status Aspirasi ({totalAspirasi})
            </h2>
            <Link
              href="/dashboard/aspirasi"
              className="text-xs font-semibold text-[#065F46] hover:underline"
            >
              Kelola aspirasi →
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#64748B]">
                <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
                Menunggu
              </div>
              <p className="mt-1 font-heading text-lg font-bold tabular-nums text-[#0F172A]">
                {aspirasiMenunggu}
              </p>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#64748B]">
                <span className="h-2 w-2 rounded-full bg-[#3B82F6]" />
                Diproses
              </div>
              <p className="mt-1 font-heading text-lg font-bold tabular-nums text-[#0F172A]">
                {aspirasiDiproses}
              </p>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#64748B]">
                <span className="h-2 w-2 rounded-full bg-[#065F46]" />
                Selesai
              </div>
              <p className="mt-1 font-heading text-lg font-bold tabular-nums text-[#0F172A]">
                {aspirasiSelesai}
              </p>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#64748B]">
                <span className="h-2 w-2 rounded-full bg-red-400" />
                Ditolak
              </div>
              <p className="mt-1 font-heading text-lg font-bold tabular-nums text-[#0F172A]">
                {aspirasiDitolak}
              </p>
            </div>
          </div>

          <div className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
            <div className="bg-[#F59E0B]" style={{ width: `${pct(aspirasiMenunggu)}%` }} />
            <div className="bg-[#3B82F6]" style={{ width: `${pct(aspirasiDiproses)}%` }} />
            <div className="bg-[#065F46]" style={{ width: `${pct(aspirasiSelesai)}%` }} />
            <div className="bg-red-400" style={{ width: `${pct(aspirasiDitolak)}%` }} />
          </div>
        </div>

        {/* Ringkasan Saldo Kas + Total Dokumen */}
        <div className="card-osim flex flex-col justify-between p-5 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-sm font-semibold text-[#0F172A]">
                Ringkasan Saldo Kas
              </h2>
              <Link
                href="/dashboard/kas"
                className="text-xs font-semibold text-[#065F46] hover:underline"
              >
                Buku Kas →
              </Link>
            </div>
            <p className="mt-2 font-heading text-2xl font-bold tabular-nums text-[#0F172A]">
              {formatRupiah(saldoKas)}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
              <div className="flex items-center gap-2 rounded-lg bg-[#ECFDF5] px-3 py-2 text-[#065F46]">
                <ArrowDownLeft className="h-4 w-4 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] font-medium uppercase">Masuk</p>
                  <p className="truncate font-bold tabular-nums">{formatRupiah(totalMasuk)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-red-700">
                <ArrowUpRight className="h-4 w-4 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] font-medium uppercase">Keluar</p>
                  <p className="truncate font-bold tabular-nums">{formatRupiah(totalKeluar)}</p>
                </div>
              </div>
            </div>
          </div>

          <Link
            href="/dashboard/dokumen"
            className="mt-4 flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs font-medium text-[#475569] transition hover:border-[#065F46]/40 hover:text-[#065F46]"
          >
            <span className="inline-flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#065F46]" />
              Dokumen &amp; Juknis PDF
            </span>
            <strong className="tabular-nums text-[#0F172A]">{totalDokumen} file</strong>
          </Link>
        </div>
      </div>

      {/* Grafik Recharts: Arus Kas & Proporsi Status Aspirasi */}
      <DashboardCharts kasMonthly={kasMonthly} aspirasiPie={aspirasiPie} />

      {/* Daftar Terbaru */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card-osim p-5">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <h2 className="font-heading text-sm font-semibold text-[#0F172A]">Kegiatan Terbaru</h2>
            <Link
              href="/dashboard/kegiatan"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#065F46] hover:underline"
            >
              Semua <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {recentKegiatan.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#065F46]">
                  <CalendarDays className="h-5 w-5" />
                </div>
                <p className="mt-2.5 text-sm font-medium text-[#475569]">Belum ada kegiatan.</p>
                <Link
                  href="/dashboard/kegiatan"
                  className="btn-outline-brand mt-3 px-3.5 py-1.5 text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tambah Kegiatan Pertama
                </Link>
              </div>
            ) : (
              recentKegiatan.map((item) => (
                <div key={item.id_kegiatan} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#0F172A]">{item.judul}</p>
                    <p className="text-xs text-[#64748B] tabular-nums">
                      {formatDateId(item.tanggal_kegiatan)}
                    </p>
                  </div>
                  <StatusKegiatanBadge status={item.status} />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card-osim p-5">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <h2 className="font-heading text-sm font-semibold text-[#0F172A]">Aspirasi Terbaru</h2>
            <Link
              href="/dashboard/aspirasi"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#065F46] hover:underline"
            >
              Tanggapi <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {recentAspirasi.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#92400E]">
                  <MessageSquareText className="h-5 w-5" />
                </div>
                <p className="mt-2.5 text-sm font-medium text-[#475569]">Belum ada aspirasi masuk.</p>
              </div>
            ) : (
              recentAspirasi.map((item) => (
                <div key={item.id_aspirasi} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#0F172A]">{item.judul}</p>
                    <p className="text-xs text-[#64748B] tabular-nums">
                      {item.pengirim?.nama ?? item.nama_pengirim ?? "Anonim"} •{" "}
                      {formatDateTimeId(item.created_at)}
                    </p>
                  </div>
                  <StatusAspirasiBadge status={item.status} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Log Aktivitas Terbaru (Khusus Admin) */}
      {isAdmin && (
        <div className="card-osim p-5">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <h2 className="inline-flex items-center gap-2 font-heading text-sm font-semibold text-[#0F172A]">
              <ScrollText className="h-4 w-4 text-[#065F46]" />
              Aktivitas Pengurus Terbaru
            </h2>
            <Link
              href="/dashboard/audit-log"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#065F46] hover:underline"
            >
              Semua Log <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {recentLogs.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#64748B]">
              Belum ada catatan aktivitas terbaru.
            </p>
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {recentLogs.map((log) => (
                <div key={log.id_log} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        AKSI_BADGE[log.aksi] ?? "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {AKSI_LABEL[log.aksi] ?? log.aksi}
                    </span>
                    <p className="truncate text-[#0F172A]">
                      <strong>{log.nama_user}</strong> —{" "}
                      <span className="text-[#475569]">{log.deskripsi}</span>
                    </p>
                  </div>
                  <span className="shrink-0 text-xs tabular-nums text-[#64748B]">
                    {formatDateTimeId(log.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
