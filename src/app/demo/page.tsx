import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Database,
  LayoutDashboard,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";
import { RoleBadge } from "@/components/ui/waste-badge";
import { getPlatformStats } from "@/lib/data/queries";
import { DEMO_ACCOUNTS } from "@/lib/demo-seed";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { formatKg } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Halaman Demo & Data Seed",
  description:
    "Pusat pengujian interaktif WLP dengan data seed Kabupaten Pekalongan, kode pelacakan contoh, dan simulasi peran RBAC.",
};

const DEMO_TRACKING_CODES = [
  { code: "WLP-2026-1001", stage: "Masuk Stok Olahan PKK", village: "Kel. Kajen" },
  { code: "WLP-2026-1002", stage: "Ditimbang & Diverifikasi", village: "Kel. Kepatihan" },
  { code: "WLP-2026-1003", stage: "Dijemput / Diterima", village: "Ds. Kedungjaran" },
  { code: "WLP-2026-1004", stage: "Diajukan", village: "Kel. Kedungwuni Barat" },
];

export default async function DemoPage() {
  const configured = isSupabaseConfigured();
  const stats = await getPlatformStats();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 rounded-3xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 sm:p-10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-brand)]">
            <Sparkles className="h-3.5 w-3.5" />
            Demo &amp; Seed Center
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              configured
                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                : "bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-300"
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            {configured ? "Supabase Live Terhubung" : "Mode Demo Lokal (Fallback Seed)"}
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-ink)] sm:text-4xl">
          Lingkungan Demo Siap Pakai WLP
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-ink-muted)] sm:text-base">
          Seluruh halaman publik, katalog per desa, keranjang WhatsApp, edukasi, dan
          pelacakan setoran sudah terisi data seed 6 desa/kelurahan asli Kabupaten
          Pekalongan. Hubungkan proyek Supabase untuk mengaktifkan database PostgreSQL,
          Auth, dan Storage produksi.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl bg-[var(--bg-canvas)] p-4">
            <p className="text-[11px] text-[var(--text-ink-muted)]">Desa / Bank Sampah</p>
            <p className="font-mono text-2xl font-extrabold text-[var(--accent-brand)]">
              {stats.active_waste_banks}
            </p>
          </div>
          <div className="rounded-2xl bg-[var(--bg-canvas)] p-4">
            <p className="text-[11px] text-[var(--text-ink-muted)]">Sampah Terkelola</p>
            <p className="font-mono text-2xl font-extrabold text-[var(--text-ink)]">
              {formatKg(stats.total_collected_kg)}
            </p>
          </div>
          <div className="rounded-2xl bg-[var(--bg-canvas)] p-4">
            <p className="text-[11px] text-[var(--text-ink-muted)]">Produk Terlacak</p>
            <p className="font-mono text-2xl font-extrabold text-[var(--text-ink)]">
              {stats.total_products}
            </p>
          </div>
          <div className="rounded-2xl bg-[var(--bg-canvas)] p-4">
            <p className="text-[11px] text-[var(--text-ink-muted)]">Panduan Edukasi</p>
            <p className="font-mono text-2xl font-extrabold text-[var(--accent-soga)]">
              {stats.total_articles}
            </p>
          </div>
        </div>
      </div>

      {/* Kartu Simulasi Peran RBAC */}
      <section className="mb-10">
        <h2 className="flex items-center gap-2 text-xl font-extrabold text-[var(--text-ink)]">
          <LayoutDashboard className="h-5 w-5 text-[var(--accent-brand)]" />
          Uji Dashboard Berbasis Peran (RBAC)
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {DEMO_ACCOUNTS.map((acc) => (
            <div
              key={acc.email}
              className="flex flex-col rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5"
            >
              <RoleBadge role={acc.role} />
              <h3 className="mt-3 font-bold text-[var(--text-ink)]">{acc.name}</h3>
              <p className="mt-0.5 font-mono text-[11px] text-[var(--text-ink-muted)]">
                {acc.email}
              </p>
              <p className="mt-2 text-xs text-[var(--text-ink-muted)]">{acc.village}</p>

              <Link
                href={configured ? "/login?next=/dashboard" : `/dashboard?demoRole=${acc.role}`}
                className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-400 dark:text-emerald-950"
              >
                {configured ? "Login Akun" : "Buka Simulasi"}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Kode Pelacakan Contoh & Checklist SQL */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--text-ink)]">
            <SearchCheck className="h-5 w-5 text-[var(--accent-brand)]" />
            Kode Pelacakan Setoran Seed
          </h2>
          <div className="mt-4 space-y-2.5">
            {DEMO_TRACKING_CODES.map((item) => (
              <Link
                key={item.code}
                href={`/lacak?code=${item.code}`}
                className="flex items-center justify-between rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-4 py-3 text-sm transition hover:border-[var(--accent-brand)]"
              >
                <div>
                  <span className="font-mono font-bold text-[var(--accent-brand)]">
                    {item.code}
                  </span>
                  <p className="text-xs text-[var(--text-ink-muted)]">{item.village}</p>
                </div>
                <span className="text-xs font-semibold text-[var(--text-ink)]">
                  {item.stage} →
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--text-ink)]">
            <Terminal className="h-5 w-5 text-[var(--accent-brand)]" />
            Ringkasan Setup Supabase + Vercel
          </h2>
          <ol className="mt-4 space-y-3 text-sm text-[var(--text-ink-muted)]">
            {[
              "Jalankan supabase/migrations/20261227000001_init_wlp_schema.sql di SQL Editor Supabase (9 tabel + RLS + 3 Storage buckets).",
              "Jalankan supabase/migrations/20261227000002_seed_wlp_data.sql untuk mengisi data 6 desa, 8 edukasi, 8 batch, dan 10 produk.",
              "Buat akun Auth di Supabase lalu ubah role di tabel public.profiles menjadi pkk_desa / admin_kabupaten sesuai desa binaan.",
              "Isi NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, dan SUPABASE_SERVICE_ROLE_KEY di Vercel Environment Variables.",
            ].map((step, i) => (
              <li key={i} className="flex gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-brand)]" />
                <span>{step}</span>
              </li>
            ))}
          </ol>

          <div className="mt-5 flex items-center gap-2 rounded-xl bg-[var(--accent-brand-soft)] px-4 py-3 text-xs font-medium text-[var(--accent-brand)]">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            SUPABASE_SERVICE_ROLE_KEY hanya dipakai di server (import &quot;server-only&quot;).
          </div>
        </section>
      </div>
    </div>
  );
}
