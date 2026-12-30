import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

const PERIODE = process.env.SEED_PERIODE?.trim() || "2026/2027";
const CUSTOM_PASSWORD = process.env.SEED_PASSWORD?.trim() || "";

interface MemberSeed {
  nama: string;
  username: string;
  jabatan: "Koordinator Olahraga" | "Anggota Olahraga";
}

const MEMBERS: MemberSeed[] = [
  { nama: "Fathin Fayyadh Ahmad", username: "fathin.fayyadh", jabatan: "Anggota Olahraga" },
  { nama: "Ifah Zulfairoh", username: "ifah.zulfairoh", jabatan: "Anggota Olahraga" },
  { nama: "Muhammad Hizam", username: "muhammad.hizam", jabatan: "Anggota Olahraga" },
  { nama: "Taufik Ruslan", username: "taufik.ruslan", jabatan: "Anggota Olahraga" },
  { nama: "Adinda Sarasabila", username: "adinda.sarasabila", jabatan: "Anggota Olahraga" },
  { nama: "Fauzia Nur Aziza", username: "fauzia.aziza", jabatan: "Anggota Olahraga" },
  { nama: "Safrudin Sumang", username: "safrudin.sumang", jabatan: "Anggota Olahraga" },
  { nama: "Muhaimin Mahmud", username: "muhaimin.mahmud", jabatan: "Koordinator Olahraga" },
  { nama: "Rifki Faturahman", username: "rifki.faturahman", jabatan: "Anggota Olahraga" },
  { nama: "Nurahmiyati A Haris", username: "nurahmiyati.haris", jabatan: "Anggota Olahraga" },
  { nama: "Mariani Dua", username: "mariani.dua", jabatan: "Anggota Olahraga" },
];

function generateInitialPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  let result = "Or";
  const bytes = crypto.randomBytes(8);
  for (let i = 0; i < 8; i++) {
    result += chars[bytes[i] % chars.length];
  }
  if (!/\d/.test(result)) result += String((bytes[0] % 8) + 2);
  return result;
}

async function ensureJabatan(nama_jabatan: string, bidang: string, deskripsi: string) {
  const existing = await prisma.jabatan.findFirst({
    where: { nama_jabatan: { equals: nama_jabatan, mode: "insensitive" } },
    select: { id_jabatan: true },
  });
  if (existing) return existing.id_jabatan;

  const created = await prisma.jabatan.create({
    data: { nama_jabatan, bidang, deskripsi },
    select: { id_jabatan: true },
  });
  console.log(`Jabatan dibuat: ${nama_jabatan} (id: ${created.id_jabatan})`);
  return created.id_jabatan;
}

async function main() {
  if (
    CUSTOM_PASSWORD &&
    (CUSTOM_PASSWORD.length < 8 || !/[A-Za-z]/.test(CUSTOM_PASSWORD) || !/\d/.test(CUSTOM_PASSWORD))
  ) {
    throw new Error(
      "SEED_PASSWORD harus minimal 8 karakter dan mengandung minimal 1 huruf serta 1 angka."
    );
  }

  console.log(`Menambahkan ${MEMBERS.length} pengurus Sekbid Olahraga (periode ${PERIODE})...`);

  const koordinatorId = await ensureJabatan(
    "Koordinator Olahraga",
    "Sekbid Olahraga",
    "Mengoordinasikan class meeting, kegiatan olahraga rutin, dan pengembangan minat bakat atletik siswa."
  );
  const anggotaId = await ensureJabatan(
    "Anggota Olahraga",
    "Sekbid Olahraga",
    "Membantu penyelenggaraan class meeting, latihan olahraga rutin, dan lomba minat bakat."
  );

  const createdRows: Array<{ nama: string; username: string; jabatan: string; password: string }> =
    [];
  const skippedRows: string[] = [];

  for (const m of MEMBERS) {
    const exists = await prisma.user.findUnique({
      where: { username: m.username },
      select: { id_user: true },
    });
    if (exists) {
      skippedRows.push(m.username);
      continue;
    }

    const plainPassword = CUSTOM_PASSWORD || generateInitialPassword();
    const passwordHash = await bcrypt.hash(plainPassword, 10);

    await prisma.user.create({
      data: {
        nama: m.nama,
        username: m.username,
        password: passwordHash,
        kelas: null,
        periode: PERIODE,
        role: Role.pengurus,
        id_jabatan: m.jabatan === "Koordinator Olahraga" ? koordinatorId : anggotaId,
      },
    });

    createdRows.push({
      nama: m.nama,
      username: m.username,
      jabatan: m.jabatan,
      password: plainPassword,
    });
  }

  console.log(
    `\nSelesai! Ditambahkan: ${createdRows.length}, dilewati (sudah ada): ${skippedRows.length}.`
  );

  if (createdRows.length > 0) {
    console.log(
      "\nDaftar akun baru (simpan & minta masing-masing segera ganti password setelah login):"
    );
    console.table(createdRows);
  }
  if (skippedRows.length > 0) {
    console.log("Username dilewati karena sudah terdaftar:", skippedRows.join(", "));
  }
}

main()
  .catch((err) => {
    console.error("Gagal menambahkan pengurus Sekbid Olahraga:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
