import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { JabatanManager } from "@/app/dashboard/jabatan/JabatanManager";

export const dynamic = "force-dynamic";

export default async function DashboardJabatanPage() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    redirect("/dashboard");
  }

  const items = await prisma.jabatan.findMany({
    orderBy: [{ bidang: "asc" }, { id_jabatan: "asc" }],
    include: { _count: { select: { users: true } } },
  });

  return <JabatanManager initialItems={items} />;
}
