"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Loader2, Trash2 } from "lucide-react";
import { getInitials } from "@/lib/format";
import { useToast } from "@/components/ToastProvider";

const MAX_BYTES = 3 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

interface ProfilePhotoUploaderProps {
  userId: number;
  nama: string;
  initialUrl: string | null;
  onUpdated?: (nextUrl: string | null) => void;
}

export function ProfilePhotoUploader({
  userId,
  nama,
  initialUrl,
  onUpdated,
}: ProfilePhotoUploaderProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(initialUrl);
  const [busy, setBusy] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ALLOWED_TYPES.has(file.type)) {
      showToast("Format foto harus JPG, JPEG, PNG, atau WebP.", "error");
      return;
    }
    if (file.size === 0 || file.size > MAX_BYTES) {
      showToast("Ukuran foto profil maksimal 3 MB.", "error");
      return;
    }

    setBusy(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`/api/users/${userId}/foto`, {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal mengunggah foto profil.", "error");
        return;
      }
      const nextUrl: string | null = json.data?.foto_profil ?? null;
      setPhotoUrl(nextUrl);
      onUpdated?.(nextUrl);
      showToast("Foto profil berhasil diperbarui. Foto lama otomatis dihapus.");
      router.refresh();
    } catch {
      showToast("Terjadi kesalahan koneksi saat mengunggah foto.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!photoUrl) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/users/${userId}/foto`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menghapus foto profil.", "error");
        return;
      }
      setPhotoUrl(null);
      onUpdated?.(null);
      showToast("Foto profil berhasil dihapus dari storage.");
      router.refresh();
    } catch {
      showToast("Terjadi kesalahan koneksi saat menghapus foto.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#ECFDF5] font-heading text-xl font-bold text-[#065F46]">
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl} alt={`Foto profil ${nama}`} className="h-full w-full object-cover" />
        ) : (
          getInitials(nama)
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
            disabled={busy}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="btn-secondary px-3.5 py-1.5 text-xs"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
            {photoUrl ? "Ganti Foto" : "Unggah Foto"}
          </button>
          {photoUrl && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Hapus
            </button>
          )}
        </div>
        <p className="text-[11px] text-[#64748B]">
          JPG/PNG/WebP, maks. 3 MB. Hanya 1 foto — foto lama langsung terhapus saat diganti.
        </p>
      </div>
    </div>
  );
}
