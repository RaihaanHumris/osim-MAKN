"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Printer } from "lucide-react";
import { getInitials } from "@/lib/format";

export interface MemberCardData {
  id_user: number;
  nama: string;
  kelas: string | null;
  periode: string;
  foto_profil: string | null;
  jabatan: {
    nama_jabatan: string;
    bidang: string;
  };
}

export function MemberCardPrint({ member }: { member: MemberCardData }) {
  const [showBack, setShowBack] = useState(true);
  const isBph = member.jabatan.bidang.trim().toLowerCase() === "bph";
  const yearPrefix = member.periode.slice(0, 4) || "2026";
  const memberCode = `OSIM-${yearPrefix}-${String(member.id_user).padStart(4, "0")}`;

  return (
    <div className="space-y-6">
      {/* Toolbar kontrol — disembunyikan saat dicetak */}
      <div className="card-osim flex flex-wrap items-center justify-between gap-3 p-4 print:hidden">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/struktur-osim/${member.id_user}`}
            className="btn-secondary px-3.5 py-2 text-xs"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Profil
          </Link>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#475569]">
            <input
              type="checkbox"
              checked={showBack}
              onChange={(e) => setShowBack(e.target.checked)}
              className="h-4 w-4 rounded border-[#CBD5E1] text-[#065F46] focus:ring-[#065F46]"
            />
            Sertakan sisi belakang kartu
          </label>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="btn-primary px-5 py-2 text-sm"
        >
          <Printer className="h-4 w-4" />
          Cetak / Simpan PDF
        </button>
      </div>

      <p className="text-center text-xs text-[#64748B] print:hidden">
        Ukuran standar ID card vertikal (<strong>54 × 86 mm</strong>). Saat dialog cetak terbuka,
        aktifkan opsi <strong>&ldquo;Grafis latar belakang / Background graphics&rdquo;</strong> agar
        warna kartu tercetak penuh.
      </p>

      {/* Area Kartu yang dicetak */}
      <div className="flex flex-wrap items-start justify-center gap-8 py-4 print:gap-6 print:py-0">
        {/* Sisi Depan */}
        <div className="flex flex-col items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B] print:hidden">
            Sisi Depan
          </span>
          <div className="relative flex h-[340px] w-[216px] flex-col overflow-hidden rounded-2xl border border-[#CBD5E1] bg-white shadow-lg print:h-[86mm] print:w-[54mm] print:break-inside-avoid print:rounded-xl print:shadow-none">
            {/* Header Kartu */}
            <div className="relative flex flex-col items-center bg-[#0F172A] px-3 pb-7 pt-3 text-center text-white">
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full opacity-10"
                viewBox="0 0 120 100"
                fill="none"
                aria-hidden="true"
              >
                <pattern id="geo-card-front" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path
                    d="M12 0L15 9L24 12L15 15L12 24L9 15L0 12L9 9Z"
                    stroke="currentColor"
                    strokeWidth="0.7"
                  />
                </pattern>
                <rect width="120" height="100" fill="url(#geo-card-front)" />
              </svg>

              <div className="relative flex items-center gap-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/logo-osim.jpg"
                  alt="Logo OSIM MAKN Ende"
                  className="h-7 w-7 shrink-0 rounded-md bg-white object-contain p-0.5"
                />
                <div className="text-left leading-tight">
                  <p className="font-heading text-[10px] font-bold tracking-wide text-white">
                    OSIM MAKN ENDE
                  </p>
                  <p className="text-[7px] font-medium uppercase tracking-wider text-[#94A3B8]">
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

            {/* Foto Anggota */}
            <div className="-mt-6 flex flex-1 flex-col items-center px-3.5 text-center">
              <div className="relative z-10 flex h-24 w-20 items-center justify-center overflow-hidden rounded-xl border-[3px] border-white bg-[#ECFDF5] font-heading text-xl font-bold text-[#065F46] shadow-md">
                {member.foto_profil ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={member.foto_profil}
                    alt={`Foto ${member.nama}`}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  getInitials(member.nama)
                )}
              </div>

              <h2 className="mt-2.5 line-clamp-2 font-heading text-[13px] font-bold leading-snug text-[#0F172A]">
                {member.nama}
              </h2>

              <span
                className={`mt-1.5 rounded-full px-2.5 py-0.5 text-[9px] font-bold ${
                  isBph
                    ? "bg-[#FEF3C7] text-[#92400E]"
                    : "bg-[#ECFDF5] text-[#065F46]"
                }`}
              >
                {member.jabatan.nama_jabatan}
              </span>

              <div className="mt-2.5 w-full space-y-1 border-t border-[#E2E8F0] pt-2 text-[9px] text-[#475569]">
                <p className="truncate font-semibold text-[#0F172A]">{member.jabatan.bidang}</p>
                <p className="tabular-nums">
                  Kelas: <strong className="text-[#0F172A]">{member.kelas || "-"}</strong>
                </p>
                <p className="tabular-nums">
                  Periode: <strong className="text-[#0F172A]">{member.periode}</strong>
                </p>
              </div>
            </div>

            {/* Footer Kartu */}
            <div className="flex items-center justify-between bg-[#065F46] px-3 py-2 text-[7.5px] font-semibold tracking-wide text-white">
              <span className="font-mono tabular-nums">{memberCode}</span>
              <span>MAKN ENDE</span>
            </div>
          </div>
        </div>

        {/* Sisi Belakang */}
        {showBack && (
          <div className="flex flex-col items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B] print:hidden">
              Sisi Belakang
            </span>
            <div className="relative flex h-[340px] w-[216px] flex-col justify-between overflow-hidden rounded-2xl border border-[#CBD5E1] bg-white shadow-lg print:h-[86mm] print:w-[54mm] print:break-inside-avoid print:rounded-xl print:shadow-none">
              <div className="h-2 w-full bg-[#065F46]" />

              <div className="flex flex-1 flex-col justify-between px-4 py-3 text-center">
                <div className="flex flex-col items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/logo-osim.jpg"
                    alt="Logo OSIM MAKN Ende"
                    className="h-12 w-12 rounded-lg object-contain"
                  />
                  <p className="mt-1.5 font-heading text-[10px] font-bold text-[#0F172A]">
                    OSIM MAKN ENDE
                  </p>
                  <p className="text-[7.5px] font-medium text-[#64748B]">
                    Periode Kepengurusan {member.periode}
                  </p>
                </div>

                <div className="space-y-1.5 text-left text-[8px] leading-relaxed text-[#475569]">
                  <p className="text-center text-[8px] font-bold uppercase tracking-wide text-[#065F46]">
                    Ketentuan Kartu
                  </p>
                  <ol className="list-decimal space-y-1 pl-3">
                    <li>Kartu ini adalah identitas resmi pengurus OSIM MAKN Ende.</li>
                    <li>Harap dibawa saat kegiatan resmi organisasi dan madrasah.</li>
                    <li>Apabila menemukan kartu ini, mohon kembalikan ke sekretariat OSIM.</li>
                  </ol>
                </div>

                <div className="flex flex-col items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&margin=4&data=${encodeURIComponent(
                      `https://osim-makn.vercel.app/struktur-osim/${member.id_user}`
                    )}`}
                    alt={`QR verifikasi ${member.nama}`}
                    className="h-14 w-14 rounded-md border border-[#E2E8F0] bg-white p-0.5"
                  />
                  <p className="mt-1 text-[6.5px] font-semibold uppercase tracking-wide text-[#065F46]">
                    Scan Verifikasi Pengurus
                  </p>
                </div>

                <div className="border-t border-dashed border-[#CBD5E1] pt-1.5">
                  <p className="text-[7px] text-[#64748B]">Mengetahui,</p>
                  <div className="h-6" />
                  <p className="text-[7.5px] font-bold text-[#0F172A]">Pembina OSIM MAKN Ende</p>
                </div>
              </div>

              <div className="bg-[#0F172A] px-3 py-2 text-center text-[6.8px] leading-snug text-[#CBD5E1]">
                Jl. Raya Ende–Bajawa Km. 12, Nangaba, Kec. Ende, Kab. Ende, NTT 86352
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
