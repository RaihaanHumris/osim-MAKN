import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import type { KategoriKegiatan, StatusKegiatan } from "@prisma/client";
import { KategoriBadge, StatusKegiatanBadge } from "@/components/StatusBadges";
import { formatDateId } from "@/lib/format";

export interface ActivityCardItem {
  id_kegiatan: number;
  judul: string;
  tanggal_kegiatan: string | Date;
  kategori_kegiatan: KategoriKegiatan;
  lokasi: string;
  thumbnail: string;
  status: StatusKegiatan;
}

/** Mengikuti komponen card-elevated pada desain Stitch OSIM MAKN Ende */
export function ActivityCard({
  item,
  compact = false,
}: {
  item: ActivityCardItem;
  compact?: boolean;
}) {
  return (
    <Link
      href={`/kegiatan/${item.id_kegiatan}`}
      className={`group flex h-full flex-col overflow-hidden border border-[#E7DFCE] bg-[#FFFDF8] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#059669] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] ${
        compact ? "rounded-xl" : "rounded-xl sm:rounded-2xl"
      }`}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-[#F1F5F9]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.thumbnail}
          alt={item.judul}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      <div
        className={`flex flex-1 flex-col justify-between ${
          compact ? "gap-2.5 p-3" : "gap-2.5 p-3 sm:gap-4 sm:p-6"
        }`}
      >
        <div className={compact ? "flex flex-col gap-1.5" : "flex flex-col gap-1.5 sm:gap-2.5"}>
          <div
            className={`flex flex-wrap items-center ${
              compact ? "gap-1" : "gap-1 sm:justify-between sm:gap-2"
            }`}
          >
            <KategoriBadge
              kategori={item.kategori_kegiatan}
              className={compact ? "px-1.5 py-0 text-[10px]" : "px-1.5 py-0 text-[10px] sm:px-2.5 sm:py-0.5 sm:text-xs"}
            />
            <StatusKegiatanBadge
              status={item.status}
              className={compact ? "px-1.5 py-0 text-[10px]" : "px-1.5 py-0 text-[10px] sm:px-2.5 sm:py-0.5 sm:text-xs"}
            />
          </div>
          <h3
            className={`line-clamp-2 font-heading font-semibold leading-snug text-[#0F172A] transition-colors group-hover:text-[#065F46] ${
              compact ? "text-xs" : "text-xs sm:text-lg"
            }`}
          >
            {item.judul}
          </h3>
          <p
            className={`flex items-center gap-1 text-[#475569] ${
              compact ? "text-[11px]" : "text-[11px] sm:gap-1.5 sm:text-sm"
            }`}
          >
            <MapPin
              className={`shrink-0 text-[#D97706] ${
                compact ? "h-3 w-3" : "h-3 w-3 sm:h-4 sm:w-4"
              }`}
            />
            <span className="line-clamp-1">{item.lokasi}</span>
          </p>
        </div>

        <div
          className={`flex items-center border-t border-[#E2E8F0] font-medium text-[#64748B] ${
            compact
              ? "gap-1 pt-2 text-[10px]"
              : "gap-1 pt-2 text-[10px] sm:gap-2 sm:pt-3 sm:text-xs"
          }`}
        >
          <CalendarDays
            className={`shrink-0 text-[#065F46] ${
              compact ? "h-3 w-3" : "h-3 w-3 sm:h-4 sm:w-4"
            }`}
          />
          <span className="truncate tabular-nums">{formatDateId(item.tanggal_kegiatan)}</span>
        </div>
      </div>
    </Link>
  );
}
