import Link from "next/link";
import { Lock, LogIn } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { PublicShell } from "@/components/PublicShell";
import { PageHeader } from "@/components/PageHeader";
import { AspirasiClient, type AspirasiHistoryItem } from "@/app/aspirasi/AspirasiClient";

export const dynamic = "force-dynamic";

export default async function AspirasiPage() {
  const session = await getSession();

  let initialItems: AspirasiHistoryItem[] = [];
  if (session) {
    const rows = await prisma.aspirasi.findMany({
      where: { id_user: session.id_user },
      orderBy: { created_at: "desc" },
      include: {
        penanggap: { select: { nama: true, role: true } },
      },
    });
    initialItems = rows.map((row) => ({
      id_aspirasi: row.id_aspirasi,
      judul: row.judul,
      pesan: row.pesan,
      status: row.status,
      tanggapan: row.tanggapan,
      tanggal_tanggapan: row.tanggal_tanggapan ? row.tanggal_tanggapan.toISOString() : null,
      created_at: row.created_at.toISOString(),
      penanggap: row.penanggap,
    }));
  }

  return (
    <PublicShell>
      <PageHeader
        badge="Kotak Aspirasi"
        title="Portal Aspirasi Siswa"
        description="Sampaikan masukan, ide kegiatan, atau laporan fasilitas madrasah langsung kepada pengurus OSIM MAKN Ende dan pantau status tindak lanjutnya."
        action={
          session && (session.role === "admin" || session.role === "pengurus") ? (
            <Link href="/dashboard/aspirasi" className="btn-outline-brand">
              Kelola Aspirasi Masuk
            </Link>
          ) : undefined
        }
      />

      <div className="container-osim py-10 sm:py-14">
        {!session ? (
          <div className="card-osim mx-auto flex max-w-lg flex-col items-center p-8 text-center sm:p-10">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#92400E]">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="mt-5 font-heading text-xl font-bold text-[#0F172A]">
              Akses Login Khusus Pengurus &amp; Admin
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              Saat ini login portal hanya dibuka untuk akun Pengurus dan Admin OSIM. Jika Anda
              siswa dan ingin menyampaikan aspirasi, silakan sampaikan melalui pengurus OSIM atau
              minta bantuan Admin untuk meneruskan aspirasi Anda.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link href="/login?next=/aspirasi" className="btn-amber">
                <LogIn className="h-4 w-4" />
                Masuk Pengurus / Admin
              </Link>
            </div>
          </div>
        ) : (
          <AspirasiClient initialItems={initialItems} />
        )}
      </div>
    </PublicShell>
  );
}
