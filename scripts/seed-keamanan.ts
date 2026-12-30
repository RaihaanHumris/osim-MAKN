import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

const PERIODE = process.env.SEED_PERIODE?.trim() || "2026/2027";
const CUSTOM_PASSWORD = process.env.SEED_PASSWORD?.trim() || "";

interface MemberSeed {
  nama: string;
  username: string;
  jabatan: "Koordinator Keamanan" | "Anggota Keamanan";
}

const MEMBERS: MemberSeed[] = [
  { nama: "Ibnu Awalludinsyah", username: "ibnu.awalludinsyah", jabatan: "Koordinator Keamanan" },
  { nama: "Wahdini Noviyanti", username: "wahdini.noviyanti", jabatan: "Anggota Keamanan" },
  { nama: "Wardatul Jannah", username: "wardatul.jannah", jabatan: "Anggota Keamanan" },
  { nama: "Farisul Fahmi", username: "farisul.fahmi", jabatan: "Anggota Keamanan" },
  { nama: "Ibrahimovic Hasan", username: "ibrahimovic.hasan", jabatan: "Anggota Keamanan" },
  { nama: "Abdi Ridho Prasong", username: "abdi.ridho", jabatan: "Anggota Keamanan" },
  { nama: "Zamir Nasril", username: "zamir.nasril", jabatan: "Anggota Keamanan" },
  { nama: "Fadly Alfachry", username: "fadly.alfachry", jabatan: "Anggota Keamanan" },
  { nama: "Hafidzah Fitri Yasumah", username: "hafidzah.fitri", jabatan: "Anggota Keamanan" },
  { nama: "Syifa Khalida", username: "syifa.khalida", jabatan: "Anggota Keamanan" },
  { nama: "Asruri Anjani", username: "asruri.anjani", jabatan: "Anggota Keamanan" },
  { nama: "Nida Ulhaqnursyifa", username: "nida.ulhaqnursyifa", jabatan: "Anggota Keamanan" },
];

function generateInitialPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  let result = "Km";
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

  console.log(`Menambahkan ${MEMBERS.length} pengurus Sekbid Keamanan (periode ${PERIODE})...`);

  const koordinatorId = await ensureJabatan(
    "Koordinator Keamanan",
    "Sekbid Keamanan",
    "Menjaga ketertiban, kedisiplinan, serta mendukung keamanan pelaksanaan seluruh kegiatan madrasah."
  );
  const anggotaId = await ensureJabatan(
    "Anggota Keamanan",
    "Sekbid Keamanan",
    "Membantu menjaga ketertiban, kedisiplinan, dan kelancaran keamanan selama kegiatan madrasah."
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
        id_jabatan: m.jabatan === "Koordinator Keamanan" ? koordinatorId : anggotaId,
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
    console.error("Gagal menambahkan pengurus Sekbid Keamanan:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
