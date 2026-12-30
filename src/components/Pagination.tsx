"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  page: number;
  totalItems: number;
  pageSize?: number;
  onPageChange: (nextPage: number) => void;
  className?: string;
}

function buildPageNumbers(current: number, totalPages: number): Array<number | "..."> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: Array<number | "..."> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(totalPages - 1, current + 1);

  if (start > 2) pages.push("...");
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }
  if (end < totalPages - 1) pages.push("...");
  pages.push(totalPages);
  return pages;
}

export function Pagination({
  page,
  totalItems,
  pageSize = 10,
  onPageChange,
  className = "",
}: PaginationProps) {
  if (totalItems <= pageSize) return null;

  const totalPages = Math.ceil(totalItems / pageSize);
  const current = Math.min(Math.max(1, page), totalPages);
  const startIdx = (current - 1) * pageSize + 1;
  const endIdx = Math.min(totalItems, current * pageSize);
  const pages = buildPageNumbers(current, totalPages);

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 border-b border-[#E7DFCE] bg-[#FBF9F2]/70 px-4 py-2.5 text-xs ${className}`}
    >
      <span className="font-medium tabular-nums text-[#44403C]">
        Menampilkan <strong className="text-[#0F172A]">{startIdx}–{endIdx}</strong> dari{" "}
        <strong className="text-[#0F172A]">{totalItems}</strong> data
      </span>

      <nav aria-label="Navigasi halaman data" className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(current - 1)}
          disabled={current <= 1}
          aria-label="Halaman sebelumnya"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E7DFCE] bg-white text-[#292524] transition hover:bg-[#ECFDF5] hover:text-[#065F46] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {pages.map((item, idx) =>
          item === "..." ? (
            <span
              key={`ellipsis-${idx}`}
              className="inline-flex h-8 min-w-6 items-center justify-center px-1 text-[#64748B]"
            >
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-current={item === current ? "page" : undefined}
              className={`inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 font-semibold tabular-nums transition ${
                item === current
                  ? "border-[#065F46] bg-[#065F46] text-white shadow-sm"
                  : "border-[#E7DFCE] bg-white text-[#292524] hover:bg-[#ECFDF5] hover:text-[#065F46]"
              }`}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(current + 1)}
          disabled={current >= totalPages}
          aria-label="Halaman berikutnya"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E7DFCE] bg-white text-[#292524] transition hover:bg-[#ECFDF5] hover:text-[#065F46] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>
    </div>
  );
}
