import { z } from "zod";
import { isSafeImageUrl } from "@/lib/auth-rules";

const safeImageSchema = z
  .string()
  .trim()
  .min(1, "Gambar wajib diisi.")
  .max(255, "Path/URL gambar maksimal 255 karakter.")
  .refine(isSafeImageUrl, "URL gambar harus berupa path lokal (/...) atau http/https.");

export const loginSchema = z.object({
  username: z.string().trim().min(3, "Username minimal 3 karakter.").max(50),
  password: z.string().min(1, "Password wajib diisi.").max(100),
});

const strongPasswordSchema = z
  .string()
  .min(8, "Password minimal 8 karakter.")
  .max(100, "Password maksimal 100 karakter.")
  .regex(/[A-Za-z]/, "Password harus mengandung minimal 1 huruf.")
  .regex(/\d/, "Password harus mengandung minimal 1 angka.");

export const registerSchema = z
  .object({
    nama: z.string().trim().min(2, "Nama minimal 2 karakter.").max(100),
    kelas: z.string().trim().min(1, "Kelas wajib diisi.").max(20),
    username: z
      .string()
      .trim()
      .min(3, "Username minimal 3 karakter.")
      .max(50)
      .regex(/^[a-zA-Z0-9._-]+$/, "Username hanya boleh huruf, angka, titik, garis bawah, atau strip."),
    password: strongPasswordSchema,
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Konfirmasi password tidak cocok.",
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Password saat ini wajib diisi."),
    newPassword: strongPasswordSchema,
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Konfirmasi password baru tidak cocok.",
  });

export const profileUpdateSchema = z.object({
  nama: z.string().trim().min(2, "Nama minimal 2 karakter.").max(100, "Nama maksimal 100 karakter."),
  username: z
    .string()
    .trim()
    .min(3, "Username minimal 3 karakter.")
    .max(50, "Username maksimal 50 karakter.")
    .regex(
      /^[a-zA-Z0-9._-]+$/,
      "Username hanya boleh huruf, angka, titik, garis bawah, atau strip."
    ),
});

export const jabatanSchema = z.object({
  nama_jabatan: z.string().trim().min(2, "Nama jabatan minimal 2 karakter.").max(100),
  bidang: z.string().trim().min(2, "Bidang minimal 2 karakter.").max(100),
  deskripsi: z.string().trim().max(2000).optional().nullable(),
});

export const DEFAULT_PERIODE = "2026/2027";

const periodeSchema = z
  .string()
  .trim()
  .regex(/^\d{4}\/\d{4}$/, "Format periode harus YYYY/YYYY (contoh: 2025/2026).")
  .default(DEFAULT_PERIODE);

export const userCreateSchema = z.object({
  nama: z.string().trim().min(2, "Nama minimal 2 karakter.").max(100),
  username: z
    .string()
    .trim()
    .min(3, "Username minimal 3 karakter.")
    .max(50)
    .regex(/^[a-zA-Z0-9._-]+$/, "Username hanya boleh huruf, angka, titik, garis bawah, atau strip."),
  password: strongPasswordSchema,
  kelas: z.string().trim().max(20).optional().nullable(),
  periode: periodeSchema,
  role: z.enum(["admin", "pengurus"]),
  id_jabatan: z.number().int().positive().optional().nullable(),
});

export const userUpdateSchema = z.object({
  nama: z.string().trim().min(2, "Nama minimal 2 karakter.").max(100),
  username: z
    .string()
    .trim()
    .min(3, "Username minimal 3 karakter.")
    .max(50)
    .regex(/^[a-zA-Z0-9._-]+$/, "Username hanya boleh huruf, angka, titik, garis bawah, atau strip."),
  password: strongPasswordSchema.optional().or(z.literal("")),
  kelas: z.string().trim().max(20).optional().nullable(),
  periode: periodeSchema,
  role: z.enum(["admin", "pengurus"]),
  id_jabatan: z.number().int().positive().optional().nullable(),
});

export const kegiatanSchema = z.object({
  judul: z.string().trim().min(3, "Judul minimal 3 karakter.").max(150),
  isi: z.string().trim().min(10, "Isi kegiatan minimal 10 karakter.").max(20000),
  tanggal_kegiatan: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD."),
  kategori_kegiatan: z.enum(["publik", "osim"]),
  lokasi: z.string().trim().min(2, "Lokasi minimal 2 karakter.").max(150),
  thumbnail: safeImageSchema,
  status: z.enum(["draft", "published", "selesai"]),
});

export const galeriSchema = z.object({
  judul: z.string().trim().min(2, "Judul foto minimal 2 karakter.").max(150),
  foto: safeImageSchema,
  id_kegiatan: z.number().int().positive().optional().nullable(),
});

export const aspirasiCreateSchema = z.object({
  judul: z.string().trim().min(3, "Judul aspirasi minimal 3 karakter.").max(150),
  pesan: z.string().trim().min(10, "Pesan aspirasi minimal 10 karakter.").max(5000),
});

export const aspirasiPublikSchema = z.object({
  nama_pengirim: z.string().trim().max(100).optional().nullable(),
  kelas_pengirim: z.string().trim().max(30).optional().nullable(),
  judul: z.string().trim().min(3, "Judul aspirasi minimal 3 karakter.").max(150),
  pesan: z.string().trim().min(10, "Pesan aspirasi minimal 10 karakter.").max(5000),
  website: z.string().optional(), // honeypot anti-spam
});

export const kasCreateSchema = z.object({
  jenis: z.enum(["masuk", "keluar"]),
  tanggal: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD."),
  keterangan: z.string().trim().min(3, "Keterangan minimal 3 karakter.").max(200),
  kategori: z.string().trim().min(2, "Kategori wajib diisi.").max(80),
  nominal: z.coerce
    .number()
    .int("Nominal harus berupa angka bulat.")
    .positive("Nominal harus lebih dari 0.")
    .max(1000000000, "Nominal terlalu besar."),
});

function isSafeExternalUrl(value: string): boolean {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export const portofolioSchema = z.object({
  id_user: z.number().int().positive().optional(),
  judul: z.string().trim().min(3, "Judul minimal 3 karakter.").max(150),
  kategori: z.enum(["prestasi", "proyek", "kepanitiaan", "organisasi", "karya"]),
  tahun: z
    .string()
    .trim()
    .min(4, "Tahun wajib diisi (contoh: 2026).")
    .max(20),
  deskripsi: z.string().trim().max(2000).optional().nullable(),
  tautan: z
    .string()
    .trim()
    .max(255, "Tautan maksimal 255 karakter.")
    .refine(isSafeExternalUrl, "Tautan harus diawali http:// atau https://.")
    .optional()
    .nullable(),
});

export const aspirasiRespondSchema = z.object({
  status: z.enum(["menunggu", "diproses", "selesai", "ditolak"]),
  tanggapan: z.string().trim().min(3, "Tanggapan minimal 3 karakter.").max(5000),
});

export const chatMessageSchema = z.object({
  isi: z
    .string()
    .trim()
    .min(1, "Pesan tidak boleh kosong.")
    .max(1000, "Pesan maksimal 1000 karakter."),
});

export const chatDmCreateSchema = z.object({
  target_user_id: z.number().int().positive("Tujuan pesan tidak valid."),
});

export function firstZodError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Input tidak valid.";
}
