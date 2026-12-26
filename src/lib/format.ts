import type { KategoriKegiatan, Role, StatusAspirasi, StatusKegiatan } from "@prisma/client";

export function formatDateId(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatDateTimeId(value: string | Date | null): string {
  if (!value) return "-";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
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
  publik: { label: "Publik", className: "bg-[#EFF6FF] text-[#1D4ED8] border-blue-200" },
  osim: { label: "Internal OSIM", className: "bg-[#F5F3FF] text-[#6D28D9] border-violet-200" },
};

export const STATUS_KEGIATAN_BADGE: Record<StatusKegiatan, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-[#F1F5F9] text-[#475569] border-slate-200" },
  published: { label: "Published", className: "bg-[#ECFDF5] text-[#047857] border-emerald-200" },
  selesai: { label: "Selesai", className: "bg-[#E0F2FE] text-[#0369A1] border-sky-200" },
};

export const STATUS_ASPIRASI_BADGE: Record<StatusAspirasi, { label: string; className: string }> = {
  menunggu: { label: "Menunggu", className: "bg-[#FFFBEB] text-[#B45309] border-amber-200" },
  diproses: { label: "Diproses", className: "bg-[#EFF6FF] text-[#1D4ED8] border-blue-200" },
  selesai: { label: "Selesai", className: "bg-[#ECFDF5] text-[#047857] border-emerald-200" },
  ditolak: { label: "Ditolak", className: "bg-[#FEF2F2] text-[#B91C1C] border-red-200" },
};

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Admin",
  pengurus: "Pengurus",
  siswa: "Siswa",
};
