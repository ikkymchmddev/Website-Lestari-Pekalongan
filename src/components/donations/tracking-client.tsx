"use client";

import {
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  PackageCheck,
  Scale,
  Search,
  Truck,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { DonationStatusBadge, WasteCategoryBadge } from "@/components/ui/waste-badge";
import {
  DONATION_STATUS_META,
  DONATION_STATUS_PIPELINE,
  PICKUP_METHOD_LABELS,
} from "@/lib/constants";
import { cn, formatDateId, formatKg, maskDonorName } from "@/lib/utils";
import type { DonationTrackingResult, WasteDonation } from "@/types/database";

const SAMPLE_CODES = [
  "WLP-2026-1001",
  "WLP-2026-1002",
  "WLP-2026-1003",
  "WLP-2026-1004",
];

const LOCAL_DONATIONS_KEY = "wlp-demo-donations-v1";

const STEP_ICONS = {
  diajukan: ClipboardCheck,
  dijemput: Truck,
  ditimbang: Scale,
  stok_olahan: PackageCheck,
};

export function TrackingClient({ initialCode = "" }: { initialCode?: string }) {
  const [codeInput, setCodeInput] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DonationTrackingResult | null>(null);

  const fetchTrackingData = useCallback(async (rawCode: string): Promise<{
    data: DonationTrackingResult | null;
    error: string | null;
  }> => {
    const clean = rawCode.trim().toUpperCase();
    if (!clean) return { data: null, error: null };

    try {
      const response = await fetch(
        `/api/donations/track?code=${encodeURIComponent(clean)}`,
      );
      if (response.ok) {
        const payload = await response.json();
        return { data: payload.data as DonationTrackingResult, error: null };
      }

      // Cek fallback localStorage khusus kiriman baru di Mode Demo
      try {
        const saved = JSON.parse(
          window.localStorage.getItem(LOCAL_DONATIONS_KEY) || "[]",
        ) as WasteDonation[];
        const foundLocal = saved.find(
          (d) => d.tracking_code.toUpperCase() === clean,
        );
        if (foundLocal) {
          return {
            data: {
              tracking_code: foundLocal.tracking_code,
              donor_masked: maskDonorName(foundLocal.donor_name),
              village_name: foundLocal.village?.name ?? "-",
              kecamatan: foundLocal.village?.kecamatan ?? "-",
              waste_bank_name: foundLocal.waste_bank?.name ?? "-",
              waste_bank_wa: foundLocal.waste_bank?.whatsapp_number ?? "",
              waste_category: foundLocal.waste_category,
              estimated_weight_kg: foundLocal.estimated_weight_kg,
              actual_weight_kg: foundLocal.actual_weight_kg,
              pickup_method: foundLocal.pickup_method,
              preferred_date: foundLocal.preferred_date,
              status: foundLocal.status,
              status_notes: foundLocal.status_notes,
              created_at: foundLocal.created_at,
              updated_at: foundLocal.updated_at,
              verified_at: foundLocal.verified_at,
            },
            error: null,
          };
        }
      } catch {
        // Abaikan error localStorage
      }

      const payload = await response.json().catch(() => ({}));
      return {
        data: null,
        error: payload.error || "Kode pelacakan tidak ditemukan.",
      };
    } catch {
      return { data: null, error: "Gagal terhubung ke server pelacakan." };
    }
  }, []);

  const performLookup = useCallback(
    async (rawCode: string) => {
      const clean = rawCode.trim().toUpperCase();
      if (!clean) return;
      setLoading(true);
      setError(null);
      setResult(null);
      const outcome = await fetchTrackingData(clean);
      setResult(outcome.data);
      setError(outcome.error);
      setLoading(false);
    },
    [fetchTrackingData],
  );

  useEffect(() => {
    if (!initialCode) return;
    let cancelled = false;
    void (async () => {
      const outcome = await fetchTrackingData(initialCode);
      if (!cancelled) {
        setResult(outcome.data);
        setError(outcome.error);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [initialCode, fetchTrackingData]);

  const activeStepIndex = result
    ? DONATION_STATUS_PIPELINE.indexOf(result.status)
    : -1;

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void performLookup(codeInput);
        }}
        className="rounded-3xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 sm:p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-ink-muted)]" />
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="Masukkan kode setoran (contoh: WLP-2026-1001)"
              className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] py-3 pl-10 pr-4 font-mono text-sm uppercase outline-none focus:border-[var(--accent-brand)]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60 dark:bg-emerald-400 dark:text-emerald-950"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Lacak Status"}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[var(--text-ink-muted)]">Coba kode contoh:</span>
          {SAMPLE_CODES.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => {
                setCodeInput(code);
                void performLookup(code);
              }}
              className="rounded-full border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-1 font-mono font-semibold text-[var(--text-ink)] hover:border-[var(--accent-brand)] hover:text-[var(--accent-brand)]"
            >
              {code}
            </button>
          ))}
        </div>
      </form>

      {error && (
        <div className="rounded-2xl border border-rose-300 bg-rose-50 px-5 py-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      )}

      {result && (
        <div className="rounded-3xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-line)] pb-5">
            <div>
              <p className="text-xs font-medium text-[var(--text-ink-muted)]">
                Kode Pelacakan Setoran
              </p>
              <h2 className="mt-0.5 font-mono text-2xl font-extrabold text-[var(--text-ink)]">
                {result.tracking_code}
              </h2>
              <p className="mt-1 text-sm text-[var(--text-ink-muted)]">
                Penyetor: <strong className="text-[var(--text-ink)]">{result.donor_masked}</strong>{" "}
                · {result.waste_bank_name} ({result.village_name})
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <WasteCategoryBadge category={result.waste_category} />
              <DonationStatusBadge status={result.status} />
            </div>
          </div>

          {/* Stepper 4 Tahap */}
          {result.status === "ditolak" ? (
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
              <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-bold">Setoran Ditolak / Perlu Penyesuaian</p>
                <p className="mt-1">{result.status_notes || DONATION_STATUS_META.ditolak.description}</p>
              </div>
            </div>
          ) : (
            <div className="mt-8 grid gap-4 md:grid-cols-4">
              {DONATION_STATUS_PIPELINE.map((stage, idx) => {
                const Icon = STEP_ICONS[stage as keyof typeof STEP_ICONS];
                const meta = DONATION_STATUS_META[stage];
                const completed = idx <= activeStepIndex;
                const isCurrent = idx === activeStepIndex;
                return (
                  <div
                    key={stage}
                    className={cn(
                      "rounded-2xl border p-4 transition",
                      completed
                        ? "border-emerald-600/50 bg-[var(--accent-brand-soft)]/70"
                        : "border-[var(--border-line)] bg-[var(--bg-canvas)] opacity-65",
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          "flex h-9 w-9 items-center justify-center rounded-xl",
                          completed
                            ? "bg-emerald-800 text-white dark:bg-emerald-400 dark:text-emerald-950"
                            : "bg-[var(--bg-surface-muted)] text-[var(--text-ink-muted)]",
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      {completed && (
                        <CheckCircle2 className="h-4 w-4 text-[var(--accent-brand)]" />
                      )}
                    </div>
                    <p className="mt-3 text-xs font-bold text-[var(--text-ink)]">
                      {idx + 1}. {meta.label}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-ink-muted)]">
                      {meta.description}
                    </p>
                    {isCurrent && (
                      <span className="mt-2 inline-block rounded-full bg-emerald-800 px-2 py-0.5 text-[10px] font-semibold text-white dark:bg-emerald-400 dark:text-emerald-950">
                        Tahap Saat Ini
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <dl className="mt-8 grid gap-4 rounded-2xl bg-[var(--bg-canvas)] p-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-xs text-[var(--text-ink-muted)]">Berat Estimasi</dt>
              <dd className="mt-0.5 font-mono font-bold text-[var(--text-ink)]">
                {formatKg(result.estimated_weight_kg)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--text-ink-muted)]">Berat Aktual Terverifikasi</dt>
              <dd className="mt-0.5 font-mono font-bold text-[var(--accent-brand)]">
                {result.actual_weight_kg !== null
                  ? formatKg(result.actual_weight_kg)
                  : "Menunggu timbangan"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--text-ink-muted)]">Metode Penyerahan</dt>
              <dd className="mt-0.5 font-semibold text-[var(--text-ink)]">
                {PICKUP_METHOD_LABELS[result.pickup_method]}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--text-ink-muted)]">Pembaruan Terakhir</dt>
              <dd className="mt-0.5 font-semibold text-[var(--text-ink)]">
                {formatDateId(result.updated_at)}
              </dd>
            </div>
          </dl>

          {result.status_notes && (
            <div className="mt-4 rounded-xl border border-[var(--border-line)] px-4 py-3 text-xs text-[var(--text-ink-muted)]">
              <strong className="text-[var(--text-ink)]">Catatan Pengurus PKK:</strong>{" "}
              {result.status_notes}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
