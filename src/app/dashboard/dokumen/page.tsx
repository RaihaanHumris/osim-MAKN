import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { DokumenManager, type DokumenRow } from "@/app/dashboard/dokumen/DokumenManager";

export const dynamic = "force-dynamic";

export default async function DashboardDokumenPage() {
  const [session, rows] = await Promise.all([
    getSession(),
    prisma.dokumen.findMany({
      orderBy: { created_at: "desc" },
      include: { user: { select: { nama: true } } },
    }),
  ]);
  if (!session) return null;

  const initialItems: DokumenRow[] = rows.map((row) => ({
    ...row,
    created_at: row.created_at.toISOString(),
  }));

  return (
    <DokumenManager
      initialItems={initialItems}
      currentUserId={session.id_user}
      currentRole={session.role}
    />
  );
}
