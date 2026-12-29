import type { ReactNode } from "react";

interface PageHeaderProps {
  badge?: string;
  title: string;
  description: string;
  action?: ReactNode;
}

/** Header halaman publik konsisten dengan gaya Beranda OSIM MAKN Ende (pola geometris Islami halus) */
export function PageHeader({ badge, title, description, action }: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden border-b border-[#E7DFCE] bg-gradient-to-b from-[#FFFDF5] to-[#FBF9F2]">
      <svg
        className="pointer-events-none absolute right-0 top-0 h-72 w-72 text-[#065F46] opacity-5"
        viewBox="0 0 200 200"
        fill="none"
        aria-hidden="true"
      >
        <pattern id="islamic-geo-page" width="40" height="40" patternUnits="userSpaceOnUse">
          <path
            d="M20 0L25 15L40 20L25 25L20 40L15 25L0 20L15 15Z"
            stroke="currentColor"
            strokeWidth="1"
          />
          <circle cx="20" cy="20" r="6" stroke="currentColor" strokeWidth="0.75" />
        </pattern>
        <rect width="200" height="200" fill="url(#islamic-geo-page)" />
      </svg>

      <div className="container-osim relative py-10 sm:py-14">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-3">
            {badge && (
              <span className="badge-pill">
                <span className="h-2 w-2 rounded-full bg-[#10B981]" aria-hidden="true" />
                <span>{badge}</span>
              </span>
            )}
            <h1 className="font-heading text-3xl font-bold leading-tight tracking-tight text-[#0F172A] sm:text-[40px]">
              {title}
            </h1>
            <p className="max-w-prose text-sm leading-relaxed text-[#475569] sm:text-base">
              {description}
            </p>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      </div>
    </section>
  );
}
