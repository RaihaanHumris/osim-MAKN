import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/PublicShell";
import { PageHeader } from "@/components/PageHeader";
import { StrukturClient, type PengurusItem } from "@/app/struktur-osim/StrukturClient";

export const dynamic = "force-dynamic";

export default async function StrukturOsimPage({
  searchParams,
}: {
  searchParams: Promise<{ periode?: string }>;
}) {
  const { periode: requestedPeriode } = await searchParams;

  const periodeRows = await prisma.user.findMany({
    where: { id_jabatan: { not: null } },
    select: { periode: true },
    distinct: ["periode"],
  });

  const periodes = periodeRows
    .map((r) => r.periode)
    .sort((a, b) => b.localeCompare(a));

  const latestPeriode = periodes[0] ?? "2026/2027";
  const selectedPeriode =
    requestedPeriode && periodes.includes(requestedPeriode) ? requestedPeriode : latestPeriode;

  const users = await prisma.user.findMany({
    where: {
      id_jabatan: { not: null },
      ...(periodes.length > 0 ? { periode: selectedPeriode } : {}),
    },
    include: {
      jabatan: {
        select: {
          id_jabatan: true,
          nama_jabatan: true,
          bidang: true,
          deskripsi: true,
        },
      },
    },
    orderBy: [{ jabatan: { bidang: "asc" } }, { jabatan: { id_jabatan: "asc" } }, { nama: "asc" }],
  });

  const members: PengurusItem[] = users
    .filter((u): u is typeof u & { jabatan: NonNullable<typeof u.jabatan> } => u.jabatan !== null)
    .map((u) => ({
      id_user: u.id_user,
      nama: u.nama,
      kelas: u.kelas,
      periode: u.periode,
      foto_profil: u.foto_profil,
      jabatan: u.jabatan,
    }));

  const isArchive = selectedPeriode !== latestPeriode;

  return (
    <PublicShell>
      <PageHeader
        badge={isArchive ? `Arsip Periode ${selectedPeriode}` : `Periode ${selectedPeriode}`}
        title="Struktur Pengurus OSIM"
        description={
          isArchive
            ? `Arsip susunan pengurus OSIM MAKN Ende periode ${selectedPeriode}. Klik kartu pengurus untuk melihat profil lengkap.`
            : "Susunan pengurus aktif Organisasi Siswa Intra Madrasah berdasarkan bidang kerja dan jabatan. Klik kartu pengurus untuk melihat profil lengkap."
        }
      />
      <div className="container-osim py-10 sm:py-14">
        <StrukturClient
          members={members}
          periodes={periodes.length > 0 ? periodes : [latestPeriode]}
          selectedPeriode={selectedPeriode}
          latestPeriode={latestPeriode}
        />
      </div>
    </PublicShell>
  );
}
