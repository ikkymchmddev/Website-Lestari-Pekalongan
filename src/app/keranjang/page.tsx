"use client";

import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  Layers,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useCart } from "@/components/providers/cart-provider";
import { WasteCategoryBadge } from "@/components/ui/waste-badge";
import { formatRupiah } from "@/lib/utils";
import type { CartItem } from "@/types/database";

interface CreatedOrderResult {
  order_code: string;
  village_name: string;
  waste_bank_name: string;
  total_amount_idr: number;
  whatsapp_url: string;
  mode: "demo" | "supabase";
}

export default function KeranjangPage() {
  const { items, updateQuantity, removeItem, clearVillageItems } = useCart();

  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [buyerAddress, setBuyerAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submittingVillage, setSubmittingVillage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [orderResults, setOrderResults] = useState<CreatedOrderResult[]>([]);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Kelompokkan keranjang per desa karena masing-masing Bank Sampah punya WA pengurus sendiri
  const grouped = useMemo(() => {
    const map = new Map<
      string,
      {
        village_id: string;
        village_name: string;
        waste_bank_name: string;
        waste_bank_wa: string;
        items: CartItem[];
        subtotal: number;
      }
    >();
    for (const item of items) {
      const existing = map.get(item.village_id);
      if (existing) {
        existing.items.push(item);
        existing.subtotal += item.price_idr * item.quantity;
      } else {
        map.set(item.village_id, {
          village_id: item.village_id,
          village_name: item.village_name,
          waste_bank_name: item.waste_bank_name,
          waste_bank_wa: item.waste_bank_wa,
          items: [item],
          subtotal: item.price_idr * item.quantity,
        });
      }
    }
    return Array.from(map.values());
  }, [items]);

  const handleCheckoutVillage = async (villageId: string, villageItems: CartItem[]) => {
    setErrorMsg(null);
    if (!buyerName.trim() || !buyerPhone.trim() || !buyerAddress.trim()) {
      setErrorMsg("Lengkapi Nama, Nomor WhatsApp, dan Alamat pembeli terlebih dahulu.");
      return;
    }

    setSubmittingVillage(villageId);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyer_name: buyerName,
          buyer_phone: buyerPhone,
          buyer_address: buyerAddress,
          notes: notes || null,
          village_id: villageId,
          items: villageItems.map((i) => ({
            product_id: i.product_id,
            quantity: i.quantity,
          })),
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload.error || "Gagal membuat ringkasan pesanan.");
      }

      const result: CreatedOrderResult = {
        order_code: payload.data.order_code,
        village_name: payload.data.village?.name ?? villageItems[0].village_name,
        waste_bank_name:
          payload.data.waste_bank?.name ?? villageItems[0].waste_bank_name,
        total_amount_idr: payload.data.total_amount_idr,
        whatsapp_url: payload.data.whatsapp_url,
        mode: payload.mode === "supabase" ? "supabase" : "demo",
      };

      setOrderResults((prev) => [result, ...prev]);
      clearVillageItems(villageId);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Terjadi kesalahan checkout.");
    } finally {
      setSubmittingVillage(null);
    }
  };

  const handleCopySummary = async (res: CreatedOrderResult) => {
    const text = `Pesanan ${res.order_code} - ${res.waste_bank_name} (${res.village_name}) - Total ${formatRupiah(res.total_amount_idr)} - Link WA: ${res.whatsapp_url}`;
    await navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedCode(res.order_code);
    window.setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-brand)]">
          <ShoppingBag className="h-3.5 w-3.5" />
          Keranjang &amp; Checkout WhatsApp
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--text-ink)]">
          Ringkasan Pesanan per Bank Sampah Desa
        </h1>
        <p className="mt-1 text-sm text-[var(--text-ink-muted)]">
          Produk dikelompokkan per desa agar pesanan langsung terhubung ke WhatsApp
          pengurus PKK masing-masing Bank Sampah.
        </p>
      </div>

      {/* Kartu Sukses Pesanan WhatsApp */}
      {orderResults.length > 0 && (
        <div className="mb-8 space-y-4">
          {orderResults.map((res) => (
            <div
              key={res.order_code}
              className="rounded-2xl border border-emerald-500/40 bg-[var(--accent-brand-soft)] p-5"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-brand)]">
                    <CheckCircle2 className="h-4 w-4" />
                    Pesanan Dicatat ({res.mode === "demo" ? "Mode Demo" : "Tersimpan di Supabase"})
                  </p>
                  <h2 className="mt-1 font-mono text-lg font-extrabold text-[var(--text-ink)]">
                    {res.order_code}
                  </h2>
                  <p className="text-sm text-[var(--text-ink-muted)]">
                    {res.waste_bank_name} ({res.village_name}) · Total{" "}
                    <strong className="text-[var(--text-ink)]">
                      {formatRupiah(res.total_amount_idr)}
                    </strong>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <a
                    href={res.whatsapp_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Kirim ke WhatsApp PKK
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopySummary(res)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-line)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--text-ink)]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copiedCode === res.order_code ? "Tersalin!" : "Salin Ringkasan"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {grouped.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--border-line)] bg-[var(--bg-surface)] px-6 py-16 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-[var(--text-ink-muted)]" />
          <h2 className="mt-4 text-lg font-bold text-[var(--text-ink)]">
            Keranjang belanja masih kosong
          </h2>
          <p className="mt-1 text-sm text-[var(--text-ink-muted)]">
            Jelajahi produk daur ulang terlacak dari 6 desa percontohan Kabupaten
            Pekalongan.
          </p>
          <Link
            href="/produk"
            className="mt-6 inline-flex rounded-full bg-emerald-800 px-6 py-2.5 text-sm font-semibold text-white dark:bg-emerald-400 dark:text-emerald-950"
          >
            Lihat Katalog Produk
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Daftar item per desa */}
          <div className="space-y-6 lg:col-span-7">
            {grouped.map((group) => (
              <section
                key={group.village_id}
                className="overflow-hidden rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-line)] bg-[var(--bg-surface-muted)]/60 px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[var(--accent-brand)]" />
                    <div>
                      <h2 className="text-sm font-bold text-[var(--text-ink)]">
                        {group.waste_bank_name}
                      </h2>
                      <p className="text-[11px] text-[var(--text-ink-muted)]">
                        {group.village_name}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-sm font-bold text-[var(--accent-brand)]">
                    {formatRupiah(group.subtotal)}
                  </span>
                </div>

                <div className="divide-y divide-[var(--border-line)]">
                  {group.items.map((item) => (
                    <div
                      key={item.product_id}
                      className="flex gap-4 p-4 sm:items-center"
                    >
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[var(--bg-surface-muted)]">
                        <Image
                          src={item.image_url || "/images/hero-wlp.jpg"}
                          alt={item.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <WasteCategoryBadge category={item.waste_category} compact />
                          {item.batch_code && (
                            <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--text-ink-muted)]">
                              <Layers className="h-3 w-3" />
                              {item.batch_code}
                            </span>
                          )}
                        </div>
                        <Link
                          href={`/produk/${item.slug}`}
                          className="mt-1 block truncate text-sm font-bold text-[var(--text-ink)] hover:text-[var(--accent-brand)]"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-[var(--text-ink-muted)]">
                          {formatRupiah(item.price_idr)} / {item.unit}
                        </p>

                        <div className="mt-2 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)]">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.product_id, item.quantity - 1)
                              }
                              className="p-1.5 hover:bg-[var(--bg-surface-muted)]"
                              aria-label="Kurangi"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-8 text-center text-xs font-bold">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.product_id, item.quantity + 1)
                              }
                              className="p-1.5 hover:bg-[var(--bg-surface-muted)]"
                              aria-label="Tambah"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="text-sm font-bold text-[var(--text-ink)]">
                              {formatRupiah(item.price_idr * item.quantity)}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeItem(item.product_id)}
                              className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-950/60"
                              aria-label="Hapus item"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[var(--border-line)] bg-[var(--bg-canvas)] px-5 py-3.5">
                  <button
                    type="button"
                    disabled={submittingVillage === group.village_id}
                    onClick={() =>
                      handleCheckoutVillage(group.village_id, group.items)
                    }
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:opacity-60 dark:bg-emerald-400 dark:text-emerald-950"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {submittingVillage === group.village_id
                      ? "Membuat Ringkasan..."
                      : `Checkout ${group.waste_bank_name} (${formatRupiah(group.subtotal)})`}
                  </button>
                </div>
              </section>
            ))}
          </div>

          {/* Form Data Pembeli */}
          <aside className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 sm:p-6">
              <h2 className="text-lg font-bold text-[var(--text-ink)]">
                Data Pemesan
              </h2>
              <p className="mt-1 text-xs text-[var(--text-ink-muted)]">
                Data ini digunakan untuk menyusun ringkasan otomatis yang dikirim ke
                pengurus PKK melalui WhatsApp. Harga selalu diverifikasi ulang di server.
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--text-ink)]">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="Contoh: Nadia Putri"
                    className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-brand)]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--text-ink)]">
                    Nomor WhatsApp *
                  </label>
                  <input
                    type="tel"
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-brand)]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--text-ink)]">
                    Alamat Pengiriman / Titik Ambil *
                  </label>
                  <textarea
                    rows={3}
                    value={buyerAddress}
                    onChange={(e) => setBuyerAddress(e.target.value)}
                    placeholder="Nama jalan, RT/RW, Desa, Kecamatan"
                    className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-brand)]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--text-ink)]">
                    Catatan (Opsional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Mis. pilihan motif batik / jadwal ambil"
                    className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-brand)]"
                  />
                </div>

                {errorMsg && (
                  <p className="rounded-xl bg-rose-100 px-3 py-2 text-xs font-medium text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
                    {errorMsg}
                  </p>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
