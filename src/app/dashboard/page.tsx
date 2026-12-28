import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Images,
  MessageSquareText,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { StatusAspirasiBadge, StatusKegiatanBadge } from "@/components/StatusBadges";
import { formatDateId, formatDateTimeId } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function DashboardOverviewPage() {
  const [
    user,
    totalKegiatan,
    totalGaleri,
    aspirasiMenunggu,
    aspirasiDiproses,
    aspirasiSelesai,
    aspirasiDitolak,
    totalPengurus,
    recentKegiatan,
    recentAspirasi,
  ] = await Promise.all([
    getSession(),
    prisma.kegiatan.count(),
    prisma.galeri.count(),
    prisma.aspirasi.count({ where: { status: "menunggu" } }),
    prisma.aspirasi.count({ where: { status: "diproses" } }),
    prisma.aspirasi.count({ where: { status: "selesai" } }),
    prisma.aspirasi.count({ where: { status: "ditolak" } }),
    prisma.user.count({ where: { role: "pengurus" } }),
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
        pengirim: { select: { nama: true, kelas: true } },
        nama_pengirim: true,
      },
    }),
  ]);

  const totalAspirasi =
    aspirasiMenunggu + aspirasiDiproses + aspirasiSelesai + aspirasiDitolak;
  const pct = (n: number) => (totalAspirasi > 0 ? Math.round((n / totalAspirasi) * 100) : 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E8F0] pb-4">
        <div>
          <span className="badge-pill mb-2 px-2.5 py-0.5 text-[11px]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
            Periode 2026/2027
          </span>
          <h1 className="font-heading text-2xl font-bold text-[#0F172A]">Ringkasan Dashboard</h1>
          <p className="mt-0.5 text-sm text-[#64748B]">
            Masuk sebagai {user?.nama ?? "Pengurus"}.
          </p>
        </div>
        <Link href="/dashboard/kegiatan" className="btn-primary text-sm">
          Tambah Kegiatan
        </Link>
      </div>

      {/* Ringkasan angka selaras dengan Quick Stats Beranda */}
      <div className="grid grid-cols-2 divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-white shadow-sm lg:grid-cols-4 lg:divide-x lg:divide-y-0">
        <Link
          href="/dashboard/kegiatan"
          className="flex items-center gap-3.5 p-5 transition-colors hover:bg-[#F8FAFC]"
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
          className="flex items-center gap-3.5 p-5 transition-colors hover:bg-[#F8FAFC]"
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
          className="flex items-center gap-3.5 p-5 transition-colors hover:bg-[#FEF3C7]/35"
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
          href={user?.role === "admin" ? "/dashboard/users" : "/struktur-osim"}
          className="flex items-center gap-3.5 p-5 transition-colors hover:bg-[#F8FAFC]"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DBEAFE] text-[#1E40AF]">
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

      {/* Bar status aspirasi */}
      <div className="card-osim p-5">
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
        <div className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
          <div className="bg-[#F59E0B]" style={{ width: `${pct(aspirasiMenunggu)}%` }} />
          <div className="bg-[#3B82F6]" style={{ width: `${pct(aspirasiDiproses)}%` }} />
          <div className="bg-[#065F46]" style={{ width: `${pct(aspirasiSelesai)}%` }} />
          <div className="bg-red-400" style={{ width: `${pct(aspirasiDitolak)}%` }} />
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#475569]">
          <span>
            Menunggu: <strong className="tabular-nums text-[#0F172A]">{aspirasiMenunggu}</strong>
          </span>
          <span>
            Diproses: <strong className="tabular-nums text-[#0F172A]">{aspirasiDiproses}</strong>
          </span>
          <span>
            Selesai: <strong className="tabular-nums text-[#0F172A]">{aspirasiSelesai}</strong>
          </span>
          <span>
            Ditolak: <strong className="tabular-nums text-[#0F172A]">{aspirasiDitolak}</strong>
          </span>
        </div>
      </div>

      {/* Daftar terbaru */}
      <div className="grid gap-6 lg:grid-cols-2">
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
              <p className="py-6 text-center text-sm text-[#64748B]">Belum ada kegiatan.</p>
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
              <p className="py-6 text-center text-sm text-[#64748B]">Belum ada aspirasi.</p>
            ) : (
              recentAspirasi.map((item) => (
                <div key={item.id_aspirasi} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#0F172A]">{item.judul}</p>
                    <p className="text-xs text-[#64748B] tabular-nums">
                      {item.pengirim?.nama ?? item.nama_pengirim ?? "Anonim"} • {formatDateTimeId(item.created_at)}
                    </p>
                  </div>
                  <StatusAspirasiBadge status={item.status} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
