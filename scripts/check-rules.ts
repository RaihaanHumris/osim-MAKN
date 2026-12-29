import assert from "node:assert/strict";
import {
  canAccessDashboard,
  canLogin,
  canModifyKegiatan,
  canViewKegiatanItem,
  canViewOsimContent,
  isAdmin,
  isSafeImageUrl,
  isSafeNextPath,
  parsePositiveInt,
} from "../src/lib/auth-rules";
import { detectImageExtension } from "../src/lib/upload";
import { aspirasiCreateSchema, registerSchema } from "../src/lib/validation";

// 1. Role guards (hanya admin & pengurus yang bisa login)
assert.equal(canLogin(null), false);
assert.equal(canLogin("siswa"), false);
assert.equal(canLogin("pengurus"), true);
assert.equal(canLogin("admin"), true);
assert.equal(canViewOsimContent(null), false);
assert.equal(canViewOsimContent("siswa"), false);
assert.equal(canViewOsimContent("pengurus"), true);
assert.equal(canViewOsimContent("admin"), true);
assert.equal(canAccessDashboard("siswa"), false);
assert.equal(canAccessDashboard("pengurus"), true);
assert.equal(isAdmin("pengurus"), false);
assert.equal(isAdmin("admin"), true);

// 2. Kegiatan visibility
const osimItem = { kategori_kegiatan: "osim" as const, status: "published" as const, id_user: 2 };
const publikItem = { kategori_kegiatan: "publik" as const, status: "published" as const, id_user: 2 };
const draftItem = { kategori_kegiatan: "publik" as const, status: "draft" as const, id_user: 2 };

assert.equal(canViewKegiatanItem(null, null, publikItem), true);
assert.equal(canViewKegiatanItem(null, null, osimItem), false);
assert.equal(canViewKegiatanItem("siswa", 9, osimItem), false);
assert.equal(canViewKegiatanItem("pengurus", 3, osimItem), true);
assert.equal(canViewKegiatanItem("pengurus", 3, draftItem), false);
assert.equal(canViewKegiatanItem("pengurus", 2, draftItem), true);
assert.equal(canViewKegiatanItem("admin", 1, draftItem), true);

// 3. Kegiatan modification (hanya admin atau pembuat)
assert.equal(canModifyKegiatan("siswa", 9, publikItem, "edit"), false);
assert.equal(canModifyKegiatan("pengurus", 3, publikItem, "edit"), false);
assert.equal(canModifyKegiatan("pengurus", 2, publikItem, "edit"), true);
assert.equal(canModifyKegiatan("pengurus", 3, publikItem, "delete"), false);
assert.equal(canModifyKegiatan("pengurus", 2, publikItem, "delete"), true);
assert.equal(canModifyKegiatan("admin", 1, publikItem, "delete"), true);

// 4. Safe URL, redirect path & ID parser
assert.equal(isSafeImageUrl("/uploads/abc.png"), true);
assert.equal(isSafeImageUrl("https://example.com/foto.jpg"), true);
assert.equal(isSafeImageUrl("javascript:alert(1)"), false);
assert.equal(isSafeImageUrl("//evil.com/x.png"), false);
assert.equal(isSafeNextPath("/dashboard"), true);
assert.equal(isSafeNextPath("/aspirasi?tab=1"), true);
assert.equal(isSafeNextPath("//evil.com"), false);
assert.equal(isSafeNextPath("/\\evil.com"), false);
assert.equal(isSafeNextPath("https://evil.com"), false);
assert.equal(parsePositiveInt("42"), 42);
assert.equal(parsePositiveInt("0"), null);
assert.equal(parsePositiveInt("-5"), null);
assert.equal(parsePositiveInt("12abc"), null);

// 5. Image magic bytes
assert.equal(detectImageExtension(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0])), ".jpg");
assert.equal(
  detectImageExtension(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])),
  ".png"
);
assert.equal(
  detectImageExtension(new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50])),
  ".webp"
);
assert.equal(detectImageExtension(new Uint8Array([0x3c, 0x73, 0x76, 0x67, 0, 0, 0, 0, 0, 0, 0, 0])), null);

// 6. Zod validation
assert.equal(
  registerSchema.safeParse({
    nama: "Siswa Test",
    kelas: "X IPA 1",
    username: "siswa_test",
    password: "password123",
    confirmPassword: "beda",
  }).success,
  false
);
assert.equal(
  registerSchema.safeParse({
    nama: "Siswa Test",
    kelas: "X IPA 1",
    username: "siswa_test",
    password: "pendek",
    confirmPassword: "pendek",
  }).success,
  false
);
assert.equal(
  registerSchema.safeParse({
    nama: "Siswa Test",
    kelas: "X IPA 1",
    username: "siswa_test",
    password: "12345678",
    confirmPassword: "12345678",
  }).success,
  false
);
assert.equal(
  aspirasiCreateSchema.safeParse({
    judul: "Perbaikan fasilitas",
    pesan: "Mohon perbaikan lampu kelas X IPA 1 yang redup.",
  }).success,
  true
);

console.log("Semua assert auth-rules, upload, dan validation LOLOS.");
