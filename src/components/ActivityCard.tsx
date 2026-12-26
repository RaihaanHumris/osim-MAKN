import Link from "next/link";
import { Calendar, MapPin } from "lucide-react";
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

/** Sesuai UI/UX Spec 5.3: thumbnail 16:9, badge kategori_kegiatan & status, judul maks 2 baris, tanggal & lokasi */
export function ActivityCard({ item }: { item: ActivityCardItem }) {
  return (
    <Link
      href={`/kegiatan/${item.id_kegiatan}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white transition hover:border-[#059669]/50 hover:shadow-sm"
    >
      <div className="aspect-video w-full overflow-hidden bg-[#F1F5F9]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.thumbnail}
          alt={item.judul}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          <KategoriBadge kategori={item.kategori_kegiatan} />
          <StatusKegiatanBadge status={item.status} />
        </div>
        <h3 className="mt-3 line-clamp-2 font-heading text-base font-semibold leading-snug text-[#0F172A] group-hover:text-[#059669] sm:text-lg">
          {item.judul}
        </h3>
        <div className="mt-auto space-y-1.5 pt-4 text-sm text-[#475569]">
          <p className="flex items-center gap-2 tabular-nums">
            <Calendar className="h-4 w-4 shrink-0 text-[#059669]" />
            <span>{formatDateId(item.tanggal_kegiatan)}</span>
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-[#F59E0B]" />
            <span className="line-clamp-1">{item.lokasi}</span>
          </p>
        </div>
      </div>
    </Link>
  );
}
