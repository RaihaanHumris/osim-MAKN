import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CalendarCheck2,
  CalendarDays,
  HeartHandshake,
  Images,
  Megaphone,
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
import { ScrollReveal } from "@/components/ScrollReveal";
import { ParallaxLayer } from "@/components/ParallaxLayer";
import { formatDateId } from "@/lib/format";
import { StatusKegiatanBadge } from "@/components/StatusBadges";

export const dynamic = "force-dynamic";

const HERO_MAIN_PHOTO = "/images/hero-osim.jpg";

const HERO_HASHTAGS = [
  "#VokasiUnggul",
  "#KarakterIslami",
  "#InovasiSiswa",
  "#GenerasiHebat",
  "#FloresBisa",
];

const SEKBID_LIST = [
  {
    nama: "Pendidikan",
    bidangKey: "sekbid pendidikan",
    ringkas: "Literasi, diskusi akademik, dan pengembangan keilmuan siswa.",
    icon: BookOpen,
    iconAccent: "bg-[#E6F4EE] text-[#065F46]",
  },
  {
    nama: "Keamanan",
    bidangKey: "sekbid keamanan",
    ringkas: "Ketertiban, kedisiplinan, dan dukungan keamanan kegiatan.",
    icon: ShieldCheck,
    iconAccent: "bg-[#E6F4EE] text-[#065F46]",
  },
  {
    nama: "Keagamaan",
    bidangKey: "sekbid keagamaan",
    ringkas: "Pembinaan ibadah, kajian rutin, dan peringatan hari besar Islam.",
    icon: MoonStar,
    iconAccent: "bg-[#FEF3C7] text-[#92400E]",
  },
  {
    nama: "Humas",
    bidangKey: "sekbid humas",
    ringkas: "Dokumentasi, publikasi informasi resmi, dan media sosial OSIM.",
    icon: Megaphone,
    iconAccent: "bg-[#FEF3C7] text-[#92400E]",
  },
  {
    nama: "Olahraga",
    bidangKey: "sekbid olahraga",
    ringkas: "Class meeting, kegiatan kebugaran, dan pengembangan bakat atletik.",
    icon: Trophy,
    iconAccent: "bg-[#E6F4EE] text-[#065F46]",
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
    activeMembersForCount,
    totalKegiatanPublik,
    totalGaleri,
    totalAspirasi,
    aspirasiDitindaklanjuti,
    featuredKegiatan,
    sorotanItems,
    latestGaleri,
    upcomingEvent,
  ] = await Promise.all([
    prisma.user.count({ where: { id_jabatan: { not: null }, periode: activePeriode } }),
    prisma.jabatan.findMany({
      where: { NOT: { bidang: { equals: "BPH", mode: "insensitive" } } },
      select: { bidang: true },
      distinct: ["bidang"],
    }),
    prisma.user.findMany({
      where: { id_jabatan: { not: null }, periode: activePeriode },
      select: { jabatan: { select: { bidang: true } } },
    }),
    prisma.kegiatan.count({
      where: { kategori_kegiatan: "publik", status: { in: ["published", "selesai"] } },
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
    prisma.kegiatan.findFirst({
      where: {
        kategori_kegiatan: "publik",
        status: "published",
      },
      orderBy: { tanggal_kegiatan: "asc" },
      select: { id_kegiatan: true, judul: true, tanggal_kegiatan: true },
    }),
  ]);

  const totalBidang = bidangRows.length;
  const aspirasiPct =
    totalAspirasi > 0 ? Math.round((aspirasiDitindaklanjuti / totalAspirasi) * 100) : 0;

  const sekbidMemberCounts = new Map<string, number>();
  for (const row of activeMembersForCount) {
    const key = row.jabatan?.bidang.trim().toLowerCase();
    if (key) {
      sekbidMemberCounts.set(key, (sekbidMemberCounts.get(key) ?? 0) + 1);
    }
  }

  const [featuredNews, ...secondaryNews] = sorotanItems;

  return (
    <PublicShell>
      {/* 1. Hero Section — Krem Hangat Madrasah + Ornamen Sudut Hijau & Emas */}
      <section
        id="beranda"
        className="relative overflow-hidden bg-gradient-to-br from-[#FFFDF5] via-[#FBF9F2] to-[#FEF7E6] pb-16 pt-12 sm:pb-20 sm:pt-16 lg:pb-24 lg:pt-20"
      >
        {/* Ornamen sudut kanan atas (halus, tidak mengganggu fokus konten) */}
        <svg
          className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 sm:h-52 sm:w-52"
          viewBox="0 0 260 260"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M120 0C170 40 215 95 260 175V0H120Z"
            fill="#065F46"
            fillOpacity="0.14"
          />
          <path
            d="M95 0C150 48 205 112 260 205"
            stroke="#B45309"
            strokeWidth="5"
            strokeOpacity="0.28"
          />
        </svg>

        {/* Ornamen sudut kiri bawah (halus & seimbang) */}
        <svg
          className="pointer-events-none absolute -bottom-12 -left-12 h-32 w-32 sm:h-44 sm:w-44"
          viewBox="0 0 200 200"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M0 70C55 95 105 145 145 200H0V70Z"
            fill="#065F46"
            fillOpacity="0.12"
          />
          <path
            d="M0 45C68 78 128 135 170 200"
            stroke="#B45309"
            strokeWidth="4"
            strokeOpacity="0.25"
          />
        </svg>

        <div className="container-osim relative grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Kiri: Badge, Headline 3 Warna, Subheadline, CTA, Hashtags */}
          <div className="flex flex-col items-start gap-5 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FCD34D] bg-[#FEF3C7]/90 px-3.5 py-1 text-xs font-bold uppercase tracking-wide text-[#92400E] shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
              <span>Periode {activePeriode} · OSIM MAKN Ende</span>
            </span>

            <h1 className="font-heading text-[30px] font-bold leading-[1.14] tracking-tight text-[#1C1917] sm:text-5xl sm:leading-[1.12] lg:text-[54px]">
              Bergerak Bersama,{" "}
              <span className="text-[#B45309]">Berdaya Karya</span>{" "}
              <span className="block">
                untuk <span className="text-[#065F46]">MAKN Ende</span>
              </span>
            </h1>

            <p className="max-w-prose text-base leading-relaxed text-[#44403C] sm:text-lg">
              Wadah inovasi pelajar madrasah kejuruan yang memadukan kecakapan teknologi vokasi,
              kepemimpinan kolaboratif, dan karakter Islami yang berintegritas.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/kegiatan" className="btn-primary rounded-xl px-6 py-3 shadow-md">
                <CalendarDays className="h-4 w-4" />
                <span>Lihat Program Kerja</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/aspirasi" className="btn-amber rounded-xl px-6 py-3 shadow-md">
                <Send className="h-4 w-4" />
                <span>Sampaikan Aspirasi</span>
              </Link>
            </div>

            {/* Hashtag lokal tenang & senada dengan palet krem–hijau–emas */}
            <div className="flex w-full flex-nowrap items-center gap-2 overflow-x-auto pb-1 pt-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
              {HERO_HASHTAGS.map((tag) => (
                <span
                  key={tag}
                  className="shrink-0 rounded-full border border-[#E7DFCE] bg-[#FFFDF8] px-3 py-1 text-xs font-medium text-[#44403C]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Kanan: Foto Asli Pengurus Bersih + 1 Foto Ngambang di Kanan Atas + Ringkasan Rapi di Bawahnya */}
          <ParallaxLayer offset={14} className="lg:col-span-6">
            <div className="relative">
              {latestGaleri[0] && (
                <div className="pointer-events-none hidden aspect-video w-36 rotate-2 overflow-hidden rounded-xl border-2 border-white bg-white p-1 shadow-lg sm:absolute sm:-right-4 sm:-top-5 sm:z-10 sm:block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={latestGaleri[0].foto}
                    alt={latestGaleri[0].judul}
                    className="h-full w-full rounded-lg object-cover"
                  />
                </div>
              )}

              <div className="overflow-hidden rounded-2xl border border-[#E7DFCE] bg-[#FFFDF8] p-2 shadow-lg">
              <div className="aspect-[16/10] overflow-hidden rounded-xl bg-[#E6F4EE]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={HERO_MAIN_PHOTO}
                  alt="Pengurus OSIM MAKN Ende berkolaborasi dalam kegiatan madrasah"
                  className="h-full w-full object-cover object-top"
                />
              </div>

              <div className="mt-2 grid grid-cols-1 gap-2 rounded-xl bg-[#FBF9F2] p-3 sm:grid-cols-3 sm:items-center sm:divide-x sm:divide-[#E7DFCE]">
                <div className="flex items-center gap-2.5 sm:pr-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E6F4EE] text-[#065F46]">
                    <Users className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-heading text-xs font-bold text-[#1C1917] tabular-nums">
                      {totalBidang} Seksi Bidang
                    </p>
                    <p className="truncate text-[11px] text-[#57534E]">Aktif &amp; terstruktur</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 sm:px-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#92400E]">
                    <CalendarCheck2 className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-heading text-xs font-bold text-[#1C1917] tabular-nums">
                      {totalKegiatanPublik} Kegiatan
                    </p>
                    <p className="truncate text-[11px] text-[#57534E]">Inovasi &amp; religi</p>
                  </div>
                </div>

                {upcomingEvent ? (
                  <Link
                    href={`/kegiatan/${upcomingEvent.id_kegiatan}`}
                    className="group flex min-w-0 items-center gap-2 rounded-lg transition hover:text-[#065F46] sm:pl-3"
                  >
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#B45309]" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#92400E]">
                        Agenda Terdekat
                      </p>
                      <p className="truncate text-xs font-semibold text-[#1C1917] group-hover:text-[#065F46]">
                        {upcomingEvent.judul}
                      </p>
                    </div>
                  </Link>
                ) : (
                  <div className="flex items-center gap-2.5 sm:pl-3">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#065F46]" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#065F46]">
                        Periode Aktif
                      </p>
                      <p className="truncate text-xs font-semibold text-[#1C1917]">
                        {activePeriode}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
            </div>
          </ParallaxLayer>
        </div>
      </section>

      {/* 2. Strip 5 Statistik Terpadu (Tenang, Serasi Palet Krem–Hijau–Emas) */}
      <section aria-label="Statistik Singkat OSIM MAKN Ende" className="-mt-6 pb-14 sm:-mt-8 sm:pb-16">
        <ScrollReveal className="container-osim relative z-10">
          <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-[#E7DFCE] bg-[#FFFDF8] shadow-sm sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-[#E7DFCE]">
            <Link
              href="/struktur-osim"
              className="flex items-center gap-3 border-b border-r border-[#E7DFCE] p-4 transition-colors hover:bg-[#FBF9F2] lg:border-b-0 lg:border-r-0 lg:p-5"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6F4EE] text-[#065F46]">
                <BadgeCheck className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="font-heading text-lg font-bold leading-tight tabular-nums text-[#1C1917]">
                  {totalBidang}
                </p>
                <p className="truncate text-xs font-medium text-[#57534E]">Seksi Bidang</p>
              </div>
            </Link>

            <Link
              href="/kegiatan"
              className="flex items-center gap-3 border-b border-[#E7DFCE] p-4 transition-colors hover:bg-[#FBF9F2] sm:border-r lg:border-b-0 lg:border-r-0 lg:p-5"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6F4EE] text-[#065F46]">
                <CalendarDays className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="font-heading text-lg font-bold leading-tight tabular-nums text-[#1C1917]">
                  {totalKegiatanPublik}
                </p>
                <p className="truncate text-xs font-medium text-[#57534E]">Program Kerja</p>
              </div>
            </Link>

            <Link
              href="/galeri"
              className="flex items-center gap-3 border-b border-r border-[#E7DFCE] p-4 transition-colors hover:bg-[#FBF9F2] sm:border-r-0 lg:border-b-0 lg:p-5"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#92400E]">
                <Images className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="font-heading text-lg font-bold leading-tight tabular-nums text-[#1C1917]">
                  {totalGaleri}
                </p>
                <p className="truncate text-xs font-medium text-[#57534E]">Dokumentasi</p>
              </div>
            </Link>

            <Link
              href="/aspirasi"
              className="flex items-center gap-3 border-b border-[#E7DFCE] p-4 transition-colors hover:bg-[#FBF9F2] sm:border-b-0 sm:border-r lg:border-r-0 lg:p-5"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#92400E]">
                <HeartHandshake className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="font-heading text-lg font-bold leading-tight tabular-nums text-[#1C1917]">
                  {aspirasiPct}%
                </p>
                <p className="truncate text-xs font-medium text-[#57534E]">Aspirasi Direspon</p>
              </div>
            </Link>

            <Link
              href="/struktur-osim"
              className="col-span-2 flex items-center gap-3 p-4 transition-colors hover:bg-[#FBF9F2] sm:col-span-1 lg:p-5"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6F4EE] text-[#065F46]">
                <Users className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="font-heading text-lg font-bold leading-tight tabular-nums text-[#1C1917]">
                  {totalPengurus}
                </p>
                <p className="truncate text-xs font-medium text-[#57534E]">
                  Pengurus {activePeriode}
                </p>
              </div>
            </Link>
          </div>
        </ScrollReveal>
      </section>

      {/* 3. Lima Seksi Bidang OSIM (dengan jumlah pengurus riil dari database) */}
      <section className="border-y border-[#E7DFCE] bg-[#FFFDF8] py-14 sm:py-16">
        <ScrollReveal className="container-osim flex flex-col gap-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-1">
              <h2 className="font-heading text-2xl font-bold text-[#1C1917] sm:text-[32px]">
                5 Seksi Bidang OSIM MAKN Ende
              </h2>
              <p className="text-sm text-[#57534E] sm:text-base">
                Lima pilar kerja yang bersinergi menghadirkan kegiatan bermanfaat bagi seluruh siswa.
              </p>
            </div>
            <Link
              href="/struktur-osim"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#065F46] hover:text-[#064E3B]"
            >
              <span>Lihat Struktur Pengurus</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {SEKBID_LIST.map((sekbid, idx) => {
              const Icon = sekbid.icon;
              const memberCount = sekbidMemberCounts.get(sekbid.bidangKey) ?? 0;
              return (
                <ScrollReveal key={sekbid.nama} delay={idx * 70} className="h-full">
                  <Link
                    href="/struktur-osim"
                    className="group flex h-full flex-col justify-between gap-3 rounded-xl border border-[#E7DFCE] bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#065F46]/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#065F46]"
                  >
                    <div className="space-y-3">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${sekbid.iconAccent}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-heading text-base font-semibold text-[#1C1917] transition-colors group-hover:text-[#065F46]">
                          Sekbid {sekbid.nama}
                        </h3>
                        <p className="text-xs leading-relaxed text-[#57534E]">{sekbid.ringkas}</p>
                      </div>
                    </div>
                    <p className="border-t border-[#F3EEE1] pt-2.5 text-[11px] font-semibold tabular-nums text-[#065F46]">
                      {memberCount} pengurus →
                    </p>
                  </Link>
                </ScrollReveal>
              );
            })}
          </div>
        </ScrollReveal>
      </section>

      {/* 4. Program Kerja Unggulan */}
      <section className="py-14 sm:py-16">
        <ScrollReveal className="container-osim flex flex-col gap-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-1">
              <h2 className="font-heading text-2xl font-bold text-[#1C1917] sm:text-[32px]">
                Program Kerja Unggulan
              </h2>
              <p className="text-sm text-[#57534E] sm:text-base">
                Inisiatif strategis lintas seksi bidang untuk mencetak pelajar berakhlak mulia dan
                terampil.
              </p>
            </div>
            <Link
              href="/kegiatan"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#065F46] hover:text-[#064E3B]"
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
            <div className="grid grid-cols-2 items-stretch gap-3 sm:gap-5 md:grid-cols-3">
              {featuredKegiatan.map((item, idx) => (
                <ScrollReveal key={item.id_kegiatan} delay={idx * 80} className="h-full">
                  <ActivityCard item={item} />
                </ScrollReveal>
              ))}
            </div>
          )}
        </ScrollReveal>
      </section>

      {/* 5. Berita & Pengumuman */}
      {featuredNews && (
        <section className="border-y border-[#E7DFCE] bg-[#FFFDF8] py-14 sm:py-20">
          <ScrollReveal className="container-osim flex flex-col gap-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="space-y-1">
                <h2 className="font-heading text-2xl font-bold text-[#1C1917] sm:text-[32px]">
                  Berita &amp; Pengumuman
                </h2>
                <p className="text-sm text-[#57534E] sm:text-base">
                  Kabar kegiatan terbaru, liputan acara, dan informasi resmi dari pengurus OSIM.
                </p>
              </div>
              <Link
                href="/kegiatan"
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#065F46] hover:text-[#064E3B]"
              >
                <span>Arsip Kegiatan</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
              <article className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#E7DFCE] bg-white shadow-sm lg:col-span-7">
                <div>
                  <div className="aspect-video overflow-hidden bg-[#E6F4EE]">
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
                      <span className="text-xs font-medium text-[#57534E] tabular-nums">
                        {formatDateId(featuredNews.tanggal_kegiatan)}
                      </span>
                    </div>
                    <h3 className="font-heading text-xl font-bold leading-snug text-[#1C1917] text-balance sm:text-2xl">
                      {featuredNews.judul}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#57534E] sm:text-base">
                      {makeExcerpt(featuredNews.isi, 180)}
                    </p>
                  </div>
                </div>
                <footer className="flex items-center justify-between border-t border-[#E7DFCE] px-6 py-4">
                  <Link
                    href={`/kegiatan/${featuredNews.id_kegiatan}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#065F46] hover:text-[#064E3B]"
                  >
                    <span>Baca Selengkapnya</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <span className="text-xs font-medium text-[#57534E]">
                    Oleh {featuredNews.user.nama}
                  </span>
                </footer>
              </article>

              <div className="flex flex-col justify-between gap-4 lg:col-span-5">
                {secondaryNews.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#D6CEBC] bg-[#FBF9F2] p-8 text-center">
                    <p className="font-heading text-base font-semibold text-[#1C1917]">
                      Lihat semua kegiatan &amp; galeri
                    </p>
                    <p className="mt-1 text-sm text-[#57534E]">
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
                      className="flex flex-1 flex-col justify-between gap-2 rounded-xl border border-[#E7DFCE] bg-[#FBF9F2] p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#065F46] hover:bg-white hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#065F46]"
                    >
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <StatusKegiatanBadge status={item.status} />
                          <span className="text-xs font-medium text-[#57534E] tabular-nums">
                            {formatDateId(item.tanggal_kegiatan)}
                          </span>
                        </div>
                        <h3 className="line-clamp-2 font-heading text-base font-semibold text-[#1C1917]">
                          {item.judul}
                        </h3>
                      </div>
                      <p className="line-clamp-2 text-sm text-[#57534E]">
                        {makeExcerpt(item.isi, 110)}
                      </p>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </ScrollReveal>
        </section>
      )}

      {/* 6. Cuplikan Galeri */}
      <section className="py-14 sm:py-16">
        <ScrollReveal className="container-osim flex flex-col gap-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-1">
              <h2 className="font-heading text-2xl font-bold text-[#1C1917] sm:text-[32px]">
                Cuplikan Galeri
              </h2>
              <p className="text-sm text-[#57534E] sm:text-base">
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
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
              {latestGaleri.map((photo, idx) => (
                <ScrollReveal key={photo.id_galeri} delay={idx * 60}>
                  <Link
                    href="/galeri"
                    className="group relative block aspect-[4/3] overflow-hidden rounded-xl border border-[#E7DFCE] bg-[#E6F4EE] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#065F46]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.foto}
                      alt={photo.judul}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/10 to-transparent" />
                    <p className="absolute inset-x-0 bottom-0 truncate px-2.5 py-2 text-xs font-semibold text-white sm:px-4 sm:py-3.5 sm:text-sm">
                      {photo.judul}
                    </p>
                  </Link>
                </ScrollReveal>
              ))}
            </div>
          )}
        </ScrollReveal>
      </section>

      {/* 7. Student Aspiration Banner (Deep Emerald + Ornamen Bintang Emas) */}
      <section className="pb-14 pt-4 sm:pb-20 sm:pt-6">
        <ScrollReveal className="container-osim">
          <div className="relative overflow-hidden rounded-2xl border border-[#065F46] bg-gradient-to-r from-[#064E3B] via-[#065F46] to-[#0F766E] p-8 text-white shadow-lg sm:p-12 lg:p-16">
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full text-[#FEF3C7] opacity-10"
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
                <p className="text-sm leading-relaxed text-[#E6F4EE] sm:text-base">
                  Sampaikan aspirasi, usulan program kerja, maupun saran perbaikan fasilitas sekolah
                  secara terbuka demi kemajuan MAKN Ende.
                </p>
              </div>
              <div className="shrink-0">
                <Link
                  href="/aspirasi"
                  className="btn-amber rounded-xl px-7 py-3.5 shadow-md focus-visible:ring-white focus-visible:ring-offset-[#065F46]"
                >
                  <Send className="h-4 w-4" />
                  <span>Kirim Aspirasi Sekarang</span>
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </PublicShell>
  );
}
