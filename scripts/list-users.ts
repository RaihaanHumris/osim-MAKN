import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const filter = process.argv.slice(2).join(" ").trim();

  const users = await prisma.user.findMany({
    where: filter
      ? {
          jabatan: {
            bidang: { contains: filter, mode: "insensitive" },
          },
        }
      : undefined,
    orderBy: [{ periode: "desc" }, { id_jabatan: "asc" }, { nama: "asc" }],
    select: {
      id_user: true,
      nama: true,
      username: true,
      kelas: true,
      periode: true,
      role: true,
      jabatan: {
        select: { nama_jabatan: true, bidang: true },
      },
    },
  });

  if (users.length === 0) {
    console.log(
      filter
        ? `Tidak ada user ditemukan untuk bidang mengandung "${filter}".`
        : "Belum ada user di database."
    );
    return;
  }

  console.log(`Total user ditemukan: ${users.length}${filter ? ` (filter: "${filter}")` : ""}\n`);
  console.table(
    users.map((u) => ({
      id: u.id_user,
      nama: u.nama,
      username: u.username,
      kelas: u.kelas ?? "-",
      role: u.role,
      periode: u.periode,
      bidang: u.jabatan?.bidang ?? "-",
      jabatan: u.jabatan?.nama_jabatan ?? "-",
    }))
  );
}

main()
  .catch((err) => {
    console.error("Gagal mengambil daftar user:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
