import type { Role } from "@prisma/client";

export type SessionRole = Role | null;

/** Cek apakah role boleh login ke sistem (hanya admin & pengurus) */
export function canLogin(role: SessionRole): boolean {
  return role === "admin" || role === "pengurus";
}

/** Cek apakah role boleh melihat kegiatan internal OSIM */
export function canViewOsimContent(role: SessionRole): boolean {
  return role === "admin" || role === "pengurus";
}

/** Cek apakah role boleh mengakses dashboard pengurus/admin */
export function canAccessDashboard(role: SessionRole): boolean {
  return role === "admin" || role === "pengurus";
}

/** Cek apakah role adalah admin (kelola jabatan & users) */
export function isAdmin(role: SessionRole): boolean {
  return role === "admin";
}

/** Cek apakah user tertentu boleh melihat 1 item kegiatan */
export function canViewKegiatanItem(
  role: SessionRole,
  userId: number | null,
  item: { kategori_kegiatan: "publik" | "osim"; status: "draft" | "published" | "selesai"; id_user: number }
): boolean {
  if (role === "admin") return true;
  if (item.status === "draft") {
    return role === "pengurus" && userId !== null && item.id_user === userId;
  }
  if (item.kategori_kegiatan === "osim") {
    return role === "pengurus";
  }
  return true;
}

/** Cek apakah user boleh mengedit atau menghapus kegiatan tertentu (hanya admin atau pembuat) */
export function canModifyKegiatan(
  role: SessionRole,
  userId: number | null,
  item: { id_user: number },
  _action: "edit" | "delete"
): boolean {
  void _action;
  if (role === "admin") return true;
  if (role !== "pengurus" || userId === null) return false;
  return item.id_user === userId;
}

/** Validasi path redirect internal agar kebal terhadap open redirect (//, /\, dll.) */
export function isSafeNextPath(value: string | null | undefined): boolean {
  if (!value) return false;
  if (!value.startsWith("/")) return false;
  if (value.startsWith("//") || value.startsWith("/\\") || value.includes("\\")) return false;
  try {
    const parsed = new URL(value, "http://local.invalid");
    return parsed.origin === "http://local.invalid" && parsed.pathname.startsWith("/");
  } catch {
    return false;
  }
}

/** Cek apakah URL gambar aman (path relatif lokal atau https/http) */
export function isSafeImageUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/** Sanitasi error kode Prisma untuk respons API */
export function parsePositiveInt(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const num = Number(raw);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}
