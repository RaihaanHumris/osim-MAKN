"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Lock, Search } from "lucide-react";
import { ActivityCard, type ActivityCardItem } from "@/components/ActivityCard";
import { EmptyState } from "@/components/EmptyState";

interface KegiatanClientProps {
  initialItems: ActivityCardItem[];
  isStaff: boolean;
}

export function KegiatanClient({ initialItems, isStaff }: KegiatanClientProps) {
  const [items, setItems] = useState<ActivityCardItem[]>(initialItems);
  const [tab, setTab] = useState<"publik" | "osim">("publik");
  const [status, setStatus] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);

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

  return (
    <div>
      {/* Filter Bar */}
      <div className="card-osim p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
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

          <div className="flex flex-1 flex-col gap-2.5 sm:flex-row md:justify-end">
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

      {/* List */}
      <div className="mt-7">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="card-osim overflow-hidden">
                <div className="aspect-video animate-pulse bg-[#F1F5F9]" />
                <div className="space-y-3 p-6">
                  <div className="h-4 w-28 animate-pulse rounded bg-[#F1F5F9]" />
                  <div className="h-5 w-4/5 animate-pulse rounded bg-[#F1F5F9]" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-[#F1F5F9]" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="Kegiatan tidak ditemukan"
            description="Coba ubah kata kunci pencarian atau pilih filter status yang berbeda."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <ActivityCard key={item.id_kegiatan} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
