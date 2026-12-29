"use client";

import { useState } from "react";
import { Download, Share, Smartphone, X } from "lucide-react";
import { usePWAInstall } from "@/hooks/usePWAInstall";

interface PWAInstallButtonProps {
  variant?: "navbar" | "mobile" | "sidebar";
}

export function PWAInstallButton({
  variant = "navbar",
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  const buttonClasses =
    variant === "sidebar"
      ? "flex w-full items-center gap-3 rounded-lg border border-[#065F46]/25 bg-[#ECFDF5] px-3 py-2 text-sm font-semibold text-[#065F46] transition-colors hover:bg-[#D1FAE5]"
      : variant === "mobile"
        ? "flex w-full items-center justify-center gap-2 rounded-lg border border-[#065F46] bg-[#ECFDF5] px-4 py-2.5 text-sm font-semibold text-[#065F46] transition-colors hover:bg-[#D1FAE5]"
        : "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#065F46]/30 bg-[#ECFDF5] px-2.5 py-2 text-sm font-semibold text-[#065F46] transition-colors hover:bg-[#D1FAE5] xl:px-3";

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={buttonClasses}
        aria-label="Install Aplikasi"
        title="Install Aplikasi"
      >
        <Download className="h-4 w-4 shrink-0" />
        <span className={variant === "navbar" ? "hidden xl:inline" : undefined}>
          {variant === "navbar" ? "Install" : "Install Aplikasi"}
        </span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={buttonClasses}
          aria-label="Install Aplikasi"
          title="Install Aplikasi"
        >
          <Smartphone className="h-4 w-4 shrink-0" />
          <span className={variant === "navbar" ? "hidden xl:inline" : undefined}>
            {variant === "navbar" ? "Install" : "Install di iPhone/iPad"}
          </span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#065F46]">
                    <Smartphone className="h-5 w-5" />
                  </span>
                  <h3
                    id="ios-install-title"
                    className="font-heading text-base font-bold text-[#0F172A]"
                  >
                    Install OSIM MAKN Ende
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9]"
                  aria-label="Tutup panduan"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <ol className="mt-4 space-y-2.5 text-sm text-[#475569]">
                <li className="flex items-start gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#ECFDF5] text-xs font-bold text-[#065F46]">
                    1
                  </span>
                  <span>
                    Ketuk tombol{" "}
                    <strong className="inline-flex items-center gap-1 text-[#0F172A]">
                      Share <Share className="inline h-3.5 w-3.5" />
                    </strong>{" "}
                    pada bilah navigasi Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#ECFDF5] text-xs font-bold text-[#065F46]">
                    2
                  </span>
                  <span>
                    Gulir ke bawah lalu pilih{" "}
                    <strong className="text-[#0F172A]">
                      Tambahkan ke Layar Utama (Add to Home Screen)
                    </strong>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#ECFDF5] text-xs font-bold text-[#065F46]">
                    3
                  </span>
                  <span>
                    Ketuk <strong className="text-[#0F172A]">Tambah</strong> di
                    pojok kanan atas.
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="btn-primary mt-5 w-full"
              >
                Mengerti
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
