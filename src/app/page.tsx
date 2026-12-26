import Link from "next/link";
import { ArrowRight, CalendarDays, Images, MessageSquarePlus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/PublicShell";
import { ActivityCard } from "@/components/ActivityCard";
import { EmptyState } from "@/components/EmptyState";

export const dynamic = "force-dynamic";

const HERO_PHOTO =
  "https://lh3.googleusercontent.com/aida/ALJJyrAWEZiv6yk29cgNLXMd9Qk_zQZF5iCOtJCxpIXnH-VsBxw7X3KjM9t1IvMXgbTsYJL2PT4hiZHn2WBnZrqK8YBHcQjqSFvqVvG5oOUhjdynHNDfUfVleqy_UtIIPn1-9nu6PV3AhIXjk1dEzJ-AWrUX1yxb7bcB-mFFunlYdsJjnvPyewhx84x2KPStNGL1uer2lli_e9z561q72-9pkAYOyK_wWDwyW0GCcK8nLazGrT9yQNUCBAFq6wwydiE";

export default async function HomePage() {
  // Sesuai UI/UX Spec 6.1:
  // 1. Highlight 3 kegiatan terbaru (kategori_kegiatan = 'publik', status = 'published')
  // 2. Cuplikan 4-6 foto galeri terbaru (sembunyikan foto yang tertaut ke kegiatan internal osim/draft)
  const [latestKegiatan, latestGaleri] = await Promise.all([
    prisma.kegiatan.findMany({
      where: {
        kategori_kegiatan: "publik",
        status: "published",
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
    prisma.galeri.findMany({
      where: {
        OR: [
          { id_kegiatan: null },
          {
            kegiatan: {
              kategori_kegiatan: "publik",
              status: { in: ["published", "selesai"] },
            },
          },
        ],
      },
      orderBy: { created_at: "desc" },
      take: 6,
      select: {
        id_galeri: true,
        judul: true,
        foto: true,
      },
    }),
  ]);

  return (
    <PublicShell>
      {/* 1. Hero Section — Judul sambutan OSIM, subjudul singkat, 2 tombol aksi */}
      <section className="border-b border-[#E2E8F0] bg-white">
        <div className="container-osim grid grid-cols-1 items-center gap-10 py-12 sm:py-16 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#059669]">
              OSIM MAKN Ende • 2026/2027
            </p>
            <h1 className="font-heading text-[28px] font-bold leading-[1.2] text-[#0F172A] sm:text-[36px]">
              Portal Resmi Organisasi Siswa Intra Madrasah
            </h1>
            <p className="max-w-lg text-sm leading-[1.6] text-[#475569] sm:text-base">
              Informasi struktur kepengurusan, jadwal kegiatan terbaru, dokumentasi foto, dan
              kotak aspirasi siswa MAKN Ende dalam satu platform.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/kegiatan" className="btn-primary px-5 py-2.5">
                Lihat Kegiatan
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/aspirasi" className="btn-outline-brand px-5 py-2.5">
                <MessageSquarePlus className="h-4 w-4" />
                Kirim Aspirasi
              </Link>
            </div>
          </div>

          <figure className="lg:col-span-6">
            <div className="aspect-[16/10] overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F1F5F9]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={HERO_PHOTO}
                alt="Kegiatan siswa MAKN Ende"
                className="h-full w-full object-cover"
              />
            </div>
          </figure>
        </div>
      </section>

      {/* 2. Highlight Kegiatan Terbaru (3 kartu, publik + published) */}
      <section className="py-12 sm:py-16">
        <div className="container-osim">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-heading text-[20px] font-semibold leading-[1.3] text-[#0F172A] sm:text-[24px]">
                Kegiatan Terbaru
              </h2>
              <p className="mt-1 text-sm text-[#475569]">
                Agenda publik yang sedang berlangsung dan akan dilaksanakan.
              </p>
            </div>
            <Link
              href="/kegiatan"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#059669] hover:text-[#047857]"
            >
              Semua Kegiatan
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6">
            {latestKegiatan.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="Belum ada kegiatan yang dipublikasikan"
                description="Kegiatan publik terbaru akan ditampilkan di sini setelah dipublikasikan pengurus."
              />
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {latestKegiatan.map((item) => (
                  <ActivityCard key={item.id_kegiatan} item={item} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. Cuplikan Galeri (grid 4-6 foto + tombol Lihat Semua Galeri) */}
      <section className="border-y border-[#E2E8F0] bg-white py-12 sm:py-16">
        <div className="container-osim">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-heading text-[20px] font-semibold leading-[1.3] text-[#0F172A] sm:text-[24px]">
                Cuplikan Galeri
              </h2>
              <p className="mt-1 text-sm text-[#475569]">
                Dokumentasi kegiatan terbaru OSIM MAKN Ende.
              </p>
            </div>
            <Link href="/galeri" className="btn-secondary text-sm">
              Lihat Semua Galeri
            </Link>
          </div>

          <div className="mt-6">
            {latestGaleri.length === 0 ? (
              <EmptyState
                icon={Images}
                title="Belum ada foto di galeri"
                description="Dokumentasi kegiatan akan muncul setelah diunggah oleh pengurus."
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {latestGaleri.map((photo) => (
                  <Link
                    key={photo.id_galeri}
                    href="/galeri"
                    className="group overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-[#F1F5F9]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.foto}
                        alt={photo.judul}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    </div>
                    <p className="truncate px-3.5 py-2.5 text-sm font-medium text-[#0F172A] group-hover:text-[#059669]">
                      {photo.judul}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. Ajakan Aspirasi (CTA Banner — Emerald lembut sesuai UI/UX Spec 6.1) */}
      <section className="py-12 sm:py-16">
        <div className="container-osim">
          <div className="flex flex-col items-start justify-between gap-5 rounded-xl border border-emerald-200 bg-[#ECFDF5] p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="max-w-xl">
              <h2 className="font-heading text-xl font-semibold text-[#0F172A] sm:text-2xl">
                Punya ide atau masukan untuk madrasah?
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                Sampaikan saran, usulan kegiatan, atau kendala fasilitas lewat Portal Aspirasi.
                Setiap aspirasi tercatat dan dapat dipantau status serta tanggapannya.
              </p>
            </div>
            <Link href="/aspirasi" className="btn-primary shrink-0 px-5 py-2.5">
              <MessageSquarePlus className="h-4 w-4" />
              Kirim Aspirasi
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
