"use client";

import Link from "next/link";
import {
  Clock,
  MapPin,
  MessageCircle,
  ShoppingBag,
  Truck,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { cn, formatKg, normalizeWhatsappNumber } from "@/lib/utils";
import type { WasteBank } from "@/types/database";

export function WasteBankDirectoryClient({
  wasteBanks,
}: {
  wasteBanks: WasteBank[];
}) {
  const [selectedKecamatan, setSelectedKecamatan] = useState("");

  const kecamatanList = useMemo(
    () =>
      Array.from(
        new Set(wasteBanks.map((wb) => wb.village?.kecamatan).filter(Boolean)),
      ) as string[],
    [wasteBanks],
  );

  const filtered = useMemo(() => {
    if (!selectedKecamatan) return wasteBanks;
    return wasteBanks.filter(
      (wb) => wb.village?.kecamatan === selectedKecamatan,
    );
  }, [wasteBanks, selectedKecamatan]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedKecamatan("")}
          className={cn(
            "rounded-full border px-4 py-1.5 text-xs font-semibold transition",
            !selectedKecamatan
              ? "border-emerald-800 bg-emerald-800 text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-emerald-950"
              : "border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--text-ink-muted)] hover:border-[var(--accent-brand)]",
          )}
        >
          Semua Kecamatan ({wasteBanks.length})
        </button>
        {kecamatanList.map((kec) => (
          <button
            key={kec}
            type="button"
            onClick={() => setSelectedKecamatan(kec)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-xs font-semibold transition",
              selectedKecamatan === kec
                ? "border-emerald-800 bg-emerald-800 text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-emerald-950"
                : "border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--text-ink-muted)] hover:border-[var(--accent-brand)]",
            )}
          >
            Kec. {kec}
          </button>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((wb) => (
          <article
            key={wb.id}
            className="flex flex-col rounded-3xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-brand)]">
                  Kec. {wb.village?.kecamatan}
                </p>
                <h2 className="mt-0.5 text-lg font-extrabold text-[var(--text-ink)]">
                  {wb.name}
                </h2>
                <p className="text-xs text-[var(--text-ink-muted)]">
                  {wb.village?.name}
                </p>
              </div>
              <span className="rounded-full bg-[var(--accent-brand-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-brand)]">
                {wb.is_active ? "Aktif" : "Nonaktif"}
              </span>
            </div>

            <div className="mt-4 space-y-2 text-xs text-[var(--text-ink-muted)]">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-brand)]" />
                <span>{wb.address}</span>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--accent-brand)]" />
                <span>{wb.operational_hours}</span>
              </p>
              <p className="flex items-center gap-2">
                <Users className="h-3.5 w-3.5 shrink-0 text-[var(--accent-brand)]" />
                <span>
                  PIC: <strong className="text-[var(--text-ink)]">{wb.pic_name}</strong>{" "}
                  · {wb.active_members} nasabah
                </span>
              </p>
            </div>

            <div className="mt-5 rounded-2xl bg-[var(--bg-canvas)] px-4 py-3">
              <p className="text-[11px] text-[var(--text-ink-muted)]">
                Akumulasi Sampah Terkelola
              </p>
              <p className="font-mono text-xl font-extrabold text-[var(--accent-brand)]">
                {formatKg(wb.total_collected_kg)}
              </p>
            </div>

            <div className="mt-auto flex flex-wrap gap-2 pt-5">
              <Link
                href={`/donasi?desa=${wb.village?.slug ?? ""}`}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-800 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-400 dark:text-emerald-950"
              >
                <Truck className="h-3.5 w-3.5" />
                Setor
              </Link>
              <Link
                href={`/produk?desa=${wb.village?.slug ?? ""}`}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold text-[var(--text-ink)] hover:bg-[var(--bg-surface-muted)]"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Produk
              </Link>
              <a
                href={`https://wa.me/${normalizeWhatsappNumber(wb.whatsapp_number)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold text-[var(--accent-brand)] hover:bg-[var(--accent-brand-soft)]"
                aria-label={`Chat WhatsApp ${wb.name}`}
              >
                <MessageCircle className="h-4 w-4" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
