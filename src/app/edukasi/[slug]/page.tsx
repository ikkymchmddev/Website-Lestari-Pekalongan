import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  MapPin,
  Sparkles,
  Wrench,
} from "lucide-react";
import { ProductCard } from "@/components/products/product-card";
import { WasteCategoryBadge } from "@/components/ui/waste-badge";
import { DIFFICULTY_LABELS } from "@/lib/constants";
import { getEducationArticleBySlug, getProducts } from "@/lib/data/queries";
import { formatRupiah } from "@/lib/utils";

export default async function EdukasiDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getEducationArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const relatedProducts = await getProducts({ category: article.waste_category });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/edukasi"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-ink-muted)] hover:text-[var(--accent-brand)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Pusat Edukasi
      </Link>

      <article className="mt-6 overflow-hidden rounded-3xl border border-[var(--border-line)] bg-[var(--bg-surface)]">
        <div className="relative aspect-[16/9] w-full bg-[var(--bg-surface-muted)]">
          <Image
            src={article.cover_image_url || "/images/edu-paper-craft.svg"}
            alt={article.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 1024px"
            className="object-cover"
          />
        </div>

        <div className="p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <WasteCategoryBadge category={article.waste_category} />
            <span className="rounded-full border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-0.5 text-xs font-semibold text-[var(--text-ink)]">
              Tingkat: {DIFFICULTY_LABELS[article.difficulty_level]}
            </span>
            {article.village && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-ink-muted)]">
                <MapPin className="h-3.5 w-3.5 text-[var(--accent-brand)]" />
                Kontributor: {article.village.name}
              </span>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-ink)] sm:text-4xl">
            {article.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[var(--text-ink-muted)] sm:text-lg">
            {article.summary}
          </p>

          {/* Alur 3 Tahap */}
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <section className="rounded-2xl border border-emerald-700/20 bg-[var(--accent-brand-soft)]/50 p-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-[var(--text-ink)]">
                <CheckCircle2 className="h-5 w-5 text-[var(--accent-brand)]" />
                Tahap 1: Cara Pilah &amp; Siapkan
              </h2>
              <ol className="mt-3 space-y-2.5 text-sm text-[var(--text-ink)]">
                {article.sorting_steps.map((step, index) => (
                  <li key={index} className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-800 text-[11px] font-bold text-white dark:bg-emerald-400 dark:text-emerald-950">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-canvas)] p-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-[var(--text-ink)]">
                <Wrench className="h-5 w-5 text-[var(--accent-soga)]" />
                Tahap 2: Proses Pengolahan PKK
              </h2>
              <ol className="mt-3 space-y-2.5 text-sm text-[var(--text-ink)]">
                {article.processing_steps.map((step, index) => (
                  <li key={index} className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-700 text-[11px] font-bold text-white dark:bg-amber-400 dark:text-amber-950">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          {/* Tahap 3: Nilai Ekonomi */}
          <div className="mt-5 flex flex-col justify-between gap-4 rounded-2xl border border-amber-300/70 bg-amber-50 p-5 dark:border-amber-800/70 dark:bg-amber-950/30 sm:flex-row sm:items-center">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                <Sparkles className="h-3.5 w-3.5" />
                Tahap 3: Produk Bernilai Ekonomi
              </p>
              <p className="mt-1 text-base font-bold text-[var(--text-ink)]">
                {article.output_product_idea}
              </p>
            </div>
            <div className="shrink-0 rounded-xl bg-[var(--bg-surface)] px-4 py-2.5 text-right shadow-sm">
              <p className="flex items-center gap-1 text-[11px] text-[var(--text-ink-muted)]">
                <Coins className="h-3.5 w-3.5 text-[var(--accent-soga)]" />
                Estimasi Nilai Olahan
              </p>
              <p className="font-mono text-lg font-extrabold text-[var(--accent-brand)]">
                {formatRupiah(article.estimated_value_per_kg)} / kg
              </p>
            </div>
          </div>

          {/* Catatan Lengkap */}
          <div className="mt-8 space-y-4 border-t border-[var(--border-line)] pt-6 text-sm leading-relaxed text-[var(--text-ink)] sm:text-base">
            {article.content_markdown.split("\n\n").map((paragraph, idx) => (
              <p key={idx} className="whitespace-pre-line">
                {paragraph}
              </p>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/donasi"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-400 dark:text-emerald-950"
            >
              Setor Jenis Sampah Ini
            </Link>
            <Link
              href={`/produk?category=${article.waste_category}`}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-line)] bg-[var(--bg-canvas)] px-5 py-2.5 text-sm font-semibold text-[var(--text-ink)] hover:bg-[var(--bg-surface-muted)]"
            >
              Lihat Produk Hasil Olahan
            </Link>
          </div>
        </div>
      </article>

      {relatedProducts.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-extrabold text-[var(--text-ink)]">
            Produk Daur Ulang dari Kategori Ini
          </h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.slice(0, 3).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
