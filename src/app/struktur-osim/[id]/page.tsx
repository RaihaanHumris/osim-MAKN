import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Briefcase,
  CalendarDays,
  ChevronRight,
  GraduationCap,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { parsePositiveInt } from "@/lib/auth-rules";
import { getInitials } from "@/lib/format";
import { PublicShell } from "@/components/PublicShell";
import { ActivityCard } from "@/components/ActivityCard";

export const dynamic = "force-dynamic";

export default async function DetailAnggotaOsimPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: rawId } = await params;
  const id = parsePositiveInt(rawId);
  if (!id) notFound();

  const member = await prisma.user.findUnique({
    where: { id_user: id },
    select: {
      id_user: true,
      nama: true,
      kelas: true,
      periode: true,
      foto_profil: true,
      jabatan: {
        select: {
          id_jabatan: true,
          nama_jabatan: true,
          bidang: true,
          deskripsi: true,
        },
      },
      kegiatan: {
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
      },
    },
  });

  if (!member || !member.jabatan) {
    notFound();
  }

  const isBph = member.jabatan.bidang.trim().toLowerCase() === "bph";
  const backHref = `/struktur-osim?periode=${encodeURIComponent(member.periode)}`;

  return (
    <PublicShell>
      <div className="container-osim py-8 sm:py-12">
        {/* Breadcrumb penanda halaman */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-sm text-[#64748B]"
          >
            <Link href={backHref} className="font-medium transition-colors hover:text-[#065F46]">
              struktur-osim
            </Link>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#94A3B8]" aria-hidden="true" />
            <span className="font-semibold text-[#0F172A]">detail anggota osim</span>
          </nav>

          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#475569] transition-colors hover:text-[#065F46]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali</span>
          </Link>
        </div>

        {/* Kartu Profil Utama */}
        <article className="mt-6 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
          <div
            className={`h-28 w-full sm:h-36 ${
              isBph
                ? "bg-gradient-to-r from-[#065F46] via-[#047857] to-[#D97706]"
                : "bg-gradient-to-r from-[#065F46] to-[#10B981]"
            }`}
          />

          <div className="px-6 pb-8 sm:px-10 sm:pb-10">
            <div className="-mt-16 flex flex-col gap-5 sm:-mt-20 sm:flex-row sm:items-end sm:gap-6">
              <div className="flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-[#ECFDF5] font-heading text-4xl font-bold text-[#065F46] shadow-lg sm:h-40 sm:w-40">
                {member.foto_profil ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={member.foto_profil}
                    alt={`Foto ${member.nama}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  getInitials(member.nama)
                )}
              </div>

              <div className="min-w-0 pb-1">
                <span className="badge-pill px-3 py-0.5 text-xs">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
                  {isBph ? "Pengurus Inti" : "Seksi Bidang"} • Periode {member.periode}
                </span>
                <h1 className="mt-2 font-heading text-2xl font-bold text-[#0F172A] sm:text-3xl">
                  {member.nama}
                </h1>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#D1FAE5] px-3 py-1 text-xs font-semibold text-[#065F46]">
                    {member.jabatan.nama_jabatan}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      isBph ? "bg-[#FEF3C7] text-[#92400E]" : "bg-[#F1F5F9] text-[#475569]"
                    }`}
                  >
                    {member.jabatan.bidang}
                  </span>
                </div>
              </div>
            </div>

            {/* Detail Informasi & Keterangan */}
            <div className="mt-8 grid gap-6 md:grid-cols-12">
              <div className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 md:col-span-4">
                <h2 className="font-heading text-sm font-semibold uppercase tracking-wide text-[#64748B]">
                  Informasi Anggota
                </h2>
                <div className="space-y-3 pt-1 text-sm">
                  <div className="flex items-start gap-2.5 text-[#475569]">
                    <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
                    <div>
                      <p className="text-xs text-[#64748B]">Kelas</p>
                      <p className="font-semibold text-[#0F172A]">
                        {member.kelas || "Pengurus Madrasah"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 text-[#475569]">
                    <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-[#065F46]" />
                    <div>
                      <p className="text-xs text-[#64748B]">Jabatan &amp; Bidang</p>
                      <p className="font-semibold text-[#0F172A]">
                        {member.jabatan.nama_jabatan} ({member.jabatan.bidang})
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 md:col-span-8">
                <h2 className="font-heading text-sm font-semibold uppercase tracking-wide text-[#64748B]">
                  Keterangan &amp; Tugas Jabatan
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
                  {member.jabatan.deskripsi ||
                    `Pengurus OSIM MAKN Ende periode ${member.periode} yang berperan mendukung program kerja dan kegiatan madrasah.`}
                </p>
              </div>
            </div>
          </div>
        </article>

        {/* Kegiatan Publik yang Ditulis (jika ada) */}
        {member.kegiatan.length > 0 && (
          <section className="mt-10">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#065F46]">
                <CalendarDays className="h-5 w-5" />
              </span>
              <h2 className="font-heading text-xl font-bold text-[#0F172A]">
                Kegiatan Publik oleh {member.nama}
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {member.kegiatan.map((item) => (
                <ActivityCard key={item.id_kegiatan} item={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </PublicShell>
  );
}
