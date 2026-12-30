import { Lock } from "lucide-react";
import type { KategoriKegiatan, StatusAspirasi, StatusKegiatan } from "@prisma/client";
import {
  KATEGORI_BADGE,
  STATUS_ASPIRASI_BADGE,
  STATUS_KEGIATAN_BADGE,
} from "@/lib/format";

export function KategoriBadge({
  kategori,
  className = "",
}: {
  kategori: KategoriKegiatan;
  className?: string;
}) {
  const meta = KATEGORI_BADGE[kategori];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.className} ${className}`}
    >
      {kategori === "osim" && <Lock className="h-3 w-3 shrink-0" />}
      {meta.label}
    </span>
  );
}

export function StatusKegiatanBadge({
  status,
  className = "",
}: {
  status: StatusKegiatan;
  className?: string;
}) {
  const meta = STATUS_KEGIATAN_BADGE[status];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.className} ${className}`}
    >
      {meta.label}
    </span>
  );
}

export function StatusAspirasiBadge({ status }: { status: StatusAspirasi }) {
  const meta = STATUS_ASPIRASI_BADGE[status];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}
