"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

export function ShareButton({ title }: { title: string }) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      showToast(`Tautan "${title}" berhasil disalin.`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("Gagal menyalin tautan.", "error");
    }
  }

  return (
    <button type="button" onClick={handleCopy} className="btn-secondary px-3.5 py-2 text-xs">
      {copied ? (
        <Check className="h-4 w-4 text-[#065F46]" />
      ) : (
        <Link2 className="h-4 w-4 text-[#065F46]" />
      )}
      <span>{copied ? "Tersalin" : "Salin Tautan"}</span>
    </button>
  );
}
