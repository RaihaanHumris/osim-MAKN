"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Printer } from "lucide-react";
import { getInitials } from "@/lib/format";
import type { MemberCardData } from "@/components/MemberCardPrint";

export function BulkMemberCardPrint({
  members,
  periodes,
  selectedPeriode,
}: {
  members: MemberCardData[];
  periodes: string[];
  selectedPeriode: string;
}) {
  const router = useRouter();

  return (
    <div className="space-y-6">
      <div className="card-osim flex flex-wrap items-center justify-between gap-3 p-4 print:hidden">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/struktur-osim?periode=${encodeURIComponent(selectedPeriode)}`}
            className="btn-secondary px-3.5 py-2 text-xs"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali
          </Link>
          <select
            value={selectedPeriode}
            onChange={(e) =>
              router.push(`/struktur-osim/cetak-massal?periode=${encodeURIComponent(e.target.value)}`)
            }
            className="input-osim w-auto py-1.5 text-sm font-semibold tabular-nums"
            aria-label="Pilih periode cetak massal"
          >
            {periodes.map((p) => (
              <option key={p} value={p}>
                Periode {p}
              </option>
            ))}
          </select>
          <span className="text-xs text-[#64748B] tabular-nums">
            {members.length} kartu siap cetak
          </span>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          disabled={members.length === 0}
          className="btn-primary px-5 py-2 text-sm"
        >
          <Printer className="h-4 w-4" />
          Cetak Semua Kartu
        </button>
      </div>

      <p className="text-center text-xs text-[#64748B] print:hidden">
        Ditata otomatis untuk kertas <strong>A4</strong> (3 kartu per baris, ukuran standar ID card{" "}
        <strong>54 × 86 mm</strong>). Aktifkan{" "}
        <strong>&ldquo;Grafis latar belakang / Background graphics&rdquo;</strong> saat mencetak.
      </p>

      {members.length === 0 ? (
        <div className="card-osim p-10 text-center text-sm text-[#64748B]">
          Belum ada pengurus pada periode {selectedPeriode}.
        </div>
      ) : (
        <div className="flex flex-wrap justify-center gap-5 print:grid print:grid-cols-3 print:justify-items-center print:gap-4">
          {members.map((member) => {
            const isBph = member.jabatan.bidang.trim().toLowerCase() === "bph";
            const yearPrefix = member.periode.slice(0, 4) || "2026";
            const memberCode = `OSIM-${yearPrefix}-${String(member.id_user).padStart(4, "0")}`;

            return (
              <div
                key={member.id_user}
                className="relative flex h-[325px] w-[204px] flex-col overflow-hidden rounded-xl border border-[#CBD5E1] bg-white shadow-sm print:h-[86mm] print:w-[54mm] print:break-inside-avoid print:shadow-none"
              >
                <div className="relative flex flex-col items-center bg-[#0F172A] px-3 pb-6 pt-3 text-center text-white">
                  <div className="flex items-center gap-1.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/logo-osim.jpg"
                      alt="Logo OSIM"
                      className="h-6 w-6 shrink-0 rounded bg-white object-contain p-0.5"
                    />
                    <div className="text-left leading-tight">
                      <p className="font-heading text-[9.5px] font-bold tracking-wide">
                        OSIM MAKN ENDE
                      </p>
                      <p className="text-[6.5px] uppercase tracking-wider text-[#94A3B8]">
                        Kartu Anggota
                      </p>
                    </div>
                  </div>
                  <div
                    className={`absolute inset-x-0 bottom-0 h-1 ${
                      isBph ? "bg-[#D97706]" : "bg-[#10B981]"
                    }`}
                  />
                </div>

                <div className="-mt-5 flex flex-1 flex-col items-center px-3 text-center">
                  <div className="relative z-10 flex h-20 w-16 items-center justify-center overflow-hidden rounded-lg border-[2.5px] border-white bg-[#ECFDF5] font-heading text-lg font-bold text-[#065F46] shadow">
                    {member.foto_profil ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={member.foto_profil}
                        alt={member.nama}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      getInitials(member.nama)
                    )}
                  </div>

                  <h2 className="mt-2 line-clamp-2 font-heading text-[11.5px] font-bold leading-snug text-[#0F172A]">
                    {member.nama}
                  </h2>

                  <span
                    className={`mt-1 rounded-full px-2 py-0.5 text-[8.5px] font-bold ${
                      isBph ? "bg-[#FEF3C7] text-[#92400E]" : "bg-[#ECFDF5] text-[#065F46]"
                    }`}
                  >
                    {member.jabatan.nama_jabatan}
                  </span>

                  <p className="mt-1.5 truncate text-[8.5px] font-semibold text-[#475569]">
                    {member.jabatan.bidang} • {member.kelas || "-"}
                  </p>

                  {/* QR verifikasi mini di sisi depan */}
                  <div className="mt-auto pb-2 pt-1.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=96x96&margin=2&data=${encodeURIComponent(
                        `https://osim-makn.vercel.app/struktur-osim/${member.id_user}`
                      )}`}
                      alt={`QR ${member.nama}`}
                      className="mx-auto h-11 w-11 rounded border border-[#E2E8F0] p-0.5"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between bg-[#065F46] px-2.5 py-1.5 text-[7px] font-semibold text-white">
                  <span className="font-mono tabular-nums">{memberCode}</span>
                  <span>{member.periode}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
