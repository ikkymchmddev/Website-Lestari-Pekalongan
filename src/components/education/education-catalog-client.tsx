"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Coins, Search, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { WasteCategoryBadge } from "@/components/ui/waste-badge";
import { DIFFICULTY_LABELS, WASTE_CATEGORY_LIST } from "@/lib/constants";
import { cn, formatRupiah } from "@/lib/utils";
import type { ArticleDifficulty, EducationArticle, WasteCategory } from "@/types/database";

export function EducationCatalogClient({
  articles,
}: {
  articles: EducationArticle[];
}) {
  const [selectedCategory, setSelectedCategory] = useState<WasteCategory | "">("");
  const [difficulty, setDifficulty] = useState<ArticleDifficulty | "">("");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      if (selectedCategory && a.waste_category !== selectedCategory) return false;
      if (difficulty && a.difficulty_level !== difficulty) return false;
      if (q) {
        return (
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.output_product_idea.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [articles, selectedCategory, difficulty, query]);

  return (
    <div className="space-y-6">
      {/* Filter */}
      <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-8">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-ink-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari panduan (mis. sachet, jelantah, kompos, perca batik)..."
              className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] py-2.5 pl-10 pr-3 text-sm text-[var(--text-ink)] outline-none focus:border-[var(--accent-brand)]"
            />
          </div>
          <div className="md:col-span-4">
            <select
              value={difficulty}
              onChange={(e) =>
                setDifficulty(e.target.value as ArticleDifficulty | "")
              }
              aria-label="Filter tingkat kesulitan"
              className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm text-[var(--text-ink)] outline-none focus:border-[var(--accent-brand)]"
            >
              <option value="">Semua Tingkat Kesulitan</option>
              <option value="mudah">Pemula</option>
              <option value="menengah">Menengah</option>
              <option value="lanjut">Lanjutan</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("")}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-semibold transition",
              !selectedCategory
                ? "border-emerald-800 bg-emerald-800 text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-emerald-950"
                : "border-[var(--border-line)] bg-[var(--bg-canvas)] text-[var(--text-ink-muted)] hover:border-[var(--accent-brand)]",
            )}
          >
            Semua Jenis Sampah
          </button>
          {WASTE_CATEGORY_LIST.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() =>
                setSelectedCategory(
                  selectedCategory === cat.value ? "" : cat.value,
                )
              }
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold transition",
                selectedCategory === cat.value
                  ? "border-emerald-800 bg-emerald-800 text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-emerald-950"
                  : "border-[var(--border-line)] bg-[var(--bg-canvas)] text-[var(--text-ink-muted)] hover:border-[var(--accent-brand)]",
              )}
            >
              {cat.shortLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Artikel */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((article) => (
          <Link
            key={article.id}
            href={`/edukasi/${article.slug}`}
            className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-[var(--bg-surface-muted)]">
              <Image
                src={article.cover_image_url || "/images/edu-paper-craft.svg"}
                alt={article.title}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute left-3 top-3 flex gap-1.5">
                <WasteCategoryBadge category={article.waste_category} compact />
                <span className="rounded-full bg-black/70 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                  {DIFFICULTY_LABELS[article.difficulty_level]}
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <h3 className="text-lg font-bold leading-snug text-[var(--text-ink)] transition group-hover:text-[var(--accent-brand)]">
                {article.title}
              </h3>
              <p className="mt-2 line-clamp-2 text-sm text-[var(--text-ink-muted)]">
                {article.summary}
              </p>

              {/* Alur Pilah -> Olah -> Ekonomi */}
              <div className="mt-4 rounded-xl bg-[var(--bg-surface-muted)]/75 p-3 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-[var(--text-ink)]">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--accent-soga)]" />
                  <span>Pilah → Olah → Produk Ekonomi</span>
                </div>
                <p className="mt-1 line-clamp-2 text-[var(--text-ink-muted)]">
                  {article.output_product_idea}
                </p>
              </div>

              <div className="mt-auto flex items-center justify-between pt-4 text-xs">
                <span className="inline-flex items-center gap-1 font-bold text-[var(--accent-brand)]">
                  <Coins className="h-3.5 w-3.5" />
                  ~{formatRupiah(article.estimated_value_per_kg)} / kg
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-ink)] group-hover:text-[var(--accent-brand)]">
                  Baca Panduan
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[var(--border-line)] bg-[var(--bg-surface)] px-6 py-16 text-center">
          <p className="text-base font-semibold text-[var(--text-ink)]">
            Tidak ada panduan edukasi yang sesuai filter.
          </p>
        </div>
      )}
    </div>
  );
}
