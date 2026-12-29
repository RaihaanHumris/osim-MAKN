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
export function ActivityCard({ item }: { item: ActivityCardItem }) {
  return (
    <Link
      href={`/kegiatan/${item.id_kegiatan}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E7DFCE] bg-[#FFFDF8] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#059669] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-[#F1F5F9]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.thumbnail}
          alt={item.judul}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-6">
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <KategoriBadge kategori={item.kategori_kegiatan} />
            <StatusKegiatanBadge status={item.status} />
          </div>
          <h3 className="line-clamp-2 font-heading text-lg font-semibold leading-snug text-[#0F172A] transition-colors group-hover:text-[#065F46]">
            {item.judul}
          </h3>
          <p className="flex items-center gap-1.5 text-sm text-[#475569]">
            <MapPin className="h-4 w-4 shrink-0 text-[#D97706]" />
            <span className="line-clamp-1">{item.lokasi}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 border-t border-[#E2E8F0] pt-3 text-xs font-medium text-[#64748B]">
          <CalendarDays className="h-4 w-4 shrink-0 text-[#065F46]" />
          <span className="tabular-nums">{formatDateId(item.tanggal_kegiatan)}</span>
        </div>
      </div>
    </Link>
  );
}
