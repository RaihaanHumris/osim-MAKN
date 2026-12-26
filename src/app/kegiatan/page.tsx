import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { canViewOsimContent } from "@/lib/auth-rules";
import { PublicShell } from "@/components/PublicShell";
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
      <div className="container-osim py-10 sm:py-12">
        <div className="mb-8 max-w-2xl">
          <h1 className="font-heading text-3xl font-bold text-slate-900 sm:text-[36px]">
            Kegiatan OSIM
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Jadwal, pengumuman, dan arsip program kerja Organisasi Siswa Intra Madrasah.
            {isStaff
              ? " Sebagai pengurus/admin, Anda memiliki akses ke tab Internal OSIM."
              : ""}
          </p>
        </div>

        <KegiatanClient initialItems={initialItems} isStaff={isStaff} />
      </div>
    </PublicShell>
  );
}
