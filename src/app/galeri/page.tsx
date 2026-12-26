import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { canViewOsimContent } from "@/lib/auth-rules";
import { PublicShell } from "@/components/PublicShell";
import { PageHeader } from "@/components/PageHeader";
import { GaleriClient } from "@/app/galeri/GaleriClient";

export const dynamic = "force-dynamic";

export default async function GaleriPage({
  searchParams,
}: {
  searchParams: Promise<{ kegiatan?: string }>;
}) {
  const [{ kegiatan }, session] = await Promise.all([searchParams, getSession()]);
  const isStaff = canViewOsimContent(session?.role ?? null);

  const [items, kegiatanOptions] = await Promise.all([
    prisma.galeri.findMany({
      where: isStaff
        ? {}
        : {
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
      select: {
        id_galeri: true,
        judul: true,
        foto: true,
        id_kegiatan: true,
        kegiatan: {
          select: { id_kegiatan: true, judul: true },
        },
      },
    }),
    prisma.kegiatan.findMany({
      where: isStaff
        ? {}
        : { kategori_kegiatan: "publik", status: { in: ["published", "selesai"] } },
      orderBy: { tanggal_kegiatan: "desc" },
      select: { id_kegiatan: true, judul: true },
    }),
  ]);

  const initialFilter = kegiatan && /^\d+$/.test(kegiatan) ? kegiatan : "all";

  return (
    <PublicShell>
      <PageHeader
        badge="Dokumentasi Visual"
        title="Galeri Dokumentasi"
        description="Kumpulan foto kegiatan dan momen penting OSIM MAKN Ende. Klik foto untuk melihat ukuran penuh."
      />
      <div className="container-osim py-10 sm:py-14">
        <GaleriClient
          items={items}
          kegiatanOptions={kegiatanOptions}
          initialKegiatanFilter={initialFilter}
        />
      </div>
    </PublicShell>
  );
}
