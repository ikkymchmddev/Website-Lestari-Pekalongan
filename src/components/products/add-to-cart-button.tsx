"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/components/providers/cart-provider";
import type { Product } from "@/types/database";

export function AddToCartButton({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addItem(product, qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)]">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="px-3 py-2.5 text-[var(--text-ink)] hover:bg-[var(--bg-surface-muted)] rounded-l-xl"
            aria-label="Kurangi jumlah"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="min-w-10 text-center text-sm font-bold text-[var(--text-ink)]">
            {qty}
          </span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}
            className="px-3 py-2.5 text-[var(--text-ink)] hover:bg-[var(--bg-surface-muted)] rounded-r-xl"
            aria-label="Tambah jumlah"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          disabled={product.stock <= 0}
          onClick={handleAdd}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-emerald-400 dark:text-emerald-950 dark:hover:bg-emerald-300"
        >
          <ShoppingBag className="h-4 w-4" />
          {product.stock <= 0
            ? "Stok Habis"
            : added
              ? "Masuk Keranjang!"
              : "Tambah ke Keranjang"}
        </button>
      </div>

      <Link
        href="/keranjang"
        className="inline-flex w-full items-center justify-center rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-ink)] transition hover:bg-[var(--bg-surface-muted)]"
      >
        Lihat Keranjang &amp; Checkout WhatsApp
      </Link>
    </div>
  );
}
