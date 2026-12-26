import Link from "next/link";
import { Leaf, MapPin, Recycle, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-[var(--border-line)] bg-[var(--bg-surface)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-800 text-emerald-50 dark:bg-emerald-500/20 dark:text-emerald-300">
                <Leaf className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-[var(--text-ink)]">
                  Lestari Pekalongan (WLP)
                </p>
                <p className="text-xs text-[var(--text-ink-muted)]">
                  Platform Sirkular 1 Desa 1 Bank Sampah
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--text-ink-muted)]">
              Menghubungkan warga, kader PKK Desa, dan Pemerintah Kabupaten Pekalongan
              dalam ekosistem pemilahan sampah, edukasi terapan, pelacakan setoran, dan
              e-commerce produk daur ulang terlacak per batch produksi.
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-xs text-[var(--text-ink-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[var(--accent-brand)]" />
                Kabupaten Pekalongan, Jawa Tengah
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Recycle className="h-3.5 w-3.5 text-[var(--accent-brand)]" />
                Next.js + Supabase + Vercel
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent-brand)]" />
                RBAC &amp; Row Level Security
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-ink)]">
              Fitur Utama
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--text-ink-muted)]">
              <li>
                <Link href="/edukasi" className="hover:text-[var(--accent-brand)]">
                  Edukasi Pilah &amp; Olah
                </Link>
              </li>
              <li>
                <Link href="/produk" className="hover:text-[var(--accent-brand)]">
                  Katalog Daur Ulang
                </Link>
              </li>
              <li>
                <Link href="/donasi" className="hover:text-[var(--accent-brand)]">
                  Donasi &amp; Setor Sampah
                </Link>
              </li>
              <li>
                <Link href="/lacak" className="hover:text-[var(--accent-brand)]">
                  Lacak Kode Setoran
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-ink)]">
              Ekosistem
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--text-ink-muted)]">
              <li>
                <Link href="/bank-sampah" className="hover:text-[var(--accent-brand)]">
                  Direktori Bank Sampah
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[var(--accent-brand)]">
                  Dashboard Pengurus
                </Link>
              </li>
              <li>
                <Link href="/demo" className="hover:text-[var(--accent-brand)]">
                  Halaman Demo &amp; Seed
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[var(--accent-brand)]">
                  Masuk / Registrasi Warga
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-[var(--border-line)] pt-6 text-xs text-[var(--text-ink-muted)] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Lestari Pekalongan (WLP). Seluruh hak cipta.</p>
          <p>Ditenagai arsitektur cloud-native Vercel &amp; Supabase PostgreSQL.</p>
        </div>
      </div>
    </footer>
  );
}
