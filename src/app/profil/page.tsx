import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getInitials, ROLE_LABEL } from "@/lib/format";
import { PublicShell } from "@/components/PublicShell";
import { ProfilForm } from "@/app/profil/ProfilForm";

export const dynamic = "force-dynamic";

export default async function ProfilPage() {
  const user = await getSession();
  if (!user) {
    redirect("/login?next=/profil");
  }

  return (
    <PublicShell>
      <div className="container-osim py-10 sm:py-12">
        <div className="mx-auto max-w-2xl space-y-6">
          <div>
            <h1 className="font-heading text-3xl font-bold text-slate-900">Profil Saya</h1>
            <p className="mt-1 text-sm text-slate-600">
              Informasi akun dan pengaturan keamanan password Anda.
            </p>
          </div>

          <div className="card-osim flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-heading text-xl font-bold text-[#047857]">
              {getInitials(user.nama)}
            </div>
            <div>
              <h2 className="font-heading text-xl font-semibold text-slate-900">{user.nama}</h2>
              <p className="text-sm text-slate-600">@{user.username}</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-medium text-[#047857]">
                  {ROLE_LABEL[user.role]}
                </span>
                {user.kelas && (
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-medium text-slate-700">
                    Kelas {user.kelas}
                  </span>
                )}
                {user.jabatan && (
                  <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 font-medium text-blue-700">
                    {user.jabatan.nama_jabatan} ({user.jabatan.bidang})
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="card-osim p-6">
            <h3 className="font-heading text-lg font-semibold text-slate-900">Ubah Password</h3>
            <p className="mb-5 mt-1 text-sm text-slate-600">
              Pastikan password baru mudah Anda ingat namun aman.
            </p>
            <ProfilForm />
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
