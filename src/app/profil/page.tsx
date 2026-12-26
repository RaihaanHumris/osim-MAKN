import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getInitials, ROLE_LABEL } from "@/lib/format";
import { PublicShell } from "@/components/PublicShell";
import { PageHeader } from "@/components/PageHeader";
import { ProfilForm } from "@/app/profil/ProfilForm";

export const dynamic = "force-dynamic";

export default async function ProfilPage() {
  const user = await getSession();
  if (!user) {
    redirect("/login?next=/profil");
  }

  return (
    <PublicShell>
      <PageHeader
        badge="Akun Pengurus"
        title="Profil Saya"
        description="Informasi akun dan pengaturan keamanan password Anda di portal OSIM MAKN Ende."
      />
      <div className="container-osim py-10 sm:py-14">
        <div className="mx-auto max-w-2xl space-y-6">
          <div className="card-osim flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] font-heading text-xl font-bold text-[#065F46]">
              {getInitials(user.nama)}
            </div>
            <div>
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
            </div>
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
