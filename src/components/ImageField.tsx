"use client";

import { useRef, useState } from "react";
import { Loader2, Upload, ImageIcon } from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { compressImageIfNeeded, formatFileSizeMb } from "@/lib/compress-image";

const FIVE_MB = 5 * 1024 * 1024;
// Target sedikit di bawah batas payload serverless Vercel (~4.5 MB) agar tidak terkena 413
const COMPRESS_TARGET_BYTES = 4.2 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

interface ImageFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
}

export function ImageField({
  label,
  value,
  onChange,
  placeholder = "/images/kegiatan-maulid.svg atau https://...",
}: ImageFieldProps) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const { showToast } = useToast();

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.has(file.type)) {
      showToast("Format gambar harus JPG, JPEG, PNG, atau WebP.", "error");
      if (fileRef.current) fileRef.current.value = "";
      return;
    }

    setUploading(true);
    try {
      const { file: readyFile, compressed, originalBytes } = await compressImageIfNeeded(
        file,
        FIVE_MB,
        COMPRESS_TARGET_BYTES
      );

      const formData = new FormData();
      formData.append("file", readyFile);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Gagal mengunggah gambar.", "error");
        return;
      }
      onChange(data.url);
      if (compressed) {
        showToast(
          `Foto dikompres otomatis (${formatFileSizeMb(originalBytes)} → ${formatFileSizeMb(readyFile.size)}) dan berhasil diunggah.`
        );
      } else {
        showToast("Gambar berhasil diunggah.");
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Terjadi kesalahan saat mengunggah gambar.",
        "error"
      );
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-700">{label}</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="input-osim flex-1"
          required
        />
        <input
          ref={fileRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="btn-secondary shrink-0"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {uploading ? "Mengunggah..." : "Upload"}
        </button>
      </div>
      <p className="text-xs text-slate-500">
        Format JPG, PNG, atau WebP (jika &gt; 5 MB akan dikompres otomatis) atau tempel URL gambar.
      </p>
      {value ? (
        <div className="mt-2 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Pratinjau"
            className="h-36 w-full object-cover"
          />
        </div>
      ) : (
        <div className="mt-2 flex h-24 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 text-xs text-slate-400">
          <ImageIcon className="mr-1.5 h-4 w-4" />
          Belum ada pratinjau gambar
        </div>
      )}
    </div>
  );
}
