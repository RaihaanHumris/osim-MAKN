import Link from "next/link";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpen,
  CalendarCheck2,
  CalendarDays,
  Images,
  Megaphone,
  MessageSquareText,
  MoonStar,
  Send,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/PublicShell";
import { ActivityCard } from "@/components/ActivityCard";
import { EmptyState } from "@/components/EmptyState";
import { formatDateId } from "@/lib/format";
import { StatusKegiatanBadge } from "@/components/StatusBadges";

export const dynamic = "force-dynamic";

const HERO_MAIN_PHOTO =
  "https://lh3.googleusercontent.com/aida/ALJJyrAWEZiv6yk29cgNLXMd9Qk_zQZF5iCOtJCxpIXnH-VsBxw7X3KjM9t1IvMXgbTsYJL2PT4hiZHn2WBnZrqK8YBHcQjqSFvqVvG5oOUhjdynHNDfUfVleqy_UtIIPn1-9nu6PV3AhIXjk1dEzJ-AWrUX1yxb7bcB-mFFunlYdsJjnvPyewhx84x2KPStNGL1uer2lli_e9z561q72-9pkAYOyK_wWDwyW0GCcK8nLazGrT9yQNUCBAFq6wwydiE";

const HERO_INSET_PHOTO =
  "https://lh3.googleusercontent.com/aida/ALJJyrCfopjs5TLHhSIrBh9lWAeleuT1JVbohuOQUlU85i5jgOIj2eZ0MiGsXwvdZfXMsHSAD4ptsVO2VX_bAsRZ5M9AsffcAbv9K44UsbM2_CjnPZj1dXLR6LZqR8rImLgNkWPfpqhWcapOvzjQWONXaT2JQSbgSsBREdsliS8xueguXrE4PcihvvxpzP2Q32M_JzlkybVHMX1rtCN1zpgHuyqTgxSYyKL3zViu46wh0BVpY72Z9P-l1znJ";

const SEKBID_LIST = [
  {
    nama: "Pendidikan",
    ringkas: "Literasi, diskusi akademik, dan pengembangan keilmuan siswa.",
    icon: BookOpen,
    accent: "bg-[#ECFDF5] text-[#065F46]",
  },
  {
    nama: "Keamanan",
    ringkas: "Ketertiban, kedisiplinan, dan dukungan keamanan kegiatan.",
    icon: ShieldCheck,
    accent: "bg-[#FEF3C7] text-[#92400E]",
  },
  {
    nama: "Keagamaan",
    ringkas: "Pembinaan ibadah, kajian rutin, dan peringatan hari besar Islam.",
    icon: MoonStar,
    accent: "bg-[#ECFDF5] text-[#065F46]",
  },
  {
    nama: "Humas",
    ringkas: "Dokumentasi, publikasi informasi resmi, dan media sosial OSIM.",
    icon: Megaphone,
    accent: "bg-[#FEF3C7] text-[#92400E]",
  },
  {
    nama: "Olahraga",
    ringkas: "Class meeting, kegiatan kebugaran, dan pengembangan bakat atletik.",
    icon: Trophy,
    accent: "bg-[#ECFDF5] text-[#065F46]",
  },
];

function makeExcerpt(text: string, maxLen = 140): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return clean.slice(0, maxLen).trimEnd() + "…";
}

