import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { KegiatanManager, type KegiatanRow } from "@/app/dashboard/kegiatan/KegiatanManager";

export const dynamic = "force-dynamic";

export default async function DashboardKegiatanPage() {
  const [session, rows] = await Promise.all([
    getSession(),
    prisma.kegiatan.findMany({
      orderBy: [{ tanggal_kegiatan: "desc" }, { id_kegiatan: "desc" }],
      include: {
        user: { select: { id_user: true, nama: true, role: true } },
        _count: { select: { galeri: true } },
      },
    }),
  ]);

  if (!session) return null;

  const initialItems: KegiatanRow[] = rows.map((row) => ({
    ...row,
    tanggal_kegiatan: row.tanggal_kegiatan.toISOString(),
  }));

  return (
    <KegiatanManager
      initialItems={initialItems}
      currentUserId={session.id_user}
      currentRole={session.role}
    />
  );
}
