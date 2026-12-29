import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Award,
  Briefcase,
  CalendarDays,
  ChevronRight,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  Printer,
  Sparkles,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { parsePositiveInt } from "@/lib/auth-rules";
import { getInitials } from "@/lib/format";
import { PublicShell } from "@/components/PublicShell";
import { ActivityCard } from "@/components/ActivityCard";
import { PortofolioManager } from "@/components/PortofolioManager";

export const dynamic = "force-dynamic";

const PORTO_META: Record<string, { label: string; className: string; icon: typeof Award }> = {
  prestasi: { label: "Prestasi", className: "bg-[#FEF3C7] text-[#92400E]", icon: Award },
  proyek: { label: "Proyek", className: "bg-[#DBEAFE] text-[#1E40AF]", icon: FolderKanban },
  kepanitiaan: { label: "Kepanitiaan", className: "bg-[#D1FAE5] text-[#065F46]", icon: Users },
  organisasi: { label: "Organisasi", className: "bg-[#ECFDF5] text-[#065F46]", icon: Users },
  karya: { label: "Karya", className: "bg-[#F1F5F9] text-[#475569]", icon: Sparkles },
};

export default async function DetailAnggotaOsimPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: rawId } = await params;
  const id = parsePositiveInt(rawId);
  if (!id) notFound();

  const [session, member] = await Promise.all([
    getSession(),
    prisma.user.findUnique({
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
        portofolio: {
          orderBy: [{ tahun: "desc" }, { id_portofolio: "desc" }],
          select: {
            id_portofolio: true,
            judul: true,
            kategori: true,
            tahun: true,
            deskripsi: true,
            tautan: true,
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
    }),
  ]);

  if (!member || !member.jabatan) {
    notFound();
  }

  const isOwnerOrAdmin =
    session !== null && (session.role === "admin" || session.id_user === member.id_user);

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

          <div className="flex items-center gap-2.5">
            <Link
              href={`/struktur-osim/${member.id_user}/kartu`}
              className="btn-primary px-4 py-2 text-xs"
            >
              <Printer className="h-4 w-4" />
              <span>Cetak Kartu Anggota</span>
            </Link>
            <Link
              href={backHref}
              className="btn-secondary px-3.5 py-2 text-xs"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali</span>
            </Link>
          </div>
        </div>

        {/* Kartu Profil Utama */}
        <article className="mt-6 overflow-hidden rounded-2xl border border-[#E7DFCE] bg-[#FFFDF8] shadow-sm">
          {/* Banner Slate gelap netral + motif geometris Islami agar serasi dengan pasfoto merah/biru */}
          <div className="relative h-28 w-full overflow-hidden bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] sm:h-32">
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full text-white opacity-[0.07]"
              viewBox="0 0 400 120"
              preserveAspectRatio="xMidYMid slice"
              fill="none"
              aria-hidden="true"
            >
              <pattern id="islamic-geo-profile" width="36" height="36" patternUnits="userSpaceOnUse">
                <path
                  d="M18 0L22.5 13.5L36 18L22.5 22.5L18 36L13.5 22.5L0 18L13.5 13.5Z"
                  stroke="currentColor"
                  strokeWidth="0.9"
                />
                <circle cx="18" cy="18" r="5" stroke="currentColor" strokeWidth="0.6" />
              </pattern>
              <rect width="400" height="120" fill="url(#islamic-geo-profile)" />
            </svg>
            <div
              className={`absolute inset-x-0 bottom-0 h-1 ${
                isBph
                  ? "bg-gradient-to-r from-[#D97706] via-[#F59E0B] to-[#D97706]"
                  : "bg-gradient-to-r from-[#065F46] via-[#10B981] to-[#065F46]"
              }`}
            />
          </div>

          <div className="px-6 pb-8 sm:px-10 sm:pb-10">
            <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:gap-6 sm:text-left">
              <div className="relative z-10 -mt-16 flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-[#ECFDF5] font-heading text-4xl font-bold text-[#065F46] shadow-lg sm:-mt-20 sm:h-40 sm:w-40">
                {member.foto_profil ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={member.foto_profil}
                    alt={`Foto ${member.nama}`}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  getInitials(member.nama)
                )}
              </div>

              <div className="min-w-0 pt-1 sm:pt-4">
                <span className="badge-pill px-3 py-0.5 text-xs">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
                  {isBph ? "Pengurus Inti" : "Seksi Bidang"} • Periode {member.periode}
                </span>
                <h1 className="mt-2 font-heading text-2xl font-bold text-[#0F172A] sm:text-3xl">
                  {member.nama}
                </h1>
                <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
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

        {/* Portofolio & Prestasi */}
        <section className="mt-10">
          {isOwnerOrAdmin ? (
            <div className="card-osim p-6">
              <PortofolioManager userId={member.id_user} initialItems={member.portofolio} />
            </div>
          ) : (
            <>
              <div className="mb-4 flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#92400E]">
                  <Award className="h-5 w-5" />
                </span>
                <h2 className="font-heading text-xl font-bold text-[#0F172A]">
                  Portofolio &amp; Prestasi
                </h2>
              </div>

              {member.portofolio.length === 0 ? (
                <div className="card-osim p-6 text-center text-sm text-[#64748B]">
                  Belum ada portofolio atau prestasi yang ditambahkan oleh {member.nama}.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {member.portofolio.map((item) => {
                    const meta = PORTO_META[item.kategori] ?? PORTO_META.karya;
                    const Icon = meta.icon;
                    return (
                      <div
                        key={item.id_portofolio}
                        className="card-osim flex flex-col justify-between gap-3 p-5 transition-shadow hover:shadow-md"
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.className}`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${meta.className}`}
                              >
                                {meta.label}
                              </span>
                              <span className="text-xs font-semibold tabular-nums text-[#64748B]">
                                {item.tahun}
                              </span>
                            </div>
                            <h3 className="mt-1.5 font-heading text-base font-semibold text-[#0F172A]">
                              {item.judul}
                            </h3>
                            {item.deskripsi && (
                              <p className="mt-1 text-sm leading-relaxed text-[#475569]">
                                {item.deskripsi}
                              </p>
                            )}
                          </div>
                        </div>

                        {item.tautan && (
                          <div className="border-t border-[#E2E8F0] pt-3">
                            <a
                              href={item.tautan}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#065F46] hover:underline"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              Lihat Bukti / Tautan
                            </a>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </section>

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
