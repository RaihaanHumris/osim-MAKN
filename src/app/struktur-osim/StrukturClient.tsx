"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowRight, GraduationCap, History, Printer, Users } from "lucide-react";
import { getInitials } from "@/lib/format";
import { EmptyState } from "@/components/EmptyState";

export interface PengurusItem {
  id_user: number;
  nama: string;
  kelas: string | null;
  periode: string;
  foto_profil: string | null;
  jabatan: {
    id_jabatan: number;
    nama_jabatan: string;
    bidang: string;
    deskripsi: string | null;
  };
}

const BIDANG_ORDER = [
  "bph",
  "sekbid pendidikan",
  "sekbid keamanan",
  "sekbid keagamaan",
  "sekbid humas",
  "sekbid olahraga",
];

function getBidangRank(bidang: string): number {
  const idx = BIDANG_ORDER.indexOf(bidang.trim().toLowerCase());
  return idx === -1 ? BIDANG_ORDER.length : idx;
}

export function StrukturClient({
  members,
  periodes,
  selectedPeriode,
  latestPeriode,
}: {
  members: PengurusItem[];
  periodes: string[];
  selectedPeriode: string;
  latestPeriode: string;
}) {
  const router = useRouter();
  const isArchive = selectedPeriode !== latestPeriode;

  const bidangList = useMemo(() => {
    const unique = Array.from(new Set(members.map((m) => m.jabatan.bidang)));
    return unique.sort((a, b) => {
      const rankDiff = getBidangRank(a) - getBidangRank(b);
      if (rankDiff !== 0) return rankDiff;
      return a.localeCompare(b, "id");
    });
  }, [members]);

  const [selectedBidang, setSelectedBidang] = useState<string>("Semua");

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
    return Array.from(map.entries()).sort(([a], [b]) => {
      const rankDiff = getBidangRank(a) - getBidangRank(b);
      if (rankDiff !== 0) return rankDiff;
      return a.localeCompare(b, "id");
    });
  }, [filtered]);

  function handlePeriodeChange(nextPeriode: string) {
    setSelectedBidang("Semua");
    if (nextPeriode === latestPeriode) {
      router.push("/struktur-osim");
    } else {
      router.push(`/struktur-osim?periode=${encodeURIComponent(nextPeriode)}`);
    }
  }

  return (
    <div>
      {/* Pemilih Periode & Filter Bidang */}
      <div className="card-osim flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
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

        <div className="flex flex-wrap items-center gap-2">
          <History className="h-4 w-4 text-[#065F46]" aria-hidden="true" />
          <label htmlFor="select-periode" className="text-xs font-semibold text-[#475569]">
            Periode
          </label>
          <select
            id="select-periode"
            value={selectedPeriode}
            onChange={(e) => handlePeriodeChange(e.target.value)}
            className="input-osim w-auto min-w-[155px] py-1.5 text-sm font-semibold tabular-nums"
          >
            {periodes.map((p) => (
              <option key={p} value={p}>
                {p} {p === latestPeriode ? "(Aktif)" : "(Arsip)"}
              </option>
            ))}
          </select>
          <Link
            href={`/struktur-osim/cetak-massal?periode=${encodeURIComponent(selectedPeriode)}`}
            className="btn-secondary px-3 py-1.5 text-xs"
            title="Cetak semua kartu anggota periode ini"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Cetak Semua</span>
          </Link>
        </div>
      </div>

      {isArchive && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F59E0B]/40 bg-[#FEF3C7]/60 px-4 py-3 text-sm text-[#92400E]">
          <span>
            Menampilkan <strong>arsip kepengurusan periode {selectedPeriode}</strong>.
          </span>
          <button
            type="button"
            onClick={() => handlePeriodeChange(latestPeriode)}
            className="font-semibold text-[#065F46] hover:underline"
          >
            Kembali ke Periode Aktif ({latestPeriode}) →
          </button>
        </div>
      )}

      <div className="mt-8 space-y-10">
        {grouped.length === 0 ? (
          <EmptyState
            icon={Users}
            title={`Belum ada data pengurus periode ${selectedPeriode}`}
            description="Data struktur kepengurusan untuk periode ini belum ditambahkan oleh admin."
          />
        ) : (
          grouped.map(([bidang, list]) => {
            const isBph = bidang.trim().toLowerCase() === "bph";
            return (
              <section key={bidang}>
                <div className="mb-4 flex flex-wrap items-center gap-2.5 border-b border-[#E2E8F0] pb-3">
                  <span
                    className={`h-5 w-1.5 rounded-full ${isBph ? "bg-[#D97706]" : "bg-[#065F46]"}`}
                  />
                  <h2 className="font-heading text-xl font-bold text-[#0F172A]">{bidang}</h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
                      isBph ? "bg-[#FEF3C7] text-[#92400E]" : "bg-[#ECFDF5] text-[#065F46]"
                    }`}
                  >
                    {isBph ? "Pengurus Inti" : "Seksi Bidang"} • {list.length} anggota
                  </span>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {list.map((member) => (
                    <Link
                      key={member.id_user}
                      href={`/struktur-osim/${member.id_user}`}
                      className="card-osim group flex flex-col p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#065F46] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#065F46]"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#ECFDF5] font-heading text-base font-bold text-[#065F46]">
                          {member.foto_profil ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={member.foto_profil}
                              alt={`Foto ${member.nama}`}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            getInitials(member.nama)
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate font-heading text-base font-semibold text-[#0F172A] transition-colors group-hover:text-[#065F46]">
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

                      <div className="mt-3.5 border-t border-[#E2E8F0] pt-3">
                        <p className="line-clamp-2 text-xs leading-relaxed text-[#475569]">
                          {member.jabatan.deskripsi ||
                            `Pengurus OSIM MAKN Ende periode ${member.periode}.`}
                        </p>
                        <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#065F46]">
                          <span>Lihat Detail Anggota</span>
                          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })
        )}
      </div>
    </div>
  );
}
