import { prisma } from "@/lib/prisma";
import { GaleriManager, type GaleriRow } from "@/app/dashboard/galeri/GaleriManager";

export const dynamic = "force-dynamic";

export default async function DashboardGaleriPage() {
  const [rows, kegiatanOptions] = await Promise.all([
    prisma.galeri.findMany({
      orderBy: { created_at: "desc" },
      include: {
        kegiatan: { select: { id_kegiatan: true, judul: true } },
        user: { select: { id_user: true, nama: true } },
      },
    }),
    prisma.kegiatan.findMany({
      orderBy: { tanggal_kegiatan: "desc" },
      select: { id_kegiatan: true, judul: true },
    }),
  ]);

  const initialItems: GaleriRow[] = rows.map((row) => ({
    ...row,
    created_at: row.created_at.toISOString(),
  }));

  return <GaleriManager initialItems={initialItems} kegiatanOptions={kegiatanOptions} />;
}
