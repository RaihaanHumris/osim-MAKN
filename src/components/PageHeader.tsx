import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";

interface PageHeaderProps {
  badge?: string;
  title: string;
  description: string;
  action?: ReactNode;
}

/** Header halaman publik serasi dengan Hero Beranda krem hangat + ornamen sudut hijau & emas */
export function PageHeader({ badge, title, description, action }: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden border-b border-[#E7DFCE] bg-gradient-to-br from-[#FFFDF5] via-[#FBF9F2] to-[#FEF7E6]">
      {/* Ornamen sudut kanan atas */}
      <svg
        className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 sm:h-60 sm:w-60"
        viewBox="0 0 220 220"
        fill="none"
        aria-hidden="true"
      >
        <path d="M90 0C140 35 182 88 220 155V0H90Z" fill="#059669" fillOpacity="0.88" />
        <path
          d="M68 0C122 40 170 98 220 180"
          stroke="#F59E0B"
          strokeWidth="6"
          strokeOpacity="0.85"
        />
        <path
          d="M175 24L180 39L195 44L180 49L175 64L170 49L155 44L170 39Z"
          stroke="#FEF3C7"
          strokeWidth="1.2"
          strokeOpacity="0.55"
        />
      </svg>

      {/* Ornamen sudut kiri bawah */}
      <svg
        className="pointer-events-none absolute -bottom-8 -left-8 h-28 w-28 sm:h-36 sm:w-36"
        viewBox="0 0 140 140"
        fill="none"
        aria-hidden="true"
      >
        <path d="M0 45C40 65 78 100 105 140H0V45Z" fill="#059669" fillOpacity="0.82" />
        <path
          d="M0 28C48 52 90 92 122 140"
          stroke="#F59E0B"
          strokeWidth="5"
          strokeOpacity="0.85"
        />
      </svg>

      <div className="container-osim relative py-10 sm:py-14">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-3">
            {badge && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FCD34D] bg-[#FEF3C7]/90 px-3.5 py-1 text-xs font-bold uppercase tracking-wide text-[#92400E] shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
                <span>{badge}</span>
              </span>
            )}
            <h1 className="font-heading text-3xl font-bold leading-tight tracking-tight text-[#0F172A] sm:text-[40px]">
              {title}
            </h1>
            <p className="max-w-prose text-sm leading-relaxed text-[#57534E] sm:text-base">
              {description}
            </p>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      </div>
    </section>
  );
}
