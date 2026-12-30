"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  LayoutGrid,
  Lock,
  Search,
} from "lucide-react";
import { ActivityCard, type ActivityCardItem } from "@/components/ActivityCard";
import { EmptyState } from "@/components/EmptyState";

interface KegiatanClientProps {
  initialItems: ActivityCardItem[];
  isStaff: boolean;
}

function getCountdownLabel(dateInput: string | Date): string | null {
  const target = new Date(dateInput);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfTarget = new Date(
    target.getFullYear(),
    target.getMonth(),
    target.getDate()
  ).getTime();
  const diffDays = Math.round((startOfTarget - startOfToday) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return null;
  if (diffDays === 0) return "Hari ini";
  if (diffDays === 1) return "Besok";
  return `${diffDays} hari lagi`;
}

const DAY_NAMES = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

export function KegiatanClient({ initialItems, isStaff }: KegiatanClientProps) {
  const [items, setItems] = useState<ActivityCardItem[]>(initialItems);
  const [tab, setTab] = useState<"publik" | "osim">("publik");
  const [status, setStatus] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "calendar">("grid");
  const [calMonth, setCalMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [isPWA, setIsPWA] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(display-mode: standalone)");
    const update = () => {
      const iosStandalone =
        (window.navigator as unknown as { standalone?: boolean }).standalone === true;
      setIsPWA(mq.matches || iosStandalone);
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set("kategori", isStaff ? tab : "publik");
        if (status !== "all") params.set("status", status);
        if (query.trim()) params.set("q", query.trim());

        const res = await fetch(`/api/kegiatan?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const json = await res.json();
        setItems(json.data ?? []);
      } catch {
        // ignore abort errors
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [tab, status, query, isStaff]);

  const calendarCells = useMemo(() => {
    const year = calMonth.getFullYear();
    const month = calMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const byDay = new Map<number, ActivityCardItem[]>();
    for (const item of items) {
      const d = new Date(item.tanggal_kegiatan);
      if (d.getFullYear() === year && d.getMonth() === month) {
        const day = d.getDate();
        const list = byDay.get(day) ?? [];
        list.push(item);
        byDay.set(day, list);
      }
    }

    const cells: ({ day: number; events: ActivityCardItem[] } | null)[] = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({ day, events: byDay.get(day) ?? [] });
    }
    return cells;
  }, [calMonth, items]);

  const monthLabel = new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(calMonth);

  return (
    <div>
      {/* Filter Bar */}
      <div className="card-osim p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            {isStaff && (
              <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-1">
                <button
                  type="button"
                  onClick={() => setTab("publik")}
                  className={`rounded-md px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                    tab === "publik"
                      ? "bg-white text-[#065F46] shadow-sm"
                      : "text-[#475569] hover:text-[#0F172A]"
                  }`}
                >
                  Kegiatan Publik
                </button>
                <button
                  type="button"
                  onClick={() => setTab("osim")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                    tab === "osim"
                      ? "bg-[#D97706] text-[#0F172A] shadow-sm"
                      : "text-[#92400E] hover:bg-[#FEF3C7]"
                  }`}
                >
                  <Lock className="h-3.5 w-3.5" />
                  Internal OSIM
                </button>
              </div>
            )}

            <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-1">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === "grid"
                    ? "bg-white text-[#065F46] shadow-sm"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Kartu
              </button>
              <button
                type="button"
                onClick={() => setViewMode("calendar")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === "calendar"
                    ? "bg-white text-[#065F46] shadow-sm"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                <CalendarDays className="h-3.5 w-3.5" />
                Kalender
              </button>
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-2.5 sm:flex-row lg:justify-end">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari judul kegiatan..."
                className="input-osim pl-9"
              />
            </div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="input-osim sm:w-48"
              aria-label="Filter status kegiatan"
            >
              <option value="all">Semua Status</option>
              <option value="published">Sedang Berjalan</option>
              <option value="selesai">Selesai</option>
              {isStaff && <option value="draft">Draft (Milik Saya)</option>}
            </select>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mt-7">
        {loading ? (
          <div
            className={
              isPWA
                ? "grid grid-cols-2 gap-3"
                : "grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3"
            }
          >
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="card-osim overflow-hidden">
                <div className="aspect-video animate-pulse bg-[#F1F5F9]" />
                <div className={isPWA ? "space-y-2 p-3" : "space-y-2 p-3 sm:space-y-3 sm:p-6"}>
                  <div className="h-3.5 w-20 animate-pulse rounded bg-[#F1F5F9] sm:h-4 sm:w-28" />
                  <div className="h-4 w-4/5 animate-pulse rounded bg-[#F1F5F9] sm:h-5" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-[#F1F5F9] sm:h-4" />
                </div>
              </div>
            ))}
          </div>
        ) : viewMode === "calendar" ? (
          <div className="space-y-4">
            <div className="card-osim overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3.5 sm:px-5 sm:py-4">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDay(null);
                    setCalMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
                  }}
                  className="btn-secondary px-3 py-1.5"
                  aria-label="Bulan sebelumnya"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <h2 className="font-heading text-base font-bold capitalize text-[#0F172A] sm:text-lg">
                  {monthLabel}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDay(null);
                    setCalMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
                  }}
                  className="btn-secondary px-3 py-1.5"
                  aria-label="Bulan berikutnya"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-7 border-b border-[#E2E8F0] bg-[#F8FAFC] text-center text-xs font-semibold text-[#64748B]">
                {DAY_NAMES.map((day) => (
                  <div key={day} className="py-2.5">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 divide-x divide-y divide-[#E2E8F0]">
                {calendarCells.map((cell, idx) => {
                  const isSelected = cell !== null && selectedDay === cell.day;
                  return (
                    <div
                      key={idx}
                      className={`min-h-[54px] p-1 sm:min-h-[108px] sm:p-2 ${
                        cell ? (isSelected ? "bg-[#ECFDF5]" : "bg-white") : "bg-[#F8FAFC]/60"
                      }`}
                    >
                      {cell && (
                        <>
                          {/* Mobile: angka + titik indikator yang bisa diklik */}
                          <button
                            type="button"
                            onClick={() => setSelectedDay(cell.day)}
                            className="flex h-full w-full flex-col items-center justify-center gap-1 rounded-md py-1 sm:hidden"
                          >
                            <span
                              className={`text-xs font-semibold tabular-nums ${
                                isSelected ? "text-[#065F46]" : "text-[#475569]"
                              }`}
                            >
                              {cell.day}
                            </span>
                            {cell.events.length > 0 && (
                              <span className="flex items-center gap-0.5">
                                {cell.events.slice(0, 3).map((ev) => (
                                  <span
                                    key={ev.id_kegiatan}
                                    className="h-1.5 w-1.5 rounded-full bg-[#059669]"
                                  />
                                ))}
                              </span>
                            )}
                          </button>

                          {/* Desktop: angka + label kegiatan langsung */}
                          <div className="hidden sm:block">
                            <span className="text-xs font-semibold tabular-nums text-[#475569]">
                              {cell.day}
                            </span>
                            <div className="mt-1 space-y-1">
                              {cell.events.map((ev) => (
                                <Link
                                  key={ev.id_kegiatan}
                                  href={`/kegiatan/${ev.id_kegiatan}`}
                                  className="block truncate rounded bg-[#ECFDF5] px-1.5 py-0.5 text-[11px] font-semibold text-[#065F46] hover:bg-[#065F46] hover:text-white"
                                  title={ev.judul}
                                >
                                  {ev.judul}
                                </Link>
                              ))}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Panel detail tanggal terpilih di mobile */}
            {selectedDay !== null && (
              <div className="card-osim space-y-2.5 p-4 sm:hidden">
                <p className="text-xs font-bold uppercase tracking-wide text-[#065F46]">
                  Agenda Tanggal {selectedDay} {monthLabel}
                </p>
                {(() => {
                  const found = calendarCells.find((c) => c?.day === selectedDay);
                  const events = found?.events ?? [];
                  if (events.length === 0) {
                    return <p className="text-xs text-[#64748B]">Tidak ada kegiatan pada tanggal ini.</p>;
                  }
                  return events.map((ev) => (
                    <Link
                      key={ev.id_kegiatan}
                      href={`/kegiatan/${ev.id_kegiatan}`}
                      className="block rounded-lg border border-[#E7DFCE] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#0F172A] hover:border-[#059669]"
                    >
                      {ev.judul}
                    </Link>
                  ));
                })()}
              </div>
            )}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="Kegiatan tidak ditemukan"
            description="Coba ubah kata kunci pencarian atau pilih filter status yang berbeda."
          />
        ) : (
          <div
            className={
              isPWA
                ? "grid grid-cols-2 gap-3"
                : "grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3"
            }
          >
            {items.map((item) => {
              const countdown =
                item.status === "published" ? getCountdownLabel(item.tanggal_kegiatan) : null;
              return (
                <div key={item.id_kegiatan} className="relative flex flex-col">
                  {countdown && (
                    <span
                      className={`pointer-events-none absolute z-10 inline-flex items-center gap-1 rounded-full bg-[#D97706] font-bold text-[#0F172A] shadow-sm ${
                        isPWA
                          ? "right-1.5 top-1.5 px-1.5 py-0.5 text-[10px]"
                          : "right-1.5 top-1.5 px-1.5 py-0.5 text-[10px] sm:right-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[11px]"
                      }`}
                    >
                      <Clock className={isPWA ? "h-2.5 w-2.5" : "h-2.5 w-2.5 sm:h-3 sm:w-3"} />
                      {countdown}
                    </span>
                  )}
                  <ActivityCard item={item} compact={isPWA} />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
