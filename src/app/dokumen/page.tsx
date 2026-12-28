import { Download, FileText, Lock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { PublicShell } from "@/components/PublicShell";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/EmptyState";
import { formatDateId } from "@/lib/format";

export const dynamic = "force-dynamic";

const KATEGORI_LABEL: Record<string, string> = {
  juknis: "Juknis Lomba",
  edaran: "Surat Edaran",
  rundown: "Rundown Acara",
  laporan: "Laporan / LPJ",
  lainnya: "Lainnya",
};

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default async function DokumenPublikPage() {
  const session = await getSession();
  const isStaff = session?.role === "admin" || session?.role === "pengurus";

  const items = await prisma.dokumen.findMany({
    where: isStaff ? {} : { publik: true },
    orderBy: { created_at: "desc" },
    include: { user: { select: { nama: true } } },
  });

  return (
    <PublicShell>
      <PageHeader
        badge="Arsip & Unduhan"
        title="Dokumen & Juknis OSIM"
        description="Unduh surat edaran resmi, petunjuk teknis (juknis) perlombaan, rundown acara, dan laporan kegiatan OSIM MAKN Ende."
      />

      <div className="container-osim py-10 sm:py-14">
        {items.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="Belum ada dokumen yang dipublikasikan"
            description="Juknis lomba, surat edaran, dan rundown acara akan tampil di sini setelah diunggah pengurus."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((doc) => (
              <div
                key={doc.id_dokumen}
                className="card-osim flex items-center justify-between gap-4 p-5 transition-shadow hover:shadow-md"
              >
                <div className="flex min-w-0 items-start gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#065F46]">
                        {KATEGORI_LABEL[doc.kategori] ?? "Dokumen"}
                      </span>
                      {!doc.publik && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-semibold text-[#92400E]">
                          <Lock className="h-3 w-3" />
                          Internal
                        </span>
                      )}
                    </div>
                    <h2 className="mt-1.5 truncate font-heading text-base font-semibold text-[#0F172A]">
                      {doc.judul}
                    </h2>
                    <p className="mt-0.5 text-xs text-[#64748B] tabular-nums">
                      PDF • {formatSize(doc.ukuran_bytes)} • {formatDateId(doc.created_at)}
                    </p>
                  </div>
                </div>

                <a
                  href={`/api/dokumen/${doc.id_dokumen}/file`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary shrink-0 px-3.5 py-2 text-xs"
                >
                  <Download className="h-4 w-4" />
                  <span className="hidden sm:inline">Unduh</span>
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
