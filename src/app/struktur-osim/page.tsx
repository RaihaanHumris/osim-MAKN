import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/PublicShell";
import { PageHeader } from "@/components/PageHeader";
import { StrukturClient, type PengurusItem } from "@/app/struktur-osim/StrukturClient";

export const dynamic = "force-dynamic";

export default async function StrukturOsimPage() {
  const users = await prisma.user.findMany({
    where: { id_jabatan: { not: null } },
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
      foto_profil: u.foto_profil,
      jabatan: u.jabatan,
    }));

  return (
    <PublicShell>
      <PageHeader
        badge="Periode 2026/2027"
        title="Struktur Pengurus OSIM"
        description="Susunan pengurus aktif Organisasi Siswa Intra Madrasah berdasarkan bidang kerja dan jabatan. Klik kartu pengurus untuk membaca rincian tugas jabatan."
      />
      <div className="container-osim py-10 sm:py-14">
        <StrukturClient members={members} />
      </div>
    </PublicShell>
  );
}
