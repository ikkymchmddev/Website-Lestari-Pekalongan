import type { Metadata } from "next";
import { ShoppingBag } from "lucide-react";
import { ProductCatalogClient } from "@/components/products/product-catalog-client";
import { getProducts, getVillages } from "@/lib/data/queries";

export const metadata: Metadata = {
  title: "Katalog Produk Daur Ulang",
  description:
    "Belanja kriya dan kompos hasil olahan Bank Sampah desa Kabupaten Pekalongan, lengkap dengan kode batch produksi.",
};

export default async function ProdukPage({
  searchParams,
}: {
  searchParams: Promise<{ desa?: string; category?: string }>;
}) {
  const sp = await searchParams;
  const [products, villages] = await Promise.all([
    getProducts(),
    getVillages(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-brand)]">
          <ShoppingBag className="h-3.5 w-3.5" />
          E-Commerce Daur Ulang
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--text-ink)] sm:text-4xl">
          Katalog Produk Per Desa
        </h1>
        <p className="mt-2 text-base text-[var(--text-ink-muted)]">
          Setiap pembelian langsung mendukung kas operasional Bank Sampah dan pengrajin
          PKK setempat. Semua produk membawa badge asal Bank Sampah &amp; batch produksi.
        </p>
      </div>

      <ProductCatalogClient
        initialProducts={products}
        villages={villages}
        initialVillageSlug={sp.desa ?? ""}
        initialCategory={sp.category ?? ""}
      />
    </div>
  );
}
