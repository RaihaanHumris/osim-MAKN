import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { BulkMemberCardPrint } from "@/components/BulkMemberCardPrint";

export const dynamic = "force-dynamic";

export default async function CetakMassalPage({
  searchParams,
}: {
  searchParams: Promise<{ periode?: string }>;
}) {
  const { periode: requested } = await searchParams;

  const periodeRows = await prisma.user.findMany({
    where: { id_jabatan: { not: null } },
    select: { periode: true },
    distinct: ["periode"],
  });
  const periodes = periodeRows.map((r) => r.periode).sort((a, b) => b.localeCompare(a));
  const latestPeriode = periodes[0] ?? "2026/2027";
  const selectedPeriode = requested && periodes.includes(requested) ? requested : latestPeriode;

  const users = await prisma.user.findMany({
    where: {
      id_jabatan: { not: null },
      ...(periodes.length > 0 ? { periode: selectedPeriode } : {}),
    },
    orderBy: [{ jabatan: { bidang: "asc" } }, { jabatan: { id_jabatan: "asc" } }, { nama: "asc" }],
    select: {
      id_user: true,
      nama: true,
      kelas: true,
      periode: true,
      foto_profil: true,
      jabatan: { select: { nama_jabatan: true, bidang: true } },
    },
  });

  const members = users
    .filter((u): u is typeof u & { jabatan: NonNullable<typeof u.jabatan> } => u.jabatan !== null)
    .map((u) => ({
      id_user: u.id_user,
      nama: u.nama,
      kelas: u.kelas,
      periode: u.periode,
      foto_profil: u.foto_profil,
      jabatan: u.jabatan,
    }));

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 print:bg-white print:py-2">
      <div className="container-osim">
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex flex-wrap items-center gap-1.5 text-sm text-[#64748B] print:hidden"
        >
          <Link
            href={`/struktur-osim?periode=${encodeURIComponent(selectedPeriode)}`}
            className="font-medium hover:text-[#065F46]"
          >
            struktur-osim
          </Link>
          <ChevronRight className="h-4 w-4 text-[#94A3B8]" />
          <span className="font-semibold text-[#0F172A]">cetak kartu massal</span>
        </nav>

        <BulkMemberCardPrint
          members={members}
          periodes={periodes.length > 0 ? periodes : [latestPeriode]}
          selectedPeriode={selectedPeriode}
        />
      </div>
    </div>
  );
}
