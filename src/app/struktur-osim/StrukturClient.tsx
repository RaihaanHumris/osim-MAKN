"use client";

import { useMemo, useState } from "react";
import { GraduationCap, Info, Users } from "lucide-react";
import { getInitials } from "@/lib/format";
import { EmptyState } from "@/components/EmptyState";

export interface PengurusItem {
  id_user: number;
  nama: string;
  kelas: string | null;
  jabatan: {
    id_jabatan: number;
    nama_jabatan: string;
    bidang: string;
    deskripsi: string | null;
  };
}

export function StrukturClient({ members }: { members: PengurusItem[] }) {
  const bidangList = useMemo(() => {
    const unique = Array.from(new Set(members.map((m) => m.jabatan.bidang)));
    return unique;
  }, [members]);

  const [selectedBidang, setSelectedBidang] = useState<string>("Semua");
  const [activeMemberId, setActiveMemberId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    if (selectedBidang === "Semua") return members;
    return members.filter((m) => m.jabatan.bidang === selectedBidang);
  }, [members, selectedBidang]);

  const grouped = useMemo(() => {
    const map = new Map<string, PengurusItem[]>();
    for (const item of filtered) {
      const list = map.get(item.jabatan.bidang) ?? [];
      list.push(item);
      map.set(item.jabatan.bidang, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div>
      {/* Filter bidang */}
      <div className="flex flex-wrap gap-2">
        {["Semua", ...bidangList].map((bidang) => (
          <button
            key={bidang}
            type="button"
            onClick={() => setSelectedBidang(bidang)}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors duration-150 ${
              selectedBidang === bidang
                ? "border-[#065F46] bg-[#065F46] text-white shadow-sm"
                : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#065F46]/40 hover:text-[#065F46]"
            }`}
          >
            {bidang}
          </button>
        ))}
      </div>

      <div className="mt-8 space-y-10">
        {grouped.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Belum ada data pengurus"
            description="Data struktur kepengurusan OSIM belum ditambahkan oleh admin."
          />
        ) : (
          grouped.map(([bidang, list]) => (
            <section key={bidang}>
              <div className="mb-4 flex items-center gap-2.5 border-b border-[#E2E8F0] pb-3">
                <span className="h-5 w-1.5 rounded-full bg-[#065F46]" />
                <h2 className="font-heading text-xl font-bold text-[#0F172A]">{bidang}</h2>
                <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-semibold text-[#065F46] tabular-nums">
                  {list.length} anggota
                </span>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {list.map((member) => {
                  const isExpanded = activeMemberId === member.id_user;
                  return (
                    <button
                      key={member.id_user}
                      type="button"
                      onClick={() =>
                        setActiveMemberId((prev) =>
                          prev === member.id_user ? null : member.id_user
                        )
                      }
                      className="card-osim group flex flex-col p-5 text-left transition-all duration-200 hover:border-[#065F46] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#065F46]"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] font-heading text-base font-bold text-[#065F46]">
                          {getInitials(member.nama)}
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate font-heading text-base font-semibold text-[#0F172A]">
                            {member.nama}
                          </h3>
                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#64748B]">
                            <GraduationCap className="h-3.5 w-3.5 text-[#D97706]" />
                            {member.kelas || "Pengurus Madrasah"}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-[#D1FAE5] px-2.5 py-0.5 text-xs font-medium text-[#065F46]">
                          {member.jabatan.nama_jabatan}
                        </span>
                        <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-xs font-medium text-[#475569]">
                          {member.jabatan.bidang}
                        </span>
                      </div>

                      {member.jabatan.deskripsi && (
                        <div className="mt-3.5 border-t border-[#E2E8F0] pt-3">
                          <p
                            className={`text-xs leading-relaxed text-[#475569] ${
                              isExpanded ? "" : "line-clamp-2 group-hover:line-clamp-none"
                            }`}
                          >
                            {member.jabatan.deskripsi}
                          </p>
                          <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#065F46]">
                            <Info className="h-3 w-3" />
                            {isExpanded ? "Sembunyikan tugas" : "Klik untuk lihat tugas"}
                          </span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
