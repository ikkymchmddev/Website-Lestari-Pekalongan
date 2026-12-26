"use client";

import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useState } from "react";

interface ImageUploadProps {
  bucket: "education-media" | "product-media" | "donation-proofs";
  villageId?: string;
  value: string;
  onChange: (url: string) => void;
  label?: string;
  disabled?: boolean;
}

export function ImageUpload({
  bucket,
  villageId,
  value,
  onChange,
  label = "Unggah Foto (JPG, PNG, WebP · maks. 4 MB)",
  disabled = false,
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("bucket", bucket);
      if (villageId) formData.append("village_id", villageId);

      const response = await fetch("/api/uploads", {
        method: "POST",
        body: formData,
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Gagal mengunggah foto.");
      }

      onChange(data.url || data.path);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload gagal.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-[var(--text-ink-muted)]">{label}</p>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-line)] bg-[var(--bg-surface-muted)]/60 px-4 py-2.5 text-sm font-medium text-[var(--text-ink)] transition hover:border-[var(--accent-brand)]">
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-brand)]" />
              Mengunggah ke Storage...
            </>
          ) : (
            <>
              <ImagePlus className="h-4 w-4 text-[var(--accent-brand)]" />
              Pilih Foto
            </>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={handleFileChange}
            disabled={uploading || disabled}
          />
        </label>

        {value && (
          <div className="flex items-center gap-2">
            <span className="max-w-[240px] truncate rounded-lg bg-[var(--bg-surface-muted)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--text-ink-muted)]">
              {value}
            </span>
            <button
              type="button"
              onClick={() => onChange("")}
              className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-950/60"
              aria-label="Hapus foto"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {error && (
        <p className="text-xs text-amber-700 dark:text-amber-300">{error}</p>
      )}
    </div>
  );
}
