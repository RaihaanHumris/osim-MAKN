"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Expand, Images, X } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";

export interface GaleriItem {
  id_galeri: number;
  judul: string;
  foto: string;
  id_kegiatan: number | null;
  kegiatan: {
    id_kegiatan: number;
    judul: string;
  } | null;
}

interface GaleriClientProps {
  items: GaleriItem[];
  kegiatanOptions: { id_kegiatan: number; judul: string }[];
  initialKegiatanFilter: string;
}

export function GaleriClient({
  items,
  kegiatanOptions,
  initialKegiatanFilter,
}: GaleriClientProps) {
  const [filter, setFilter] = useState(initialKegiatanFilter);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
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

  const filtered = useMemo(() => {
    if (filter === "all") return items;
    if (filter === "none") return items.filter((item) => item.id_kegiatan === null);
    const id = Number(filter);
    return items.filter((item) => item.id_kegiatan === id);
  }, [items, filter]);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const showPrev = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + filtered.length) % filtered.length
    );
  }, [filtered.length]);

  const showNext = useCallback(() => {
    setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % filtered.length));
  }, [filtered.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, closeLightbox, showPrev, showNext]);

  const activePhoto = lightboxIndex !== null ? filtered[lightboxIndex] : null;

  return (
    <div>
      <div className="card-osim flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <p className="text-sm text-[#475569]">
          Menampilkan{" "}
          <span className="font-bold text-[#0F172A] tabular-nums">{filtered.length}</span>{" "}
          dokumentasi foto
        </p>
        <select
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setLightboxIndex(null);
          }}
          className="input-osim sm:w-80"
          aria-label="Filter galeri berdasarkan kegiatan"
        >
          <option value="all">Semua Foto</option>
          <option value="none">Galeri Umum (Tanpa Kegiatan)</option>
          {kegiatanOptions.map((keg) => (
            <option key={keg.id_kegiatan} value={String(keg.id_kegiatan)}>
              {keg.judul}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-7">
        {filtered.length === 0 ? (
          <EmptyState
            icon={Images}
            title="Belum ada foto untuk filter ini"
            description="Coba pilih kegiatan lain atau tampilkan semua foto galeri."
          />
        ) : (
          <div
            className={
              isPWA
                ? "grid grid-cols-2 gap-3"
                : "grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3"
            }
          >
            {filtered.map((item, idx) => (
              <button
                key={item.id_galeri}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className={`group relative aspect-[4/3] overflow-hidden rounded-xl border border-[#E7DFCE] bg-[#F1F5F9] text-left shadow-sm transition-all duration-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#065F46] ${
                  !isPWA && idx === 0 && filtered.length >= 4
                    ? "lg:col-span-2 lg:aspect-[16/9]"
                    : ""
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.foto}
                  alt={item.judul}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/15 to-transparent opacity-90 transition group-hover:opacity-100" />
                <span
                  className={`absolute flex items-center justify-center rounded-lg bg-white/15 text-white opacity-0 backdrop-blur-md transition group-hover:opacity-100 ${
                    isPWA
                      ? "right-2 top-2 h-7 w-7"
                      : "right-2.5 top-2.5 h-7 w-7 sm:right-4 sm:top-4 sm:h-9 sm:w-9"
                  }`}
                >
                  <Expand className={isPWA ? "h-3.5 w-3.5" : "h-3.5 w-3.5 sm:h-4 sm:w-4"} />
                </span>
                <div
                  className={`absolute inset-x-0 bottom-0 ${
                    isPWA ? "p-2.5" : "p-2.5 sm:p-4 lg:p-5"
                  }`}
                >
                  <span
                    className={`inline-flex max-w-full truncate rounded-full bg-[#065F46]/90 font-medium text-[#ECFDF5] backdrop-blur-sm ${
                      isPWA
                        ? "px-2 py-0.5 text-[10px]"
                        : "px-2 py-0.5 text-[10px] sm:px-2.5 sm:text-[11px]"
                    }`}
                  >
                    {item.kegiatan?.judul ?? "Galeri Umum OSIM"}
                  </span>
                  <h3
                    className={`mt-1 line-clamp-1 font-heading font-semibold text-white ${
                      isPWA ? "text-xs" : "text-xs sm:mt-1.5 sm:text-base"
                    }`}
                  >
                    {item.judul}
                  </h3>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {activePhoto && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/90 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.judul}
          onClick={closeLightbox}
        >
          <button
            type="button"
            onClick={closeLightbox}
            className="absolute right-4 top-4 rounded-lg bg-white/10 p-2.5 text-white transition hover:bg-white/20"
            aria-label="Tutup lightbox"
          >
            <X className="h-5 w-5" />
          </button>

          {filtered.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showPrev();
                }}
                className="absolute left-3 rounded-lg bg-white/10 p-3 text-white transition hover:bg-white/20 sm:left-6"
                aria-label="Foto sebelumnya"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showNext();
                }}
                className="absolute right-3 rounded-lg bg-white/10 p-3 text-white transition hover:bg-white/20 sm:right-6"
                aria-label="Foto berikutnya"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div
            className="flex max-h-[90vh] max-w-4xl flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activePhoto.foto}
              alt={activePhoto.judul}
              className="max-h-[70vh] w-auto rounded-xl object-contain shadow-2xl"
            />
            <div className="mt-4 flex flex-col items-center gap-2 text-center text-white">
              <p className="font-heading text-lg font-bold">{activePhoto.judul}</p>
              <p className="text-sm text-[#94A3B8] tabular-nums">
                {activePhoto.kegiatan?.judul ?? "Galeri Umum OSIM"} • {lightboxIndex + 1} /{" "}
                {filtered.length}
              </p>
              {activePhoto.kegiatan && (
                <Link
                  href={`/kegiatan/${activePhoto.kegiatan.id_kegiatan}`}
                  onClick={closeLightbox}
                  className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-[#065F46] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#047857]"
                >
                  <span>Lihat Detail Kegiatan</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
