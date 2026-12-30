"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

export function AccountInfoForm({
  initialNama,
  initialUsername,
}: {
  initialNama: string;
  initialUsername: string;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [nama, setNama] = useState(initialNama);
  const [username, setUsername] = useState(initialUsername);
  const [saving, setSaving] = useState(false);

  const unchanged =
    nama.trim() === initialNama && username.trim() === initialUsername;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nama, username }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal memperbarui profil.", "error");
        return;
      }
      setNama(json.data.nama);
      setUsername(json.data.username);
      showToast(json.message || "Nama dan username berhasil diperbarui.");
      router.refresh();
    } catch {
      showToast("Terjadi kesalahan koneksi.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="profil-nama" className="mb-1.5 block text-sm font-medium text-slate-700">
          Nama Lengkap
        </label>
        <input
          id="profil-nama"
          type="text"
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          className="input-osim"
          minLength={2}
          maxLength={100}
          required
        />
      </div>

      <div>
        <label
          htmlFor="profil-username"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Username Login
        </label>
        <input
          id="profil-username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="input-osim"
          minLength={3}
          maxLength={50}
          pattern="[a-zA-Z0-9._-]+"
          required
        />
        <p className="mt-1 text-xs text-[#57534E]">
          Hanya boleh huruf, angka, titik (.), garis bawah (_), atau strip (-). Gunakan username
          baru ini saat login berikutnya.
        </p>
      </div>

      <button type="submit" disabled={saving || unchanged} className="btn-primary">
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        {saving ? "Menyimpan..." : "Simpan Perubahan"}
      </button>
    </form>
  );
}
