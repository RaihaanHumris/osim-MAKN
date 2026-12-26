import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Images, MapPin, User } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { canViewKegiatanItem, parsePositiveInt } from "@/lib/auth-rules";
import { PublicShell } from "@/components/PublicShell";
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
        <Link
          href="/kegiatan"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-[#059669]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke daftar kegiatan
        </Link>

        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="aspect-[16/9] max-h-[460px] w-full overflow-hidden bg-slate-100">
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

            <h1 className="mt-4 font-heading text-2xl font-bold leading-tight text-slate-900 sm:text-4xl">
              {item.judul}
            </h1>

            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2.5 border-y border-slate-100 py-4 text-sm text-slate-600">
              <span className="inline-flex items-center gap-2">
                <Calendar className="h-4 w-4 text-emerald-600" />
                {formatDateId(item.tanggal_kegiatan)}
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-amber-500" />
                {item.lokasi}
              </span>
              <span className="inline-flex items-center gap-2">
                <User className="h-4 w-4 text-slate-400" />
                Ditulis oleh {item.user.nama}
              </span>
            </div>

            <div className="mt-6 space-y-4 text-sm leading-[1.75] text-slate-700 sm:text-base">
              {paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>

        {/* Dokumentasi Terkait */}
        <section className="mt-10">
          <div className="flex items-center gap-2">
            <Images className="h-5 w-5 text-[#059669]" />
            <h2 className="font-heading text-xl font-semibold text-slate-900">
              Dokumentasi Terkait
            </h2>
          </div>

          {item.galeri.length === 0 ? (
            <div className="card-osim mt-4 p-6 text-center text-sm text-slate-500">
              Belum ada foto dokumentasi yang ditautkan pada kegiatan ini.
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {item.galeri.map((photo) => (
                <Link
                  key={photo.id_galeri}
                  href={`/galeri?kegiatan=${item.id_kegiatan}`}
                  className="card-osim group overflow-hidden"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.foto}
                      alt={photo.judul}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                  <p className="truncate px-3.5 py-2.5 text-sm font-medium text-slate-800">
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
