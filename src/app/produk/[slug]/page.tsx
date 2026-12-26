import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Layers,
  MapPin,
  Package,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { AddToCartButton } from "@/components/products/add-to-cart-button";
import { WasteCategoryBadge } from "@/components/ui/waste-badge";
import { getProductBySlug } from "@/lib/data/queries";
import { formatDateId, formatKg, formatRupiah } from "@/lib/utils";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/produk"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-ink-muted)] hover:text-[var(--accent-brand)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Katalog Produk
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[var(--border-line)] bg-[var(--bg-surface)]">
            <Image
              src={product.image_url || "/images/hero-wlp.jpg"}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>

        <div className="flex flex-col lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <WasteCategoryBadge category={product.waste_category} />
            {product.production_batch?.batch_code && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-surface-muted)] px-3 py-0.5 font-mono text-xs font-semibold text-[var(--text-ink)]">
                <Layers className="h-3.5 w-3.5 text-[var(--accent-brand)]" />
                {product.production_batch.batch_code}
              </span>
            )}
          </div>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--text-ink)]">
            {product.name}
          </h1>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[var(--accent-brand)]">
              {formatRupiah(product.price_idr)}
            </span>
            <span className="text-sm text-[var(--text-ink-muted)]">
              / {product.unit} · Stok tersedia {product.stock}
            </span>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[var(--text-ink-muted)] sm:text-base">
            {product.description}
          </p>

          <div className="mt-5 rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-4 text-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-ink-muted)]">
              Komposisi Bahan Baku
            </p>
            <p className="mt-1 font-medium text-[var(--text-ink)]">
              {product.materials_used}
            </p>
            <p className="mt-1 text-xs text-[var(--text-ink-muted)]">
              Berat kirim estimasi: {product.weight_gram} gram
            </p>
          </div>

          <div className="mt-6">
            <AddToCartButton product={product} />
          </div>

          {/* Kartu Transparansi Batch & Bank Sampah */}
          <div className="mt-6 rounded-2xl border border-emerald-700/20 bg-[var(--accent-brand-soft)]/55 p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--text-ink)]">
              <ShieldCheck className="h-4 w-4 text-[var(--accent-brand)]" />
              Jejak Produksi &amp; Asal Bank Sampah
            </h2>
            <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-brand)]" />
                <div>
                  <dt className="text-[var(--text-ink-muted)]">Unit Bank Sampah</dt>
                  <dd className="font-semibold text-[var(--text-ink)]">
                    {product.waste_bank?.name}
                  </dd>
                  <dd className="text-[var(--text-ink-muted)]">
                    {product.village?.name}, Kec. {product.village?.kecamatan}
                  </dd>
                </div>
              </div>
              {product.production_batch && (
                <>
                  <div className="flex items-start gap-2">
                    <Scale className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-brand)]" />
                    <div>
                      <dt className="text-[var(--text-ink-muted)]">Bahan Terolah</dt>
                      <dd className="font-semibold text-[var(--text-ink)]">
                        {formatKg(product.production_batch.input_weight_kg)} sampah
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Package className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-brand)]" />
                    <div>
                      <dt className="text-[var(--text-ink-muted)]">Keluaran Batch</dt>
                      <dd className="font-semibold text-[var(--text-ink)]">
                        {product.production_batch.output_quantity} unit
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-brand)]" />
                    <div>
                      <dt className="text-[var(--text-ink-muted)]">Tanggal Produksi</dt>
                      <dd className="font-semibold text-[var(--text-ink)]">
                        {formatDateId(product.production_batch.production_date)}
                      </dd>
                    </div>
                  </div>
                </>
              )}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
