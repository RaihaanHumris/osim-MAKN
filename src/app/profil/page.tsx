import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink, Printer } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/format";
import { PublicShell } from "@/components/PublicShell";
import { PageHeader } from "@/components/PageHeader";
import { ProfilForm } from "@/app/profil/ProfilForm";
import { AccountInfoForm } from "@/app/profil/AccountInfoForm";
import { ProfilePhotoUploader } from "@/components/ProfilePhotoUploader";
import { PortofolioManager } from "@/components/PortofolioManager";

export const dynamic = "force-dynamic";

export default async function ProfilPage() {
  const user = await getSession();
  if (!user) {
    redirect("/login?next=/profil");
  }

  const portofolioRows = await prisma.portofolioItem.findMany({
    where: { id_user: user.id_user },
    orderBy: [{ tahun: "desc" }, { id_portofolio: "desc" }],
    select: {
      id_portofolio: true,
      judul: true,
      kategori: true,
      tahun: true,
      deskripsi: true,
      tautan: true,
    },
  });

  return (
    <PublicShell>
      <PageHeader
        badge="Akun Pengurus"
        title="Profil Saya"
        description="Informasi akun, portofolio prestasi, foto profil, dan pengaturan keamanan password Anda di portal OSIM MAKN Ende."
      />
      <div className="container-osim py-10 sm:py-14">
        <div className="mx-auto max-w-2xl space-y-6">
          <div className="card-osim space-y-5 p-6">
            <ProfilePhotoUploader
              userId={user.id_user}
              nama={user.nama}
              initialUrl={user.foto_profil}
            />
            <div className="border-t border-[#E2E8F0] pt-4">
              <h2 className="font-heading text-xl font-bold text-[#0F172A]">{user.nama}</h2>
              <p className="text-sm text-[#64748B]">@{user.username}</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-[#D1FAE5] px-2.5 py-0.5 font-semibold text-[#065F46]">
                  {ROLE_LABEL[user.role]}
                </span>
                {user.kelas && (
                  <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 font-medium text-[#475569]">
                    Kelas {user.kelas}
                  </span>
                )}
                {user.jabatan && (
                  <span className="rounded-full bg-[#DBEAFE] px-2.5 py-0.5 font-medium text-[#1E40AF]">
                    {user.jabatan.nama_jabatan} ({user.jabatan.bidang})
                  </span>
                )}
              </div>
              {user.jabatan && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Link
                    href={`/struktur-osim/${user.id_user}/kartu`}
                    className="btn-outline-brand px-4 py-2 text-xs"
                  >
                    <Printer className="h-4 w-4" />
                    <span>Cetak Kartu Anggota</span>
                  </Link>
                  <Link
                    href={`/struktur-osim/${user.id_user}`}
                    className="btn-secondary px-4 py-2 text-xs"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Lihat Profil Publik</span>
                  </Link>
                </div>
              )}
            </div>
          </div>

          <div className="card-osim p-6">
            <h3 className="font-heading text-lg font-bold text-[#0F172A]">Ubah Nama &amp; Username</h3>
            <p className="mb-5 mt-1 text-sm text-[#475569]">
              Perbarui nama tampilan dan username login akun Anda sendiri.
            </p>
            <AccountInfoForm initialNama={user.nama} initialUsername={user.username} />
          </div>

          <div className="card-osim p-6">
            <PortofolioManager userId={user.id_user} initialItems={portofolioRows} />
          </div>

          <div className="card-osim p-6">
            <h3 className="font-heading text-lg font-bold text-[#0F172A]">Ubah Password</h3>
            <p className="mb-5 mt-1 text-sm text-[#475569]">
              Pastikan password baru mudah Anda ingat namun aman.
            </p>
            <ProfilForm />
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
