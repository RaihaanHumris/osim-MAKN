import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, ChevronRight, Images, MapPin, User } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { canViewKegiatanItem, parsePositiveInt } from "@/lib/auth-rules";
import { PublicShell } from "@/components/PublicShell";
import { ShareButton } from "@/components/ShareButton";
import { KategoriBadge, StatusKegiatanBadge } from "@/components/StatusBadges";
import { formatDateId } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function KegiatanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: rawId } = await params;
  const id = parsePositiveInt(rawId);
  if (!id) notFound();

  const [session, item] = await Promise.all([
    getSession(),
    prisma.kegiatan.findUnique({
      where: { id_kegiatan: id },
      include: {
        user: { select: { nama: true, role: true } },
        galeri: {
          orderBy: { created_at: "desc" },
          select: { id_galeri: true, judul: true, foto: true },
        },
      },
    }),
  ]);

  if (!item || !canViewKegiatanItem(session?.role ?? null, session?.id_user ?? null, item)) {
    notFound();
  }

  const paragraphs = item.isi
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <PublicShell>
      <article className="container-osim py-8 sm:py-12">
        {/* Breadcrumb + Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm text-[#64748B]">
            <Link href="/" className="shrink-0 hover:text-[#065F46]">
              Beranda
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
            <Link href="/kegiatan" className="shrink-0 hover:text-[#065F46]">
              Kegiatan
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
            <span className="truncate font-medium text-[#0F172A]">{item.judul}</span>
          </nav>
          <div className="flex items-center gap-2">
            <ShareButton title={item.judul} />
            <Link
              href="/kegiatan"
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold text-[#475569] transition-colors hover:text-[#065F46]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Kembali</span>
            </Link>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-[#E7DFCE] bg-[#FFFDF8] shadow-sm">
          <div className="aspect-[16/9] max-h-[460px] w-full overflow-hidden bg-[#F1F5F9]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.thumbnail}
              alt={item.judul}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="p-6 sm:p-10">
            <div className="flex flex-wrap items-center gap-2">
              <KategoriBadge kategori={item.kategori_kegiatan} />
              <StatusKegiatanBadge status={item.status} />
            </div>

            <h1 className="mt-4 font-heading text-2xl font-bold leading-tight text-[#0F172A] text-balance sm:text-4xl">
              {item.judul}
            </h1>

            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2.5 border-y border-[#E2E8F0] py-4 text-sm text-[#475569]">
              <span className="inline-flex items-center gap-2 tabular-nums">
                <CalendarDays className="h-4 w-4 text-[#065F46]" />
                {formatDateId(item.tanggal_kegiatan)}
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#D97706]" />
                {item.lokasi}
              </span>
              <span className="inline-flex items-center gap-2">
                <User className="h-4 w-4 text-[#64748B]" />
                Ditulis oleh {item.user.nama}
              </span>
            </div>

            <div className="mt-6 max-w-prose space-y-4 text-sm leading-[1.75] text-[#475569] sm:text-base">
              {paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>

        {/* Dokumentasi Terkait */}
        <section className="mt-10">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#065F46]">
              <Images className="h-5 w-5" />
            </span>
            <h2 className="font-heading text-xl font-bold text-[#0F172A]">
              Dokumentasi Terkait
            </h2>
          </div>

          {item.galeri.length === 0 ? (
            <div className="card-osim mt-4 p-6 text-center text-sm text-[#64748B]">
              Belum ada foto dokumentasi yang ditautkan pada kegiatan ini.
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {item.galeri.map((photo) => (
                <Link
                  key={photo.id_galeri}
                  href={`/galeri?kegiatan=${item.id_kegiatan}`}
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
                  <p className="absolute inset-x-0 bottom-0 truncate px-4 py-3 text-sm font-semibold text-white">
                    {photo.judul}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </article>
    </PublicShell>
  );
}
