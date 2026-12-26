"use client";

import Image from "next/image";
import Link from "next/link";
import { Layers, MapPin, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { WasteCategoryBadge } from "@/components/ui/waste-badge";
import { formatRupiah } from "@/lib/utils";
import type { Product } from "@/types/database";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const isOutOfStock = product.stock <= 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <Link
        href={`/produk/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-[var(--bg-surface-muted)]"
      >
        <Image
          src={product.image_url || "/images/hero-wlp.jpg"}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <WasteCategoryBadge category={product.waste_category} compact />
        </div>
        {product.production_batch?.batch_code && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/72 px-2.5 py-1 font-mono text-[10px] font-semibold text-white backdrop-blur-sm">
            <Layers className="h-3 w-3 text-emerald-300" />
            {product.production_batch.batch_code}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-ink-muted)]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--accent-brand)]" />
          <span className="truncate">
            {product.waste_bank?.name ?? "Bank Sampah Desa"}
            {product.village?.name ? ` · ${product.village.name}` : ""}
          </span>
        </div>

        <Link href={`/produk/${product.slug}`} className="mt-1.5 block">
          <h3 className="line-clamp-2 text-base font-bold leading-snug text-[var(--text-ink)] transition group-hover:text-[var(--accent-brand)]">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-ink-muted)]">
          {product.description}
        </p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            <p className="text-lg font-extrabold tracking-tight text-[var(--text-ink)]">
              {formatRupiah(product.price_idr)}
            </p>
            <p className="text-[11px] text-[var(--text-ink-muted)]">
              Stok {product.stock} {product.unit}
            </p>
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => addItem(product, 1)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-emerald-400 dark:text-emerald-950 dark:hover:bg-emerald-300"
          >
            {isOutOfStock ? (
              "Habis"
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                <ShoppingBag className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
