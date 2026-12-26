import type { Metadata } from "next";
import { SearchCheck } from "lucide-react";
import { TrackingClient } from "@/components/donations/tracking-client";

export const metadata: Metadata = {
  title: "Lacak Status Setoran Sampah",
  description:
    "Pantau status donasi/setoran sampah warga dari pengajuan hingga masuk stok olahan PKK desa.",
};

export default async function LacakPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const sp = await searchParams;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-brand)]">
          <SearchCheck className="h-3.5 w-3.5" />
          Pelacakan Transparan
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--text-ink)] sm:text-4xl">
          Lacak Status Setoran Sampah
        </h1>
        <p className="mt-2 text-base text-[var(--text-ink-muted)]">
          Pantau setiap tahapan tanpa menampilkan data pribadi lengkap: Diajukan →
          Dijemput/Diterima → Ditimbang &amp; Diverifikasi → Masuk Stok Olahan PKK.
        </p>
      </div>

      <TrackingClient initialCode={sp.code ?? ""} />
    </div>
  );
}
