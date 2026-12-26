import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { AspirasiManager, type AspirasiAdminRow } from "@/app/dashboard/aspirasi/AspirasiManager";

export const dynamic = "force-dynamic";

export default async function DashboardAspirasiPage() {
  const [session, rows] = await Promise.all([
    getSession(),
    prisma.aspirasi.findMany({
      orderBy: { created_at: "desc" },
      include: {
        pengirim: { select: { id_user: true, nama: true, kelas: true, username: true } },
        penanggap: { select: { id_user: true, nama: true, role: true } },
      },
    }),
  ]);

  if (!session) return null;

  const initialItems: AspirasiAdminRow[] = rows.map((row) => ({
    ...row,
    created_at: row.created_at.toISOString(),
    tanggal_tanggapan: row.tanggal_tanggapan ? row.tanggal_tanggapan.toISOString() : null,
  }));

  return <AspirasiManager initialItems={initialItems} currentRole={session.role} />;
}
