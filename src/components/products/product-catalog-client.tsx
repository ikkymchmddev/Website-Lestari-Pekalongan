"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";
import { ProductCard } from "@/components/products/product-card";
import { WASTE_CATEGORY_LIST } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Product, Village, WasteCategory } from "@/types/database";

export function ProductCatalogClient({
  initialProducts,
  villages,
  initialVillageSlug = "",
  initialCategory = "",
}: {
  initialProducts: Product[];
  villages: Village[];
  initialVillageSlug?: string;
  initialCategory?: string;
}) {
  const [query, setQuery] = useState("");
  const [selectedVillage, setSelectedVillage] = useState(initialVillageSlug);
  const [selectedCategory, setSelectedCategory] = useState<WasteCategory | "">(
    (initialCategory as WasteCategory) || "",
  );
  const [sortBy, setSortBy] = useState<"terbaru" | "termurah" | "termahal">("terbaru");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = initialProducts.filter((p) => {
      if (selectedVillage && p.village?.slug !== selectedVillage) return false;
      if (selectedCategory && p.waste_category !== selectedCategory) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.waste_bank?.name.toLowerCase().includes(q) ?? false) ||
          (p.village?.name.toLowerCase().includes(q) ?? false) ||
          (p.production_batch?.batch_code.toLowerCase().includes(q) ?? false)
        );
      }
      return true;
    });

    if (sortBy === "termurah") {
      return [...list].sort((a, b) => a.price_idr - b.price_idr);
    }
    if (sortBy === "termahal") {
      return [...list].sort((a, b) => b.price_idr - a.price_idr);
    }
    return list;
  }, [initialProducts, query, selectedVillage, selectedCategory, sortBy]);

  const hasFilter = Boolean(query || selectedVillage || selectedCategory);

  return (
    <div className="space-y-6">
      {/* Bar Pencarian & Filter */}
      <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-ink-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari produk, desa, atau kode batch (mis. BATCH-KJN)..."
              className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] py-2.5 pl-10 pr-3 text-sm text-[var(--text-ink)] outline-none focus:border-[var(--accent-brand)]"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={selectedVillage}
              onChange={(e) => setSelectedVillage(e.target.value)}
              aria-label="Filter desa"
              className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm text-[var(--text-ink)] outline-none focus:border-[var(--accent-brand)]"
            >
              <option value="">Semua Desa / Bank Sampah</option>
              {villages.map((v) => (
                <option key={v.id} value={v.slug}>
                  {v.name} (Kec. {v.kecamatan})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "terbaru" | "termurah" | "termahal")
              }
              aria-label="Urutkan produk"
              className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm text-[var(--text-ink)] outline-none focus:border-[var(--accent-brand)]"
            >
              <option value="terbaru">Urutkan: Terbaru</option>
              <option value="termurah">Harga Terendah</option>
              <option value="termahal">Harga Tertinggi</option>
            </select>
          </div>
        </div>

        {/* Chip Kategori Jenis Sampah */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-ink-muted)]">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Bahan:
          </span>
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
            Semua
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

          {hasFilter && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedVillage("");
                setSelectedCategory("");
              }}
              className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400"
            >
              <X className="h-3.5 w-3.5" />
              Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* Ringkasan jumlah hasil */}
      <p className="text-sm text-[var(--text-ink-muted)]">
        Menampilkan <strong className="text-[var(--text-ink)]">{filtered.length}</strong>{" "}
        produk daur ulang terlacak
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-line)] bg-[var(--bg-surface)] px-6 py-16 text-center">
          <p className="text-base font-semibold text-[var(--text-ink)]">
            Belum ada produk yang cocok dengan filter Anda
          </p>
          <p className="mt-1 text-sm text-[var(--text-ink-muted)]">
            Coba reset pencarian atau pilih desa lain di Kabupaten Pekalongan.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
