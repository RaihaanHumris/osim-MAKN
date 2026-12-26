import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/PublicShell";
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
      jabatan: u.jabatan,
    }));

  return (
    <PublicShell>
      <div className="container-osim py-10 sm:py-12">
        <div className="mb-8 max-w-2xl">
          <h1 className="font-heading text-3xl font-bold text-slate-900 sm:text-[36px]">
            Struktur Pengurus OSIM
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Susunan pengurus aktif Organisasi Siswa Intra Madrasah berdasarkan bidang kerja dan
            jabatan. Klik kartu pengurus untuk membaca rincian tugas jabatan.
          </p>
        </div>

        <StrukturClient members={members} />
      </div>
    </PublicShell>
  );
}