export default async function HomePage() {
  const publicGaleriWhere = {
    OR: [
      { id_kegiatan: null },
      {
        kegiatan: {
          kategori_kegiatan: "publik" as const,
          status: { in: ["published" as const, "selesai" as const] },
        },
      },
    ],
  };

  const latestPeriodeRow = await prisma.user.findFirst({
    where: { id_jabatan: { not: null } },
    orderBy: { periode: "desc" },
    select: { periode: true },
  });
  const activePeriode = latestPeriodeRow?.periode ?? "2026/2027";

  const [
    totalPengurus,
    bidangRows,
    totalKegiatanPublik,
    kegiatanSelesai,
    totalGaleri,
    totalAspirasi,
    aspirasiDitindaklanjuti,
    featuredKegiatan,
    sorotanItems,
    latestGaleri,
  ] = await Promise.all([
    prisma.user.count({ where: { id_jabatan: { not: null }, periode: activePeriode } }),
    prisma.jabatan.findMany({
      where: { NOT: { bidang: { equals: "BPH", mode: "insensitive" } } },
      select: { bidang: true },
      distinct: ["bidang"],
    }),
    prisma.kegiatan.count({
      where: { kategori_kegiatan: "publik", status: { in: ["published", "selesai"] } },
    }),
    prisma.kegiatan.count({
      where: { kategori_kegiatan: "publik", status: "selesai" },
    }),
    prisma.galeri.count({ where: publicGaleriWhere }),
    prisma.aspirasi.count(),
    prisma.aspirasi.count({ where: { status: { in: ["diproses", "selesai"] } } }),
    prisma.kegiatan.findMany({
      where: {
        kategori_kegiatan: "publik",
        status: { in: ["published", "selesai"] },
      },
      orderBy: [{ tanggal_kegiatan: "desc" }, { id_kegiatan: "desc" }],
      take: 3,
      select: {
        id_kegiatan: true,
        judul: true,
        tanggal_kegiatan: true,
        kategori_kegiatan: true,
        lokasi: true,
        thumbnail: true,
        status: true,
      },
    }),
    prisma.kegiatan.findMany({
      where: {
        kategori_kegiatan: "publik",
        status: { in: ["published", "selesai"] },
      },
      orderBy: [{ created_at: "desc" }, { id_kegiatan: "desc" }],
      take: 4,
      select: {
        id_kegiatan: true,
        judul: true,
        isi: true,
        tanggal_kegiatan: true,
        lokasi: true,
        thumbnail: true,
        status: true,
        user: { select: { nama: true } },
      },
    }),
    prisma.galeri.findMany({
      where: publicGaleriWhere,
      orderBy: { created_at: "desc" },
      take: 6,
      select: {
        id_galeri: true,
        judul: true,
        foto: true,
      },
    }),
  ]);

  const totalBidang = bidangRows.length;
  const aspirasiPct =
    totalAspirasi > 0 ? Math.round((aspirasiDitindaklanjuti / totalAspirasi) * 100) : 0;

  const [featuredNews, ...secondaryNews] = sorotanItems;

  return (
    <PublicShell>
      {/* 1. Hero Section (Soft Emerald Gradient + Split Layout + Subtle Islamic Geometric Accent) */}
      <section
        id="beranda"
        className="relative overflow-hidden bg-gradient-to-b from-[#ECFDF5]/70 via-[#F8FAFC] to-[#F8FAFC] py-14 sm:py-20 lg:py-24"
      >
        <svg
          className="pointer-events-none absolute right-0 top-0 h-96 w-96 text-[#065F46] opacity-5"
          viewBox="0 0 200 200"
          fill="none"
          aria-hidden="true"
        >
          <pattern id="islamic-geo-hero" width="40" height="40" patternUnits="userSpaceOnUse">
            <path
              d="M20 0L25 15L40 20L25 25L20 40L15 25L0 20L15 15Z"
              stroke="currentColor"
              strokeWidth="1"
            />
            <circle cx="20" cy="20" r="6" stroke="currentColor" strokeWidth="0.75" />
          </pattern>
          <rect width="200" height="200" fill="url(#islamic-geo-hero)" />
        </svg>

        <div className="container-osim relative grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left: Badge, Display Headline, Subheadline, Dual CTAs */}
          <div className="flex flex-col items-start gap-5 lg:col-span-6">
            <span className="badge-pill" role="status">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" aria-hidden="true" />
              <span>Periode 2026/2027</span>
            </span>

            <h1 className="font-heading text-3xl font-bold leading-tight tracking-tight text-[#0F172A] text-balance sm:text-5xl sm:leading-[58px]">
              Bergerak Bersama, Berdaya Karya untuk MAKN Ende
            </h1>

            <p className="max-w-prose text-base leading-relaxed text-[#475569] sm:text-lg">
              Wadah inovasi pelajar madrasah kejuruan yang memadukan kecakapan teknologi vokasi,
              kepemimpinan kolaboratif, dan karakter Islami yang berintegritas.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/kegiatan" className="btn-primary px-6 py-3">
                <span>Lihat Program Kerja</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/aspirasi" className="btn-secondary px-6 py-3">
                <span>Sampaikan Aspirasi</span>
              </Link>
            </div>
          </div>

          {/* Right: Framed Student Collage + Floating Stat Cards */}
          <div className="relative lg:col-span-6">
            <div className="relative rounded-xl border border-[#E2E8F0] bg-white p-2 shadow-lg">
              <div className="aspect-[4/3] overflow-hidden rounded-lg bg-[#F1F5F9]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={HERO_MAIN_PHOTO}
                  alt="Pelajar MAKN Ende berkolaborasi dalam proyek teknologi dan komunitas"
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Secondary Inset Collage Frame */}
              <div className="hidden aspect-video w-40 rounded-xl border border-[#E2E8F0] bg-white p-1 shadow-md sm:absolute sm:-right-4 sm:-top-4 sm:block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={HERO_INSET_PHOTO}
                  alt="Aktivitas laboratorium teknologi siswa MAKN Ende"
                  className="h-full w-full rounded-lg object-cover"
                />
              </div>
            </div>

            {/* Floating Stat Cards: 2-column grid on mobile, floating on desktop */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:mt-0 sm:block">
              <div className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-3 shadow-md transition-transform duration-200 hover:-translate-y-0.5 sm:absolute sm:-bottom-5 sm:left-6 sm:gap-3.5 sm:px-5 sm:py-3.5 sm:shadow-lg">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#065F46] sm:h-10 sm:w-10">
                  <CalendarCheck2 className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="flex min-w-0 flex-col">
                  <span className="truncate font-heading text-sm font-semibold leading-tight text-[#0F172A] tabular-nums sm:text-lg">
                    {totalKegiatanPublik} Kegiatan
                  </span>
                  <span className="truncate text-[11px] font-medium text-[#64748B] sm:text-xs">
                    Inovasi &amp; Keagamaan
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-3 shadow-md transition-transform duration-200 hover:-translate-y-0.5 sm:absolute sm:-left-4 sm:top-6 sm:px-4 sm:shadow-lg">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#92400E]">
                  <Users className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="flex min-w-0 flex-col">
                  <span className="truncate font-heading text-sm font-semibold leading-tight text-[#0F172A] tabular-nums">
                    {totalBidang} Seksi Bidang
                  </span>
                  <span className="truncate text-[11px] font-medium text-[#64748B] sm:text-xs">
                    Aktif &amp; Terstruktur
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Quick Stats / Highlights Bar */}
      <section aria-label="Statistik Singkat OSIM MAKN Ende" className="pb-14 sm:pb-20">
        <div className="container-osim">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#E2E8F0] lg:rounded-xl lg:border lg:border-[#E2E8F0] lg:bg-white lg:shadow-sm">
            <div className="flex items-center gap-3.5 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm sm:gap-4 sm:p-5 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-6 lg:shadow-none">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#065F46] sm:h-12 sm:w-12">
                <Award className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="flex flex-col">
                <span className="font-heading text-xl font-bold text-[#0F172A] tabular-nums sm:text-2xl">
                  {totalPengurus}
                </span>
                <span className="text-xs font-medium text-[#475569] sm:text-sm">Total Pengurus</span>
              </div>
            </div>

            <div className="flex items-center gap-3.5 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm sm:gap-4 sm:p-5 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-6 lg:shadow-none">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D1FAE5] text-[#065F46] sm:h-12 sm:w-12">
                <BadgeCheck className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="flex flex-col">
                <span className="font-heading text-xl font-bold text-[#0F172A] tabular-nums sm:text-2xl">
                  {kegiatanSelesai}
                </span>
                <span className="text-xs font-medium text-[#475569] sm:text-sm">
                  Program Terlaksana
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3.5 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm sm:gap-4 sm:p-5 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-6 lg:shadow-none">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#92400E] sm:h-12 sm:w-12">
                <Sparkles className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="flex flex-col">
                <span className="font-heading text-xl font-bold text-[#0F172A] tabular-nums sm:text-2xl">
                  {totalGaleri}
                </span>
                <span className="text-xs font-medium text-[#475569] sm:text-sm">
                  Foto Dokumentasi
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3.5 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm sm:gap-4 sm:p-5 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-6 lg:shadow-none">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#92400E] sm:h-12 sm:w-12">
                <MessageSquareText className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="flex flex-col">
                <span className="font-heading text-xl font-bold text-[#0F172A] tabular-nums sm:text-2xl">
                  {aspirasiPct}%
                </span>
                <span className="text-xs font-medium text-[#475569] sm:text-sm">
                  Aspirasi Ditindaklanjuti
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Lima Seksi Bidang */}
      <section className="border-y border-[#E2E8F0] bg-white py-14 sm:py-16">
        <div className="container-osim flex flex-col gap-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-1">
              <h2 className="font-heading text-2xl font-bold text-[#0F172A] sm:text-[32px]">
                5 Seksi Bidang OSIM
              </h2>
              <p className="text-sm text-[#475569] sm:text-base">
                Lima pilar kerja yang bersinergi menghadirkan kegiatan bermanfaat bagi seluruh siswa.
              </p>
            </div>
            <Link
              href="/struktur-osim"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#065F46] hover:text-[#047857]"
            >
              <span>Lihat Struktur Pengurus</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {SEKBID_LIST.map((sekbid) => {
              const Icon = sekbid.icon;
              return (
                <Link
                  key={sekbid.nama}
                  href="/struktur-osim"
                  className="group flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#065F46] hover:bg-white hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#065F46]"
                >
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${sekbid.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-heading text-base font-semibold text-[#0F172A] transition-colors group-hover:text-[#065F46]">
                      Sekbid {sekbid.nama}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#475569]">{sekbid.ringkas}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Featured Programs (Program Kerja & Kegiatan Unggulan) */}
      <section className="py-14 sm:py-16">
        <div className="container-osim flex flex-col gap-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-1">
              <h2 className="font-heading text-2xl font-bold text-[#0F172A] sm:text-[32px]">
                Program Kerja Unggulan
              </h2>
              <p className="text-sm text-[#475569] sm:text-base">
                Inisiatif strategis lintas seksi bidang untuk mencetak pelajar berakhlak mulia dan
                terampil.
              </p>
            </div>
            <Link
              href="/kegiatan"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#065F46] hover:text-[#047857]"
            >
              <span>Lihat Semua Program</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {featuredKegiatan.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="Belum ada kegiatan yang dipublikasikan"
              description="Kegiatan publik terbaru akan ditampilkan di sini setelah dipublikasikan pengurus."
            />
          ) : (
            <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
              {featuredKegiatan.map((item) => (
                <ActivityCard key={item.id_kegiatan} item={item} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Asymmetric News & Highlights (Berita & Sorotan Terbaru) */}
      {featuredNews && (
        <section className="border-y border-[#E2E8F0] bg-white py-14 sm:py-20">
          <div className="container-osim flex flex-col gap-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="space-y-1">
                <h2 className="font-heading text-2xl font-bold text-[#0F172A] sm:text-[32px]">
                  Berita &amp; Pengumuman
                </h2>
                <p className="text-sm text-[#475569] sm:text-base">
                  Kabar kegiatan terbaru, liputan acara, dan informasi resmi dari pengurus OSIM.
                </p>
              </div>
              <Link
                href="/kegiatan"
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#065F46] hover:text-[#047857]"
              >
                <span>Arsip Kegiatan</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
              {/* Left: Large Featured Article Card */}
              <article className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-sm lg:col-span-7">
                <div>
                  <div className="aspect-video overflow-hidden bg-[#F1F5F9]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={featuredNews.thumbnail}
                      alt={featuredNews.judul}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                    />
                  </div>
                  <div className="flex flex-col gap-3 p-6">
                    <div className="flex flex-wrap items-center gap-3">
                      <StatusKegiatanBadge status={featuredNews.status} />
                      <span className="text-xs font-medium text-[#64748B] tabular-nums">
                        {formatDateId(featuredNews.tanggal_kegiatan)}
                      </span>
                    </div>
                    <h3 className="font-heading text-xl font-bold leading-snug text-[#0F172A] text-balance sm:text-2xl">
                      {featuredNews.judul}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#475569] sm:text-base">
                      {makeExcerpt(featuredNews.isi, 180)}
                    </p>
                  </div>
                </div>
                <footer className="flex items-center justify-between border-t border-[#E2E8F0] px-6 py-4">
                  <Link
                    href={`/kegiatan/${featuredNews.id_kegiatan}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#065F46] hover:text-[#047857]"
                  >
                    <span>Baca Selengkapnya</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <span className="text-xs font-medium text-[#64748B]">
                    Oleh {featuredNews.user.nama}
                  </span>
                </footer>
              </article>

              {/* Right: Stack of up to 3 compact interactive cards */}
              <div className="flex flex-col justify-between gap-4 lg:col-span-5">
                {secondaryNews.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
                    <p className="font-heading text-base font-semibold text-[#0F172A]">
                      Lihat semua kegiatan &amp; galeri
                    </p>
                    <p className="mt-1 text-sm text-[#475569]">
                      Pembaruan kegiatan lainnya akan muncul di sini saat dipublikasikan.
                    </p>
                    <Link href="/galeri" className="btn-outline-brand mt-4 text-sm">
                      Jelajahi Galeri
                    </Link>
                  </div>
                ) : (
                  secondaryNews.map((item) => (
                    <Link
                      key={item.id_kegiatan}
                      href={`/kegiatan/${item.id_kegiatan}`}
                      className="flex flex-1 flex-col justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#065F46] hover:bg-white hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#065F46]"
                    >
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <StatusKegiatanBadge status={item.status} />
                          <span className="text-xs font-medium text-[#64748B] tabular-nums">
                            {formatDateId(item.tanggal_kegiatan)}
                          </span>
                        </div>
                        <h3 className="line-clamp-2 font-heading text-base font-semibold text-[#0F172A]">
                          {item.judul}
                        </h3>
                      </div>
                      <p className="line-clamp-2 text-sm text-[#475569]">
                        {makeExcerpt(item.isi, 110)}
                      </p>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 6. Cuplikan Galeri */}
      <section className="py-14 sm:py-16">
        <div className="container-osim flex flex-col gap-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-1">
              <h2 className="font-heading text-2xl font-bold text-[#0F172A] sm:text-[32px]">
                Cuplikan Galeri
              </h2>
              <p className="text-sm text-[#475569] sm:text-base">
                Dokumentasi momen dan aktivitas terbaru OSIM MAKN Ende.
              </p>
            </div>
            <Link href="/galeri" className="btn-secondary shrink-0 text-sm">
              <span>Lihat Semua Galeri</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {latestGaleri.length === 0 ? (
            <EmptyState
              icon={Images}
              title="Belum ada foto di galeri"
              description="Dokumentasi kegiatan akan muncul setelah diunggah oleh pengurus."
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {latestGaleri.map((photo) => (
                <Link
                  key={photo.id_galeri}
                  href="/galeri"
                  className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#065F46]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.foto}
                    alt={photo.judul}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/10 to-transparent" />
                  <p className="absolute inset-x-0 bottom-0 truncate px-4 py-3.5 text-sm font-semibold text-white">
                    {photo.judul}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 7. Student Aspiration Banner (Deep Emerald + Islamic Geometric Overlay) */}
      <section className="pb-14 pt-4 sm:pb-20 sm:pt-6">
        <div className="container-osim">
          <div className="relative overflow-hidden rounded-xl bg-[#065F46] p-8 text-white shadow-md sm:p-12 lg:p-16">
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full opacity-10"
              viewBox="0 0 400 200"
              preserveAspectRatio="xMidYMid slice"
              fill="none"
              aria-hidden="true"
            >
              <pattern id="islamic-geo-banner" width="48" height="48" patternUnits="userSpaceOnUse">
                <path
                  d="M24 0L30 18L48 24L30 30L24 48L18 30L0 24L18 18Z"
                  stroke="currentColor"
                  strokeWidth="1"
                />
                <rect
                  x="16"
                  y="16"
                  width="16"
                  height="16"
                  transform="rotate(45 24 24)"
                  stroke="currentColor"
                  strokeWidth="0.75"
                />
              </pattern>
              <rect width="400" height="200" fill="url(#islamic-geo-banner)" />
            </svg>

            <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
              <div className="flex max-w-2xl flex-col gap-3">
                <h2 className="font-heading text-2xl font-bold leading-tight text-white text-balance sm:text-[32px]">
                  Punya Ide atau Masukan untuk Madrasah?
                </h2>
                <p className="text-sm leading-relaxed text-[#ECFDF5] sm:text-base">
                  Sampaikan aspirasi, usulan program kerja, maupun saran perbaikan fasilitas sekolah
                  secara terbuka demi kemajuan MAKN Ende.
                </p>
              </div>
              <div className="shrink-0">
                <Link
                  href="/aspirasi"
                  className="btn-amber px-7 py-3.5 shadow-md focus-visible:ring-white focus-visible:ring-offset-[#065F46]"
                >
                  <Send className="h-4 w-4" />
                  <span>Kirim Aspirasi Sekarang</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
