import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { parsePositiveInt } from "@/lib/auth-rules";
import { MemberCardPrint } from "@/components/MemberCardPrint";

export const dynamic = "force-dynamic";

export default async function KartuAnggotaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: rawId } = await params;
  const id = parsePositiveInt(rawId);
  if (!id) notFound();

  const member = await prisma.user.findUnique({
    where: { id_user: id },
    select: {
      id_user: true,
      nama: true,
      kelas: true,
      periode: true,
      foto_profil: true,
      jabatan: {
        select: {
          nama_jabatan: true,
          bidang: true,
        },
      },
    },
  });

  if (!member || !member.jabatan) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 print:bg-white print:py-4">
      <div className="container-osim max-w-4xl">
        {/* Breadcrumb penanda halaman (disembunyikan saat print) */}
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex flex-wrap items-center gap-1.5 text-sm text-[#64748B] print:hidden"
        >
          <Link
            href={`/struktur-osim?periode=${encodeURIComponent(member.periode)}`}
            className="font-medium transition-colors hover:text-[#065F46]"
          >
            struktur-osim
          </Link>
          <ChevronRight className="h-4 w-4 shrink-0 text-[#94A3B8]" aria-hidden="true" />
          <Link
            href={`/struktur-osim/${member.id_user}`}
            className="font-medium transition-colors hover:text-[#065F46]"
          >
            detail anggota osim
          </Link>
          <ChevronRight className="h-4 w-4 shrink-0 text-[#94A3B8]" aria-hidden="true" />
          <span className="font-semibold text-[#0F172A]">cetak kartu</span>
        </nav>

        <MemberCardPrint
          member={{
            id_user: member.id_user,
            nama: member.nama,
            kelas: member.kelas,
            periode: member.periode,
            foto_profil: member.foto_profil,
            jabatan: member.jabatan,
          }}
        />
      </div>
    </div>
  );
}
