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
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
              selectedBidang === bidang
                ? "border-[#059669] bg-[#059669] text-white"
                : "border-slate-200 bg-white text-slate-600 hover:border-emerald-200 hover:text-[#059669]"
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
              <div className="mb-4 flex items-center gap-2.5 border-b border-slate-200 pb-2.5">
                <span className="h-5 w-1.5 rounded-full bg-[#059669]" />
                <h2 className="font-heading text-xl font-semibold text-slate-900">{bidang}</h2>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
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
                        setActiveMemberId((prev) => (prev === member.id_user ? null : member.id_user))
                      }
                      className="card-osim group flex flex-col p-5 text-left transition hover:border-emerald-200 hover:shadow-md"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-heading text-base font-bold text-[#047857]">
                          {getInitials(member.nama)}
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate font-heading text-base font-semibold text-slate-900">
                            {member.nama}
                          </h3>
                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500">
                            <GraduationCap className="h-3.5 w-3.5" />
                            {member.kelas || "Pengurus Madrasah"}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-[#047857]">
                          {member.jabatan.nama_jabatan}
                        </span>
                        <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                          {member.jabatan.bidang}
                        </span>
                      </div>

                      {member.jabatan.deskripsi && (
                        <div className="mt-3.5 border-t border-slate-100 pt-3">
                          <p
                            className={`text-xs leading-relaxed text-slate-600 ${
                              isExpanded ? "" : "line-clamp-2 group-hover:line-clamp-none"
                            }`}
                          >
                            {member.jabatan.deskripsi}
                          </p>
                          <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#059669]">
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
