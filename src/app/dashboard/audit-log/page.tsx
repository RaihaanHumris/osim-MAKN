import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { AuditLogClient, type AuditLogRow } from "@/app/dashboard/audit-log/AuditLogClient";

export const dynamic = "force-dynamic";

export default async function DashboardAuditLogPage() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    redirect("/dashboard");
  }

  const rows = await prisma.auditLog.findMany({
    orderBy: { created_at: "desc" },
    take: 200,
    select: {
      id_log: true,
      nama_user: true,
      role_user: true,
      aksi: true,
      modul: true,
      deskripsi: true,
      created_at: true,
    },
  });

  const initialItems: AuditLogRow[] = rows.map((r) => ({
    ...r,
    created_at: r.created_at.toISOString(),
  }));

  return <AuditLogClient initialItems={initialItems} />;
}
