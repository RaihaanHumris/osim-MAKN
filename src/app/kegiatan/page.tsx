import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { canViewOsimContent } from "@/lib/auth-rules";
import { PublicShell } from "@/components/PublicShell";
import { PageHeader } from "@/components/PageHeader";
import { KegiatanClient } from "@/app/kegiatan/KegiatanClient";

export const dynamic = "force-dynamic";

export default async function KegiatanPage() {
  const session = await getSession();
  const isStaff = canViewOsimContent(session?.role ?? null);

  const initialItems = await prisma.kegiatan.findMany({
    where: {
      kategori_kegiatan: "publik",
      status: { in: ["published", "selesai"] },
    },
    orderBy: [{ tanggal_kegiatan: "desc" }, { id_kegiatan: "desc" }],
    select: {
      id_kegiatan: true,
      judul: true,
      tanggal_kegiatan: true,
      kategori_kegiatan: true,
      lokasi: true,
      thumbnail: true,
      status: true,
    },
  });

  return (
    <PublicShell>
      <PageHeader
        badge="Program & Agenda"
        title="Program Kerja & Kegiatan"
        description={
          isStaff
            ? "Jadwal, pengumuman, dan arsip program kerja OSIM MAKN Ende. Sebagai pengurus/admin, Anda memiliki akses ke tab Internal OSIM."
            : "Jadwal, pengumuman, dan arsip program kerja Organisasi Siswa Intra Madrasah MAKN Ende."
        }
      />
      <div className="container-osim py-10 sm:py-14">
        <KegiatanClient initialItems={initialItems} isStaff={isStaff} />
      </div>
    </PublicShell>
  );
}
