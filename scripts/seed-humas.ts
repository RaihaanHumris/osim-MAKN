import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

const PERIODE = process.env.SEED_PERIODE?.trim() || "2026/2027";
const CUSTOM_PASSWORD = process.env.SEED_PASSWORD?.trim() || "";

interface MemberSeed {
  nama: string;
  username: string;
  jabatan: "Koordinator Humas" | "Anggota Humas";
}

const MEMBERS: MemberSeed[] = [
  { nama: "Muhammad Bintang Pratama", username: "muhammad.bintang", jabatan: "Koordinator Humas" },
  { nama: "Ihsan Ali Duka", username: "ihsan.ali", jabatan: "Anggota Humas" },
  { nama: "Fahruddin Thaib", username: "fahruddin.thaib", jabatan: "Anggota Humas" },
  { nama: "Khairul Nazam Rodja", username: "khairul.nazam", jabatan: "Anggota Humas" },
  { nama: "Muhammad Ridho Nasir", username: "muhammad.ridho", jabatan: "Anggota Humas" },
  { nama: "Aulia Sahyani", username: "aulia.sahyani", jabatan: "Anggota Humas" },
  { nama: "Avia Nasrallah", username: "avia.nasrallah", jabatan: "Anggota Humas" },
  { nama: "Raditya Surahman", username: "raditya.surahman", jabatan: "Anggota Humas" },
  { nama: "Wa Khairunnisa Safira Ramadhani", username: "wa.khairunnisa", jabatan: "Anggota Humas" },
  { nama: "Zukhriatul Afifah Febrianti", username: "zukhriatul.afifah", jabatan: "Anggota Humas" },
  { nama: "Kamila Zaitunnisa", username: "kamila.zaitunnisa", jabatan: "Anggota Humas" },
];

function generateInitialPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  let result = "Hm";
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

  console.log(`Menambahkan ${MEMBERS.length} pengurus Sekbid Humas (periode ${PERIODE})...`);

  const koordinatorId = await ensureJabatan(
    "Koordinator Humas",
    "Sekbid Humas",
    "Mengelola dokumentasi, publikasi media sosial, website OSIM, dan informasi sekolah."
  );
  const anggotaId = await ensureJabatan(
    "Anggota Humas",
    "Sekbid Humas",
    "Membantu dokumentasi, pengelolaan media sosial, dan penyebaran informasi kegiatan OSIM."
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
        id_jabatan: m.jabatan === "Koordinator Humas" ? koordinatorId : anggotaId,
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
    console.error("Gagal menambahkan pengurus Sekbid Humas:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
