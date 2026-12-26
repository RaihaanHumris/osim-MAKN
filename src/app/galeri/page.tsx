import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { canViewOsimContent } from "@/lib/auth-rules";
import { PublicShell } from "@/components/PublicShell";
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
      <div className="container-osim py-10 sm:py-12">
        <div className="mb-8 max-w-2xl">
          <h1 className="font-heading text-3xl font-bold text-slate-900 sm:text-[36px]">
            Galeri Dokumentasi
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Kumpulan foto kegiatan dan momen penting OSIM. Klik foto untuk melihat ukuran penuh.
          </p>
        </div>

        <GaleriClient
          items={items}
          kegiatanOptions={kegiatanOptions}
          initialKegiatanFilter={initialFilter}
        />
      </div>
    </PublicShell>
  );
}
