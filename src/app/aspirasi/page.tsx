import Link from "next/link";
import { getSession } from "@/lib/auth";
import { PublicShell } from "@/components/PublicShell";
import { PageHeader } from "@/components/PageHeader";
import { AspirasiPublikClient } from "@/app/aspirasi/AspirasiPublikClient";

export const dynamic = "force-dynamic";

export default async function AspirasiPage() {
  const session = await getSession();
  const isStaff = session?.role === "admin" || session?.role === "pengurus";

  return (
    <PublicShell>
      <PageHeader
        badge="Kotak Aspirasi Publik"
        title="Portal Aspirasi Siswa"
        description="Sampaikan masukan, ide kegiatan, atau laporan fasilitas madrasah langsung kepada pengurus OSIM MAKN Ende tanpa perlu login, lalu pantau tindak lanjutnya dengan kode lacak."
        action={
          isStaff ? (
            <Link href="/dashboard/aspirasi" className="btn-outline-brand">
              Kelola Aspirasi Masuk
            </Link>
          ) : undefined
        }
      />

      <div className="container-osim py-10 sm:py-14">
        <AspirasiPublikClient />
      </div>
    </PublicShell>
  );
}
