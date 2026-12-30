import type { KategoriKegiatan, Role, StatusAspirasi, StatusKegiatan } from "@prisma/client";

/** Zona waktu aplikasi — WITA Ende, NTT (Asia/Makassar, UTC+8). */
export const APP_TIMEZONE = "Asia/Makassar";

export function formatDateId(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: APP_TIMEZONE,
  }).format(date);
}

export function formatDateTimeId(value: string | Date | null): string {
  if (!value) return "-";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "-";
  const formatted = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: APP_TIMEZONE,
  }).format(date);
  return `${formatted} WITA`;
}

export function toDateInputValue(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "OS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export const KATEGORI_BADGE: Record<KategoriKegiatan, { label: string; className: string }> = {
  publik: { label: "Publik", className: "bg-[#DBEAFE] text-[#1E40AF] border-transparent" },
  osim: { label: "Internal OSIM", className: "bg-[#FEF3C7] text-[#92400E] border-transparent" },
};

export const STATUS_KEGIATAN_BADGE: Record<StatusKegiatan, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-[#F1F5F9] text-[#475569] border-transparent" },
  published: { label: "Sedang Berjalan", className: "bg-[#D1FAE5] text-[#065F46] border-transparent" },
  selesai: { label: "Selesai", className: "bg-[#ECFDF5] text-[#065F46] border-emerald-200" },
};

export const STATUS_ASPIRASI_BADGE: Record<StatusAspirasi, { label: string; className: string }> = {
  menunggu: { label: "Menunggu", className: "bg-[#FEF3C7] text-[#92400E] border-transparent" },
  diproses: { label: "Diproses", className: "bg-[#DBEAFE] text-[#1E40AF] border-transparent" },
  selesai: { label: "Selesai", className: "bg-[#D1FAE5] text-[#065F46] border-transparent" },
  ditolak: { label: "Ditolak", className: "bg-red-100 text-red-800 border-transparent" },
};

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Admin",
  pengurus: "Pengurus",
  siswa: "Siswa",
};

/** Daftar kelas resmi MAKN Ende (PPLG 1–3 & DKV 1–2 untuk kelas X–XII). */
export const KELAS_GROUPS: ReadonlyArray<{ label: string; options: ReadonlyArray<string> }> = [
  {
    label: "PPLG",
    options: [
      "X PPLG 1",
      "X PPLG 2",
      "X PPLG 3",
      "XI PPLG 1",
      "XI PPLG 2",
      "XI PPLG 3",
      "XII PPLG 1",
      "XII PPLG 2",
      "XII PPLG 3",
    ],
  },
  {
    label: "DKV",
    options: [
      "X DKV 1",
      "X DKV 2",
      "XI DKV 1",
      "XI DKV 2",
      "XII DKV 1",
      "XII DKV 2",
    ],
  },
];

export const KELAS_OPTIONS: ReadonlyArray<string> = KELAS_GROUPS.flatMap((g) => g.options);
