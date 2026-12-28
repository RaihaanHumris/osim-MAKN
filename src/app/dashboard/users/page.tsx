import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { UsersManager } from "@/app/dashboard/users/UsersManager";

export const dynamic = "force-dynamic";

export default async function DashboardUsersPage() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    redirect("/dashboard");
  }

  const [users, jabatanOptions] = await Promise.all([
    prisma.user.findMany({
      orderBy: [{ periode: "desc" }, { role: "asc" }, { nama: "asc" }],
      select: {
        id_user: true,
        id_jabatan: true,
        nama: true,
        username: true,
        kelas: true,
        periode: true,
        foto_profil: true,
        role: true,
        jabatan: { select: { id_jabatan: true, nama_jabatan: true, bidang: true } },
      },
    }),
    prisma.jabatan.findMany({
      orderBy: [{ bidang: "asc" }, { nama_jabatan: "asc" }],
      select: { id_jabatan: true, nama_jabatan: true, bidang: true },
    }),
  ]);

  return (
    <UsersManager
      initialItems={users}
      jabatanOptions={jabatanOptions}
      currentUserId={session.id_user}
    />
  );
}
