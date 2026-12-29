"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Printer } from "lucide-react";
import {
  MemberCardBack,
  MemberCardFront,
  type MemberCardData,
} from "@/components/MemberCardPrint";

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
  const [showBack, setShowBack] = useState(true);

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
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#475569]">
            <input
              type="checkbox"
              checked={showBack}
              onChange={(e) => setShowBack(e.target.checked)}
              className="h-4 w-4 rounded border-[#CBD5E1] text-[#065F46] focus:ring-[#065F46]"
            />
            Sertakan sisi belakang (QR Code)
          </label>
          <span className="text-xs text-[#64748B] tabular-nums">
            {members.length} kartu siap cetak
          </span>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          disabled={members.length === 0}
          className="btn-primary w-full px-5 py-2.5 text-sm sm:w-auto sm:py-2"
        >
          <Printer className="h-4 w-4" />
          Cetak Semua Kartu
        </button>
      </div>

      <p className="text-center text-xs text-[#64748B] print:hidden">
        Tampilan identik dengan cetak kartu satuan (<strong>54 × 86 mm</strong>), dengan{" "}
        <strong>QR Code verifikasi di sisi belakang</strong>. Aktifkan{" "}
        <strong>&ldquo;Grafis latar belakang / Background graphics&rdquo;</strong> saat mencetak.
      </p>

      {members.length === 0 ? (
        <div className="card-osim p-10 text-center text-sm text-[#64748B]">
          Belum ada pengurus pada periode {selectedPeriode}.
        </div>
      ) : (
        <div className="space-y-8 print:space-y-5">
          {members.map((member) => (
            <div
              key={member.id_user}
              className="flex flex-col items-center gap-3 print:break-inside-avoid"
            >
              <span className="text-xs font-semibold text-[#475569] print:hidden">
                {member.nama} — {member.jabatan.nama_jabatan}
              </span>
              <div className="flex flex-wrap items-start justify-center gap-6 print:gap-5">
                <div className="flex flex-col items-center gap-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-[#64748B] print:hidden">
                    Sisi Depan
                  </span>
                  <MemberCardFront member={member} />
                </div>

                {showBack && (
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-[#64748B] print:hidden">
                      Sisi Belakang
                    </span>
                    <MemberCardBack member={member} />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
