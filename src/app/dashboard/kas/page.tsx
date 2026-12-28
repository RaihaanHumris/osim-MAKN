import { prisma } from "@/lib/prisma";
import { KasManager, type KasRow } from "@/app/dashboard/kas/KasManager";

export const dynamic = "force-dynamic";

export default async function DashboardKasPage() {
  const rows = await prisma.kasTransaksi.findMany({
    orderBy: [{ tanggal: "desc" }, { id_kas: "desc" }],
    include: { user: { select: { nama: true } } },
  });

  const initialItems: KasRow[] = rows.map((row) => ({
    id_kas: row.id_kas,
    jenis: row.jenis,
    tanggal: row.tanggal.toISOString(),
    keterangan: row.keterangan,
    kategori: row.kategori,
    nominal: row.nominal,
    user: row.user,
  }));

  return <KasManager initialItems={initialItems} />;
}
