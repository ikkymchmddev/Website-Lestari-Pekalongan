import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Coins,
  Leaf,
  PackageCheck,
  Recycle,
  SearchCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import { ProductCard } from "@/components/products/product-card";
import { WasteCategoryBadge } from "@/components/ui/waste-badge";
import {
  getEducationArticles,
  getPlatformStats,
  getProducts,
  getWasteBanks,
} from "@/lib/data/queries";
import { formatKg, formatNumber, formatRupiah } from "@/lib/utils";

export default async function HomePage() {
  const [stats, featuredProducts, articles, wasteBanks] = await Promise.all([
    getPlatformStats(),
    getProducts({ featured: true }),
    getEducationArticles(),
    getWasteBanks(),
  ]);

  return (
    <div>
      {/* Hero Section */}
      <section className="pattern-kawung-subtle relative overflow-hidden border-b border-[var(--border-line)]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-700/20 bg-[var(--accent-brand-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-brand)]">
              <Leaf className="h-3.5 w-3.5" />
              Gerakan 1 Desa 1 Bank Sampah · Kabupaten Pekalongan
            </span>

            <h1 className="mt-5 text-4xl font-extrabold leading-[1.12] tracking-tight text-[var(--text-ink)] sm:text-5xl">
              Dari Pilahan Rumah Tangga Menjadi{" "}
              <span className="text-[var(--accent-brand)]">Ekonomi Sirkular</span>{" "}
              Desa.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--text-ink-muted)] sm:text-lg">
              Lestari Pekalongan (WLP) menghubungkan warga, kader PKK Desa, dan
              Pemerintah Kabupaten untuk mengedukasi pemilahan, melacak setoran sampah,
              dan memasarkan produk daur ulang terlacak per batch produksi.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/donasi"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-800 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-900 dark:bg-emerald-400 dark:text-emerald-950 dark:hover:bg-emerald-300"
              >
                <Truck className="h-4 w-4" />
                Setor / Jemput Sampah
              </Link>
              <Link
                href="/produk"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-line)] bg-[var(--bg-surface)] px-6 py-3 text-sm font-semibold text-[var(--text-ink)] transition hover:bg-[var(--bg-surface-muted)]"
              >
                <ShoppingBag className="h-4 w-4 text-[var(--accent-brand)]" />
                Belanja Daur Ulang
              </Link>
              <Link
                href="/lacak"
                className="inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-[var(--accent-brand)] hover:underline"
              >
                <SearchCheck className="h-4 w-4" />
                Lacak Setoran
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-[var(--border-line)] bg-[var(--bg-surface)] shadow-xl">
              <div className="relative aspect-[16/10] w-full">
                <Image
                  src="/images/hero-wlp.jpg"
                  alt="Kader PKK Pekalongan memilah dan mengolah hasil Bank Sampah Desa"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="grid grid-cols-3 divide-x divide-[var(--border-line)] border-t border-[var(--border-line)] bg-[var(--bg-surface)] px-2 py-3.5 text-center">
                <div>
                  <p className="font-mono text-lg font-bold text-[var(--accent-brand)] sm:text-xl">
                    {formatNumber(stats.active_waste_banks)}
                  </p>
                  <p className="text-[11px] font-medium text-[var(--text-ink-muted)]">
                    Bank Sampah Aktif
                  </p>
                </div>
                <div>
                  <p className="font-mono text-lg font-bold text-[var(--text-ink)] sm:text-xl">
                    {formatKg(stats.total_collected_kg)}
                  </p>
                  <p className="text-[11px] font-medium text-[var(--text-ink-muted)]">
                    Sampah Terkelola
                  </p>
                </div>
                <div>
                  <p className="font-mono text-lg font-bold text-[var(--accent-soga)] sm:text-xl">
                    {formatNumber(stats.total_products)}
                  </p>
                  <p className="text-[11px] font-medium text-[var(--text-ink-muted)]">
                    Produk Daur Ulang
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Alur Pilah -> Olah -> Ekonomi */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-brand)]">
              Metodologi WLP
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[var(--text-ink)] sm:text-3xl">
              Alur Pilah → Olah → Bernilai Ekonomi
            </h2>
          </div>
          <Link
            href="/edukasi"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-brand)] hover:underline"
          >
            Semua Panduan Edukasi
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            {
              step: "01",
              icon: Recycle,
              title: "Pilah dari Rumah",
              desc: "Pisahkan plastik sachet, perca batik, minyak jelantah, organik, kertas, logam, kaca, dan e-waste menggunakan panduan visual WLP.",
            },
            {
              step: "02",
              icon: PackageCheck,
              title: "Setor & Verifikasi PKK",
              desc: "Ajukan jadwal jemput atau antar ke Bank Sampah desa. Pantau status transparan: Diajukan → Dijemput → Ditimbang → Stok Olahan.",
            },
            {
              step: "03",
              icon: Coins,
              title: "Produk Terlacak & Ekonomi Desa",
              desc: "Bahan terolah masuk ke batch produksi resmi PKK, dipasarkan lewat e-commerce WLP, dan dipesan langsung via WhatsApp pengurus desa.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-brand-soft)] text-[var(--accent-brand)]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-2xl font-extrabold text-[var(--border-line)]">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-[var(--text-ink)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-ink-muted)]">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Produk Unggulan */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-brand)]">
              E-Commerce Daur Ulang
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[var(--text-ink)] sm:text-3xl">
              Kriya Pilihan Asli Desa Pekalongan
            </h2>
            <p className="mt-1 text-sm text-[var(--text-ink-muted)]">
              Setiap produk dilengkapi badge asal Bank Sampah dan kode batch produksi resmi.
            </p>
          </div>
          <Link
            href="/produk"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-brand)] hover:underline"
          >
            Jelajahi Semua Produk ({stats.total_products})
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.slice(0, 6).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Panduan Edukasi Terbaru */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-brand)]">
              Pusat Edukasi
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[var(--text-ink)] sm:text-3xl">
              Panduan Pengolahan Sampah Terapan
            </h2>
          </div>
          <Link
            href="/edukasi"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-brand)] hover:underline"
          >
            Lihat {stats.total_articles} Panduan
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {articles.slice(0, 3).map((article) => (
            <Link
              key={article.id}
              href={`/edukasi/${article.slug}`}
              className="group flex flex-col rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <WasteCategoryBadge category={article.waste_category} compact />
                <span className="font-mono text-xs font-semibold text-[var(--accent-brand)]">
                  ~{formatRupiah(article.estimated_value_per_kg)}/kg
                </span>
              </div>
              <h3 className="mt-3 text-lg font-bold leading-snug text-[var(--text-ink)] group-hover:text-[var(--accent-brand)]">
                {article.title}
              </h3>
              <p className="mt-2 line-clamp-2 text-sm text-[var(--text-ink-muted)]">
                {article.summary}
              </p>
              <div className="mt-auto flex items-center gap-1.5 pt-4 text-xs font-semibold text-[var(--text-ink)] group-hover:text-[var(--accent-brand)]">
                <BookOpen className="h-3.5 w-3.5" />
                Pelajari langkah pilah &amp; olah
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Direktori 1 Desa 1 Bank Sampah Preview */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 sm:p-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent-brand)]">
                <Building2 className="h-3.5 w-3.5" />
                Jaringan Desa &amp; Kelurahan
              </span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[var(--text-ink)] sm:text-3xl">
                Direktori 1 Desa 1 Bank Sampah
              </h2>
            </div>
            <Link
              href="/bank-sampah"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-brand)] hover:underline"
            >
              Lihat Direktori Lengkap
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {wasteBanks.map((wb) => (
              <div
                key={wb.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-line)] bg-[var(--bg-canvas)] p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-[var(--text-ink)]">{wb.name}</h3>
                      <p className="text-xs text-[var(--text-ink-muted)]">
                        {wb.village?.name} · Kec. {wb.village?.kecamatan}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-brand-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-brand)]">
                      <CheckCircle2 className="h-3 w-3" />
                      Aktif
                    </span>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[var(--border-line)] pt-3 text-xs">
                  <span className="font-mono font-semibold text-[var(--text-ink)]">
                    {formatKg(wb.total_collected_kg)} terkumpul
                  </span>
                  <span className="text-[var(--text-ink-muted)]">
                    {wb.active_members} nasabah
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl bg-emerald-900 p-6 text-white dark:bg-emerald-950/90 sm:flex-row sm:items-center">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                Siap diuji coba langsung
              </p>
              <h3 className="mt-1 text-lg font-bold">
                Ingin melihat alur Warga, PKK Desa, dan Admin Kabupaten?
              </h3>
              <p className="mt-1 text-sm text-emerald-100/85">
                Buka halaman Demo &amp; Seed untuk mencoba fitur pelacakan, simulasi
                dashboard peran, dan panduan koneksi Supabase.
              </p>
            </div>
            <Link
              href="/demo"
              className="shrink-0 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-emerald-900 transition hover:bg-emerald-50"
            >
              Buka Halaman Demo
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
