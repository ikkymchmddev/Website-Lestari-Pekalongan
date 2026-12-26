"use client";

import Link from "next/link";
import {
  BarChart3,
  BookOpen,
  Building2,
  CheckCircle2,
  Layers,
  LogOut,
  MessageCircle,
  Package,
  Plus,
  ShoppingCart,
  Truck,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { ImageUpload } from "@/components/ui/image-upload";
import {
  BatchStatusBadge,
  DonationStatusBadge,
  OrderStatusBadge,
  RoleBadge,
  WasteCategoryBadge,
} from "@/components/ui/waste-badge";
import {
  DONATION_STATUS_META,
  ORDER_STATUS_META,
  ROLE_META,
  WASTE_CATEGORY_LIST,
} from "@/lib/constants";
import { cn, formatDateId, formatKg, formatRupiah } from "@/lib/utils";
import type {
  AppRole,
  BatchStatus,
  DonationStatus,
  EducationArticle,
  Order,
  OrderStatus,
  Product,
  ProductionBatch,
  Profile,
  Village,
  WasteBank,
  WasteCategory,
  WasteDonation,
} from "@/types/database";

type DashboardTab =
  | "ringkasan"
  | "setoran"
  | "produk"
  | "batch"
  | "pesanan"
  | "edukasi"
  | "desa"
  | "pengguna";

interface DashboardClientProps {
  isDemoMode: boolean;
  initialDemoRole?: AppRole;
  currentProfile: Profile;
  villages: Village[];
  wasteBanks: WasteBank[];
  initialDonations: WasteDonation[];
  initialOrders: Order[];
  initialProducts: Product[];
  initialBatches: ProductionBatch[];
  initialArticles: EducationArticle[];
  initialProfiles: Profile[];
}

export function DashboardClient({
  isDemoMode,
  initialDemoRole,
  currentProfile,
  villages,
  wasteBanks,
  initialDonations,
  initialOrders,
  initialProducts,
  initialBatches,
  initialArticles,
  initialProfiles,
}: DashboardClientProps) {
  const [demoRole, setDemoRole] = useState<AppRole>(
    initialDemoRole ?? currentProfile.role,
  );
  const [demoVillageId, setDemoVillageId] = useState<string>(
    currentProfile.village_id ?? villages[0]?.id ?? "",
  );
  const [activeTab, setActiveTab] = useState<DashboardTab>("ringkasan");

  const [donations, setDonations] = useState<WasteDonation[]>(initialDonations);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [batches, setBatches] = useState<ProductionBatch[]>(initialBatches);
  const [articles, setArticles] = useState<EducationArticle[]>(initialArticles);
  const [profiles, setProfiles] = useState<Profile[]>(initialProfiles);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null,
  );

  // Peran aktif (di mode live selalu dari database server!)
  const activeRole: AppRole = isDemoMode ? demoRole : currentProfile.role;
  const activeVillageId: string | null = isDemoMode
    ? activeRole === "pkk_desa"
      ? demoVillageId
      : null
    : currentProfile.village_id;

  const activeVillage = villages.find((v) => v.id === activeVillageId) ?? null;

  // Filter data sesuai scope peran (di mode live sudah difilter RLS + ganda di UI)
  const scopedDonations = useMemo(() => {
    if (activeRole === "pkk_desa" && activeVillageId) {
      return donations.filter((d) => d.village_id === activeVillageId);
    }
    return donations;
  }, [donations, activeRole, activeVillageId]);

  const scopedOrders = useMemo(() => {
    if (activeRole === "pkk_desa" && activeVillageId) {
      return orders.filter((o) => o.village_id === activeVillageId);
    }
    return orders;
  }, [orders, activeRole, activeVillageId]);

  const scopedProducts = useMemo(() => {
    if (activeRole === "pkk_desa" && activeVillageId) {
      return products.filter((p) => p.village_id === activeVillageId);
    }
    return products;
  }, [products, activeRole, activeVillageId]);

  const scopedBatches = useMemo(() => {
    if (activeRole === "pkk_desa" && activeVillageId) {
      return batches.filter((b) => b.village_id === activeVillageId);
    }
    return batches;
  }, [batches, activeRole, activeVillageId]);

  const scopedArticles = useMemo(() => {
    if (activeRole === "pkk_desa" && activeVillageId) {
      return articles.filter((a) => !a.village_id || a.village_id === activeVillageId);
    }
    return articles;
  }, [articles, activeRole, activeVillageId]);

  // Form state untuk verifikasi status setoran
  const [editingDonation, setEditingDonation] = useState<string | null>(null);
  const [donationDraft, setDonationDraft] = useState<{
    status: DonationStatus;
    actual_weight_kg: string;
    status_notes: string;
  }>({ status: "dijemput", actual_weight_kg: "", status_notes: "" });

  // Form tambah produk
  const [newProd, setNewProd] = useState({
    name: "",
    waste_category: "plastik" as WasteCategory,
    description: "",
    price_idr: "35000",
    stock: "10",
    unit: "pcs",
    weight_gram: "250",
    materials_used: "",
    production_batch_id: "",
    image_url: "",
    village_id: activeVillageId ?? villages[0]?.id ?? "",
  });

  // Form tambah batch produksi
  const [newBatch, setNewBatch] = useState({
    batch_code: "BATCH-PKL-2612-NEW",
    title: "",
    waste_category: "plastik" as WasteCategory,
    input_weight_kg: "15",
    output_quantity: "25",
    production_date: "2026-12-27",
    status: "produksi" as BatchStatus,
    notes: "",
    village_id: activeVillageId ?? villages[0]?.id ?? "",
  });

  // Form tambah artikel edukasi
  const [newEdu, setNewEdu] = useState({
    title: "",
    summary: "",
    waste_category: "plastik" as WasteCategory,
    difficulty_level: "mudah" as "mudah" | "menengah" | "lanjut",
    sorting_raw: "",
    processing_raw: "",
    output_product_idea: "",
    estimated_value_per_kg: "15000",
    content_markdown: "",
    cover_image_url: "",
  });

  const flash = (type: "ok" | "err", text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => setFeedback(null), 4000);
  };

  const handleUpdateDonation = async (donation: WasteDonation) => {
    const actualWeightNum = donationDraft.actual_weight_kg
      ? Number(donationDraft.actual_weight_kg)
      : donation.actual_weight_kg;

    if (isDemoMode) {
      setDonations((prev) =>
        prev.map((d) =>
          d.id === donation.id
            ? {
                ...d,
                status: donationDraft.status,
                actual_weight_kg: actualWeightNum ?? null,
                status_notes: donationDraft.status_notes || d.status_notes,
                updated_at: new Date().toISOString(),
              }
            : d,
        ),
      );
      setEditingDonation(null);
      flash("ok", `[Mode Demo] Status ${donation.tracking_code} diperbarui.`);
      return;
    }

    const res = await fetch(`/api/donations/${donation.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: donationDraft.status,
        actual_weight_kg: actualWeightNum,
        status_notes: donationDraft.status_notes || null,
      }),
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      flash("err", payload.error || "Gagal memperbarui status setoran.");
      return;
    }
    setDonations((prev) =>
      prev.map((d) => (d.id === donation.id ? payload.data : d)),
    );
    setEditingDonation(null);
    flash("ok", `Status ${donation.tracking_code} berhasil disimpan ke Supabase.`);
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    if (isDemoMode) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o)),
      );
      flash("ok", "[Mode Demo] Status pesanan diperbarui.");
      return;
    }
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      flash("err", payload.error || "Gagal memperbarui pesanan.");
      return;
    }
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? payload.data : o)),
    );
    flash("ok", "Status pesanan diperbarui.");
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetVillageId = activeVillageId ?? newProd.village_id;
    const villageObj = villages.find((v) => v.id === targetVillageId) ?? null;
    const bankObj = wasteBanks.find((w) => w.village_id === targetVillageId) ?? null;
    const batchObj =
      batches.find((b) => b.id === newProd.production_batch_id) ?? null;

    if (isDemoMode) {
      const demoItem: Product = {
        id: `demo-prod-${Date.now()}`,
        slug: `demo-${Date.now()}`,
        village_id: targetVillageId,
        waste_bank_id: bankObj?.id ?? "",
        production_batch_id: newProd.production_batch_id || null,
        name: newProd.name,
        waste_category: newProd.waste_category,
        description: newProd.description,
        price_idr: Number(newProd.price_idr),
        stock: Number(newProd.stock),
        unit: newProd.unit,
        weight_gram: Number(newProd.weight_gram),
        materials_used: newProd.materials_used,
        image_url: newProd.image_url || "/images/hero-wlp.jpg",
        is_featured: false,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        village: villageObj,
        waste_bank: bankObj,
        production_batch: batchObj,
      };
      setProducts((prev) => [demoItem, ...prev]);
      setNewProd({ ...newProd, name: "", description: "", materials_used: "", image_url: "" });
      flash("ok", "[Mode Demo] Produk baru ditambahkan sementara ke tabel.");
      return;
    }

    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newProd,
        village_id: targetVillageId,
        price_idr: Number(newProd.price_idr),
        stock: Number(newProd.stock),
        weight_gram: Number(newProd.weight_gram),
        production_batch_id: newProd.production_batch_id || null,
        image_url: newProd.image_url || null,
      }),
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      flash("err", payload.error || "Gagal menyimpan produk.");
      return;
    }
    setProducts((prev) => [payload.data, ...prev]);
    setNewProd({ ...newProd, name: "", description: "", materials_used: "", image_url: "" });
    flash("ok", "Produk berhasil disimpan ke Supabase.");
  };

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetVillageId = activeVillageId ?? newBatch.village_id;
    const villageObj = villages.find((v) => v.id === targetVillageId) ?? null;
    const bankObj = wasteBanks.find((w) => w.village_id === targetVillageId) ?? null;

    if (isDemoMode) {
      const demoItem: ProductionBatch = {
        id: `demo-batch-${Date.now()}`,
        batch_code: newBatch.batch_code.toUpperCase(),
        village_id: targetVillageId,
        waste_bank_id: bankObj?.id ?? "",
        title: newBatch.title,
        waste_category: newBatch.waste_category,
        input_weight_kg: Number(newBatch.input_weight_kg),
        output_quantity: Number(newBatch.output_quantity),
        production_date: newBatch.production_date,
        notes: newBatch.notes || null,
        status: newBatch.status,
        created_by: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        village: villageObj,
        waste_bank: bankObj ? { id: bankObj.id, name: bankObj.name } : null,
      };
      setBatches((prev) => [demoItem, ...prev]);
      setNewBatch({ ...newBatch, title: "", notes: "" });
      flash("ok", "[Mode Demo] Batch produksi baru ditambahkan.");
      return;
    }

    const res = await fetch("/api/batches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newBatch,
        batch_code: newBatch.batch_code.toUpperCase(),
        village_id: targetVillageId,
        input_weight_kg: Number(newBatch.input_weight_kg),
        output_quantity: Number(newBatch.output_quantity),
      }),
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      flash("err", payload.error || "Gagal menyimpan batch produksi.");
      return;
    }
    setBatches((prev) => [payload.data, ...prev]);
    setNewBatch({ ...newBatch, title: "", notes: "" });
    flash("ok", "Batch produksi disimpan ke Supabase.");
  };

  const handleCreateEducation = async (e: React.FormEvent) => {
    e.preventDefault();
    const sorting_steps = newEdu.sorting_raw
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const processing_steps = newEdu.processing_raw
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    if (isDemoMode) {
      const demoItem: EducationArticle = {
        id: `demo-edu-${Date.now()}`,
        slug: `demo-edu-${Date.now()}`,
        title: newEdu.title,
        summary: newEdu.summary,
        waste_category: newEdu.waste_category,
        difficulty_level: newEdu.difficulty_level,
        sorting_steps: sorting_steps.length ? sorting_steps : ["Pilah sampah bersih."],
        processing_steps: processing_steps.length
          ? processing_steps
          : ["Olah bersama kader PKK."],
        output_product_idea: newEdu.output_product_idea,
        estimated_value_per_kg: Number(newEdu.estimated_value_per_kg),
        content_markdown: newEdu.content_markdown,
        cover_image_url: newEdu.cover_image_url || "/images/edu-paper-craft.svg",
        author_id: null,
        village_id: activeVillageId,
        is_published: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        village: activeVillage,
      };
      setArticles((prev) => [demoItem, ...prev]);
      flash("ok", "[Mode Demo] Panduan edukasi ditambahkan sementara.");
      return;
    }

    const res = await fetch("/api/education", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newEdu.title,
        summary: newEdu.summary,
        waste_category: newEdu.waste_category,
        difficulty_level: newEdu.difficulty_level,
        sorting_steps,
        processing_steps,
        output_product_idea: newEdu.output_product_idea,
        estimated_value_per_kg: Number(newEdu.estimated_value_per_kg),
        content_markdown: newEdu.content_markdown,
        cover_image_url: newEdu.cover_image_url || null,
        village_id: activeVillageId,
        is_published: true,
      }),
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      flash("err", payload.error || "Gagal menyimpan artikel edukasi.");
      return;
    }
    setArticles((prev) => [payload.data, ...prev]);
    flash("ok", "Artikel edukasi diterbitkan ke Supabase.");
  };

  const handleUpdateUserRole = async (
    targetUserId: string,
    role: AppRole,
    villageId: string | null,
  ) => {
    if (isDemoMode) {
      flash("ok", "[Mode Demo] Perubahan peran akun disimulasikan.");
      return;
    }
    const res = await fetch("/api/profiles", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        target_user_id: targetUserId,
        role,
        village_id: villageId || null,
      }),
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      flash("err", payload.error || "Gagal mengubah peran pengguna.");
      return;
    }
    setProfiles((prev) =>
      prev.map((p) => (p.id === targetUserId ? payload.data : p)),
    );
    flash("ok", "Peran akun berhasil diperbarui.");
  };

  // Daftar tab adaptif sesuai RBAC
  const tabs: Array<{ id: DashboardTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "ringkasan", label: "Ringkasan", icon: BarChart3 },
    { id: "setoran", label: "Setoran Sampah", icon: Truck },
    ...(activeRole !== "warga"
      ? [
          { id: "produk" as const, label: "Produk", icon: Package },
          { id: "batch" as const, label: "Batch Produksi", icon: Layers },
          { id: "edukasi" as const, label: "Edukasi", icon: BookOpen },
        ]
      : []),
    { id: "pesanan", label: "Pesanan", icon: ShoppingCart },
    ...(activeRole === "admin_kabupaten"
      ? [
          { id: "desa" as const, label: "Desa & Bank Sampah", icon: Building2 },
          { id: "pengguna" as const, label: "Peran Pengguna", icon: Users },
        ]
      : []),
  ];

  const maxBankKg = Math.max(
    ...wasteBanks.map((wb) => Number(wb.total_collected_kg || 0)),
    1,
  );

  const totalScopedKg = scopedDonations.reduce(
    (s, d) => s + Number(d.actual_weight_kg ?? d.estimated_weight_kg ?? 0),
    0,
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Dashboard */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <RoleBadge role={activeRole} />
            {isDemoMode && (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900 dark:bg-amber-950/70 dark:text-amber-300">
                Simulasi Mode Demo
              </span>
            )}
            {activeVillage && (
              <span className="text-xs font-medium text-[var(--text-ink-muted)]">
                Wilayah: <strong className="text-[var(--text-ink)]">{activeVillage.name}</strong>
              </span>
            )}
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[var(--text-ink)]">
            {isDemoMode
              ? `Dashboard ${ROLE_META[activeRole].label}`
              : `Halo, ${currentProfile.full_name || currentProfile.email}`}
          </h1>
          <p className="mt-0.5 text-sm text-[var(--text-ink-muted)]">
            {ROLE_META[activeRole].description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isDemoMode ? (
            <>
              <select
                value={demoRole}
                onChange={(e) => {
                  const next = e.target.value as AppRole;
                  setDemoRole(next);
                  setActiveTab("ringkasan");
                }}
                aria-label="Simulasi peran demo"
                className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold text-[var(--text-ink)]"
              >
                <option value="warga">Simulasi: Warga</option>
                <option value="pkk_desa">Simulasi: PKK Desa</option>
                <option value="admin_kabupaten">Simulasi: Admin Kabupaten</option>
              </select>
              {demoRole === "pkk_desa" && (
                <select
                  value={demoVillageId}
                  onChange={(e) => setDemoVillageId(e.target.value)}
                  aria-label="Pilih desa PKK demo"
                  className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold text-[var(--text-ink)]"
                >
                  {villages.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              )}
            </>
          ) : (
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-line)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-semibold text-[var(--text-ink)] hover:bg-[var(--bg-surface-muted)]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Keluar
              </button>
            </form>
          )}
        </div>
      </div>

      {feedback && (
        <div
          className={cn(
            "mt-4 rounded-2xl border px-4 py-3 text-sm font-medium",
            feedback.type === "ok"
              ? "border-emerald-500/40 bg-[var(--accent-brand-soft)] text-[var(--accent-brand)]"
              : "border-rose-400 bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200",
          )}
        >
          {feedback.text}
        </div>
      )}

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition",
                active
                  ? "border-emerald-800 bg-emerald-800 text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-emerald-950"
                  : "border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--text-ink-muted)] hover:text-[var(--text-ink)]",
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Konten Tab */}
      <div className="mt-6">
        {activeTab === "ringkasan" && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label={activeRole === "pkk_desa" ? "Setoran Desa" : "Total Setoran"}
                value={String(scopedDonations.length)}
                sub={`${formatKg(totalScopedKg)} tercatat`}
              />
              <StatCard
                label="Produk Daur Ulang"
                value={String(scopedProducts.length)}
                sub="Terhubung kode batch"
              />
              <StatCard
                label="Batch Produksi"
                value={String(scopedBatches.length)}
                sub="Olahan aktif & selesai"
              />
              <StatCard
                label="Pesanan Masuk"
                value={String(scopedOrders.length)}
                sub={formatRupiah(
                  scopedOrders.reduce((s, o) => s + Number(o.total_amount_idr), 0),
                )}
              />
            </div>

            {activeRole === "warga" && (
              <div className="flex flex-wrap gap-3 rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5">
                <Link
                  href="/donasi"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white dark:bg-emerald-400 dark:text-emerald-950"
                >
                  <Truck className="h-4 w-4" />
                  Ajukan Setoran Baru
                </Link>
                <Link
                  href="/lacak"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-line)] px-5 py-2.5 text-sm font-semibold text-[var(--text-ink)]"
                >
                  Lacak Kode Setoran
                </Link>
                <Link
                  href="/produk"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-line)] px-5 py-2.5 text-sm font-semibold text-[var(--text-ink)]"
                >
                  Belanja Produk Desa
                </Link>
              </div>
            )}

            {/* Bar Chart Perbandingan Bank Sampah (untuk Admin / PKK) */}
            {activeRole !== "warga" && (
              <div className="rounded-3xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
                <h2 className="text-base font-bold text-[var(--text-ink)]">
                  Capaian Akumulasi Sampah per Bank Sampah Desa
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-ink-muted)]">
                  Rekap otomatis dari tabel <code className="font-mono">waste_banks</code>{" "}
                  (konsep 1 Desa 1 Bank Sampah).
                </p>

                <div className="mt-5 space-y-4">
                  {wasteBanks.map((wb) => {
                    const pct = Math.max(
                      6,
                      Math.round((Number(wb.total_collected_kg) / maxBankKg) * 100),
                    );
                    const isMine = activeVillageId === wb.village_id;
                    return (
                      <div key={wb.id}>
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="font-semibold text-[var(--text-ink)]">
                            {wb.name}{" "}
                            <span className="font-normal text-[var(--text-ink-muted)]">
                              ({wb.village?.name})
                            </span>
                            {isMine && (
                              <span className="ml-2 rounded-full bg-[var(--accent-brand-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent-brand)]">
                                Desa Anda
                              </span>
                            )}
                          </span>
                          <span className="font-mono font-bold text-[var(--accent-brand)]">
                            {formatKg(wb.total_collected_kg)}
                          </span>
                        </div>
                        <div className="h-3 overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
                          <div
                            className={cn(
                              "h-full rounded-full transition-all",
                              isMine
                                ? "bg-amber-600 dark:bg-amber-400"
                                : "bg-emerald-700 dark:bg-emerald-400",
                            )}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "setoran" && (
          <div className="overflow-hidden rounded-3xl border border-[var(--border-line)] bg-[var(--bg-surface)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-[var(--border-line)] bg-[var(--bg-surface-muted)]/60 text-xs uppercase text-[var(--text-ink-muted)]">
                  <tr>
                    <th className="px-4 py-3">Kode</th>
                    <th className="px-4 py-3">Penyetor &amp; Desa</th>
                    <th className="px-4 py-3">Jenis</th>
                    <th className="px-4 py-3">Est. / Aktual</th>
                    <th className="px-4 py-3">Status</th>
                    {activeRole !== "warga" && <th className="px-4 py-3">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-line)]">
                  {scopedDonations.map((d) => (
                    <tr key={d.id} className="align-top">
                      <td className="px-4 py-3 font-mono text-xs font-bold text-[var(--text-ink)]">
                        {d.tracking_code}
                        <p className="mt-0.5 font-sans font-normal text-[11px] text-[var(--text-ink-muted)]">
                          {formatDateId(d.created_at)}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[var(--text-ink)]">{d.donor_name}</p>
                        <p className="text-xs text-[var(--text-ink-muted)]">
                          {d.village?.name} · {d.donor_phone}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <WasteCategoryBadge category={d.waste_category} compact />
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">
                        <p>{formatKg(d.estimated_weight_kg)}</p>
                        <p className="font-bold text-[var(--accent-brand)]">
                          {d.actual_weight_kg !== null
                            ? formatKg(d.actual_weight_kg)
                            : "-"}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <DonationStatusBadge status={d.status} />
                        {d.status_notes && (
                          <p className="mt-1 max-w-[200px] text-[11px] text-[var(--text-ink-muted)]">
                            {d.status_notes}
                          </p>
                        )}
                      </td>
                      {activeRole !== "warga" && (
                        <td className="px-4 py-3">
                          {editingDonation === d.id ? (
                            <div className="min-w-[210px] space-y-2 rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] p-2.5 text-xs">
                              <select
                                value={donationDraft.status}
                                onChange={(e) =>
                                  setDonationDraft((prev) => ({
                                    ...prev,
                                    status: e.target.value as DonationStatus,
                                  }))
                                }
                                className="w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-2 py-1"
                              >
                                {Object.entries(DONATION_STATUS_META).map(([k, v]) => (
                                  <option key={k} value={k}>
                                    {v.label}
                                  </option>
                                ))}
                              </select>
                              <input
                                type="number"
                                step="0.1"
                                placeholder="Berat aktual (kg)"
                                value={donationDraft.actual_weight_kg}
                                onChange={(e) =>
                                  setDonationDraft((prev) => ({
                                    ...prev,
                                    actual_weight_kg: e.target.value,
                                  }))
                                }
                                className="w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-2 py-1"
                              />
                              <input
                                type="text"
                                placeholder="Catatan verifikasi"
                                value={donationDraft.status_notes}
                                onChange={(e) =>
                                  setDonationDraft((prev) => ({
                                    ...prev,
                                    status_notes: e.target.value,
                                  }))
                                }
                                className="w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-2 py-1"
                              />
                              <div className="flex gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => void handleUpdateDonation(d)}
                                  className="flex-1 rounded-lg bg-emerald-800 px-2 py-1 font-semibold text-white"
                                >
                                  Simpan
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingDonation(null)}
                                  className="rounded-lg border border-[var(--border-line)] px-2 py-1"
                                >
                                  Batal
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingDonation(d.id);
                                setDonationDraft({
                                  status: d.status,
                                  actual_weight_kg:
                                    d.actual_weight_kg !== null
                                      ? String(d.actual_weight_kg)
                                      : String(d.estimated_weight_kg),
                                  status_notes: d.status_notes ?? "",
                                });
                              }}
                              className="rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold hover:border-[var(--accent-brand)]"
                            >
                              Verifikasi
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                  {scopedDonations.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-10 text-center text-sm text-[var(--text-ink-muted)]"
                      >
                        Belum ada data setoran pada cakupan akun ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "produk" && activeRole !== "warga" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCreateProduct}
              className="space-y-3 rounded-3xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 lg:col-span-5"
            >
              <h2 className="flex items-center gap-2 text-base font-bold text-[var(--text-ink)]">
                <Plus className="h-4 w-4 text-[var(--accent-brand)]" />
                Tambah Produk Daur Ulang
              </h2>
              {activeRole === "admin_kabupaten" && (
                <select
                  value={newProd.village_id}
                  onChange={(e) => setNewProd({ ...newProd, village_id: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                >
                  {villages.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              )}
              <input
                required
                placeholder="Nama produk *"
                value={newProd.name}
                onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newProd.waste_category}
                  onChange={(e) =>
                    setNewProd({ ...newProd, waste_category: e.target.value as WasteCategory })
                  }
                  className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                >
                  {WASTE_CATEGORY_LIST.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.shortLabel}
                    </option>
                  ))}
                </select>
                <select
                  value={newProd.production_batch_id}
                  onChange={(e) =>
                    setNewProd({ ...newProd, production_batch_id: e.target.value })
                  }
                  className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
                >
                  <option value="">-- Pilih Batch (opsional) --</option>
                  {scopedBatches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.batch_code}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  required
                  placeholder="Harga Rp"
                  value={newProd.price_idr}
                  onChange={(e) => setNewProd({ ...newProd, price_idr: e.target.value })}
                  className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  required
                  placeholder="Stok"
                  value={newProd.stock}
                  onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })}
                  className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Satuan"
                  value={newProd.unit}
                  onChange={(e) => setNewProd({ ...newProd, unit: e.target.value })}
                  className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                />
              </div>
              <input
                required
                placeholder="Komposisi bahan (mis. 50 sachet kopi + furing) *"
                value={newProd.materials_used}
                onChange={(e) => setNewProd({ ...newProd, materials_used: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                required
                placeholder="Deskripsi produk *"
                value={newProd.description}
                onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
              <ImageUpload
                bucket="product-media"
                villageId={activeVillageId ?? newProd.village_id}
                value={newProd.image_url}
                onChange={(url) => setNewProd({ ...newProd, image_url: url })}
                label="Foto Produk (Supabase Storage: product-media)"
              />
              <button
                type="submit"
                className="w-full rounded-full bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-400 dark:text-emerald-950"
              >
                Simpan Produk
              </button>
            </form>

            <div className="overflow-hidden rounded-3xl border border-[var(--border-line)] bg-[var(--bg-surface)] lg:col-span-7">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[540px] text-left text-sm">
                  <thead className="border-b border-[var(--border-line)] bg-[var(--bg-surface-muted)]/60 text-xs uppercase text-[var(--text-ink-muted)]">
                    <tr>
                      <th className="px-4 py-3">Produk</th>
                      <th className="px-4 py-3">Desa / Batch</th>
                      <th className="px-4 py-3">Harga</th>
                      <th className="px-4 py-3">Stok</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-line)]">
                    {scopedProducts.map((p) => (
                      <tr key={p.id}>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[var(--text-ink)]">{p.name}</p>
                          <WasteCategoryBadge category={p.waste_category} compact className="mt-1" />
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <p>{p.village?.name}</p>
                          <p className="font-mono text-[11px] text-[var(--accent-brand)]">
                            {p.production_batch?.batch_code ?? "-"}
                          </p>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-bold">
                          {formatRupiah(p.price_idr)}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          {p.stock} {p.unit}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "batch" && activeRole !== "warga" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCreateBatch}
              className="space-y-3 rounded-3xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 lg:col-span-5"
            >
              <h2 className="flex items-center gap-2 text-base font-bold text-[var(--text-ink)]">
                <Layers className="h-4 w-4 text-[var(--accent-brand)]" />
                Buat Batch Produksi Baru
              </h2>
              {activeRole === "admin_kabupaten" && (
                <select
                  value={newBatch.village_id}
                  onChange={(e) => setNewBatch({ ...newBatch, village_id: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                >
                  {villages.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              )}
              <input
                required
                placeholder="Kode Batch (mis. BATCH-KJN-2701-A)"
                value={newBatch.batch_code}
                onChange={(e) =>
                  setNewBatch({ ...newBatch, batch_code: e.target.value.toUpperCase() })
                }
                className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm"
              />
              <input
                required
                placeholder="Judul olahan batch *"
                value={newBatch.title}
                onChange={(e) => setNewBatch({ ...newBatch, title: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newBatch.waste_category}
                  onChange={(e) =>
                    setNewBatch({ ...newBatch, waste_category: e.target.value as WasteCategory })
                  }
                  className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                >
                  {WASTE_CATEGORY_LIST.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.shortLabel}
                    </option>
                  ))}
                </select>
                <select
                  value={newBatch.status}
                  onChange={(e) =>
                    setNewBatch({ ...newBatch, status: e.target.value as BatchStatus })
                  }
                  className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                >
                  <option value="perencanaan">Perencanaan</option>
                  <option value="produksi">Dalam Produksi</option>
                  <option value="selesai">Selesai</option>
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  step="0.1"
                  required
                  placeholder="Input kg"
                  value={newBatch.input_weight_kg}
                  onChange={(e) =>
                    setNewBatch({ ...newBatch, input_weight_kg: e.target.value })
                  }
                  className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  required
                  placeholder="Output unit"
                  value={newBatch.output_quantity}
                  onChange={(e) =>
                    setNewBatch({ ...newBatch, output_quantity: e.target.value })
                  }
                  className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                />
                <input
                  type="date"
                  required
                  value={newBatch.production_date}
                  onChange={(e) =>
                    setNewBatch({ ...newBatch, production_date: e.target.value })
                  }
                  className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-2 py-2 text-xs"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Catatan produksi..."
                value={newBatch.notes}
                onChange={(e) => setNewBatch({ ...newBatch, notes: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-full bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-400 dark:text-emerald-950"
              >
                Simpan Batch
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {scopedBatches.map((b) => (
                <div
                  key={b.id}
                  className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-[var(--accent-brand)]">
                        {b.batch_code}
                      </span>
                      <h3 className="font-bold text-[var(--text-ink)]">{b.title}</h3>
                    </div>
                    <BatchStatusBadge status={b.status} />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-[var(--text-ink-muted)]">
                    <span>{b.village?.name}</span>
                    <span>Input: {formatKg(b.input_weight_kg)}</span>
                    <span>Output: {b.output_quantity} unit</span>
                    <span>{formatDateId(b.production_date)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "edukasi" && activeRole !== "warga" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCreateEducation}
              className="space-y-3 rounded-3xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 lg:col-span-5"
            >
              <h2 className="flex items-center gap-2 text-base font-bold text-[var(--text-ink)]">
                <BookOpen className="h-4 w-4 text-[var(--accent-brand)]" />
                Tulis Panduan Edukasi
              </h2>
              <input
                required
                placeholder="Judul panduan *"
                value={newEdu.title}
                onChange={(e) => setNewEdu({ ...newEdu, title: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                required
                placeholder="Ringkasan singkat *"
                value={newEdu.summary}
                onChange={(e) => setNewEdu({ ...newEdu, summary: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newEdu.waste_category}
                  onChange={(e) =>
                    setNewEdu({ ...newEdu, waste_category: e.target.value as WasteCategory })
                  }
                  className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                >
                  {WASTE_CATEGORY_LIST.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.shortLabel}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  placeholder="Nilai Rp/kg"
                  value={newEdu.estimated_value_per_kg}
                  onChange={(e) =>
                    setNewEdu({ ...newEdu, estimated_value_per_kg: e.target.value })
                  }
                  className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                />
              </div>
              <textarea
                rows={2}
                required
                placeholder="Langkah pilah (1 langkah per baris) *"
                value={newEdu.sorting_raw}
                onChange={(e) => setNewEdu({ ...newEdu, sorting_raw: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
              />
              <textarea
                rows={2}
                required
                placeholder="Langkah olah PKK (1 langkah per baris) *"
                value={newEdu.processing_raw}
                onChange={(e) => setNewEdu({ ...newEdu, processing_raw: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="Ide produk bernilai ekonomi *"
                value={newEdu.output_product_idea}
                onChange={(e) =>
                  setNewEdu({ ...newEdu, output_product_idea: e.target.value })
                }
                className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                required
                placeholder="Isi panduan lengkap *"
                value={newEdu.content_markdown}
                onChange={(e) => setNewEdu({ ...newEdu, content_markdown: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
              />
              <ImageUpload
                bucket="education-media"
                villageId={activeVillageId ?? undefined}
                value={newEdu.cover_image_url}
                onChange={(url) => setNewEdu({ ...newEdu, cover_image_url: url })}
                label="Foto Sampul Edukasi (Supabase Storage: education-media)"
              />
              <button
                type="submit"
                className="w-full rounded-full bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-400 dark:text-emerald-950"
              >
                Terbitkan Artikel
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {scopedArticles.map((a) => (
                <div
                  key={a.id}
                  className="flex flex-col justify-between gap-2 rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <WasteCategoryBadge category={a.waste_category} compact />
                      <span className="font-mono text-xs text-[var(--accent-brand)]">
                        ~{formatRupiah(a.estimated_value_per_kg)}/kg
                      </span>
                    </div>
                    <h3 className="mt-1 font-bold text-[var(--text-ink)]">{a.title}</h3>
                  </div>
                  <Link
                    href={`/edukasi/${a.slug}`}
                    className="shrink-0 rounded-full border border-[var(--border-line)] px-3 py-1.5 text-xs font-semibold hover:border-[var(--accent-brand)]"
                  >
                    Lihat
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "pesanan" && (
          <div className="space-y-4">
            {scopedOrders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-xs font-bold text-[var(--accent-brand)]">
                      {order.order_code}
                    </span>
                    <h3 className="mt-0.5 font-bold text-[var(--text-ink)]">
                      {order.buyer_name} · {order.buyer_phone}
                    </h3>
                    <p className="text-xs text-[var(--text-ink-muted)]">
                      {order.waste_bank?.name} ({order.village?.name}) — {order.buyer_address}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <OrderStatusBadge status={order.status} />
                    {order.whatsapp_url && (
                      <a
                        href={order.whatsapp_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-700 px-3 py-1 text-xs font-semibold text-white"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WA
                      </a>
                    )}
                    {activeRole !== "warga" && (
                      <select
                        value={order.status}
                        onChange={(e) =>
                          void handleUpdateOrderStatus(
                            order.id,
                            e.target.value as OrderStatus,
                          )
                        }
                        aria-label="Ubah status pesanan"
                        className="rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-semibold"
                      >
                        {Object.entries(ORDER_STATUS_META).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v.label}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                {order.order_items && order.order_items.length > 0 && (
                  <ul className="mt-3 space-y-1 border-t border-[var(--border-line)] pt-3 text-xs text-[var(--text-ink-muted)]">
                    {order.order_items.map((item) => (
                      <li key={item.id} className="flex justify-between gap-2">
                        <span>
                          {item.product_name_snapshot}{" "}
                          {item.batch_code_snapshot && (
                            <span className="font-mono text-[10px]">
                              [{item.batch_code_snapshot}]
                            </span>
                          )}{" "}
                          × {item.quantity}
                        </span>
                        <span className="font-mono font-semibold text-[var(--text-ink)]">
                          {formatRupiah(item.subtotal_idr)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-3 flex items-center justify-between border-t border-[var(--border-line)] pt-2 text-sm">
                  <span className="text-xs text-[var(--text-ink-muted)]">
                    {formatDateId(order.created_at)}
                  </span>
                  <span className="font-mono font-extrabold text-[var(--accent-brand)]">
                    Total {formatRupiah(order.total_amount_idr)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "desa" && activeRole === "admin_kabupaten" && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {wasteBanks.map((wb) => (
              <div
                key={wb.id}
                className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-bold text-[var(--accent-brand)]">
                      Kec. {wb.village?.kecamatan}
                    </p>
                    <h3 className="font-bold text-[var(--text-ink)]">{wb.name}</h3>
                    <p className="text-xs text-[var(--text-ink-muted)]">
                      {wb.village?.name}
                    </p>
                  </div>
                  <CheckCircle2 className="h-4 w-4 text-[var(--accent-brand)]" />
                </div>
                <div className="mt-3 space-y-1 text-xs text-[var(--text-ink-muted)]">
                  <p>PIC: {wb.pic_name}</p>
                  <p>WA: {wb.whatsapp_number}</p>
                  <p className="font-mono font-bold text-[var(--text-ink)]">
                    {formatKg(wb.total_collected_kg)} · {wb.active_members} nasabah
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "pengguna" && activeRole === "admin_kabupaten" && (
          <div className="rounded-3xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-base font-bold text-[var(--text-ink)]">
              Manajemen Peran Akun (RBAC)
            </h2>
            <p className="mt-1 text-xs text-[var(--text-ink-muted)]">
              {isDemoMode
                ? "Daftar akun akan otomatis terisi dari tabel public.profiles setelah Supabase Auth dihubungkan."
                : "Tetapkan peran pkk_desa beserta desa binaannya untuk mengaktifkan Row Level Security."}
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="border-b border-[var(--border-line)] text-xs uppercase text-[var(--text-ink-muted)]">
                  <tr>
                    <th className="py-2 pr-4">Pengguna</th>
                    <th className="py-2 pr-4">Peran</th>
                    <th className="py-2 pr-4">Desa Binaan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-line)]">
                  {profiles.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-[var(--text-ink)]">
                          {p.full_name || "(tanpa nama)"}
                        </p>
                        <p className="text-xs text-[var(--text-ink-muted)]">{p.email}</p>
                      </td>
                      <td className="py-3 pr-4">
                        <select
                          value={p.role}
                          onChange={(e) =>
                            void handleUpdateUserRole(
                              p.id,
                              e.target.value as AppRole,
                              p.village_id,
                            )
                          }
                          className="rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-2 py-1 text-xs font-semibold"
                        >
                          <option value="warga">Warga</option>
                          <option value="pkk_desa">PKK Desa</option>
                          <option value="admin_kabupaten">Admin Kabupaten</option>
                        </select>
                      </td>
                      <td className="py-3 pr-4">
                        <select
                          value={p.village_id ?? ""}
                          onChange={(e) =>
                            void handleUpdateUserRole(
                              p.id,
                              p.role,
                              e.target.value || null,
                            )
                          }
                          className="rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-2 py-1 text-xs"
                        >
                          <option value="">-- Kabupaten / Tidak Terikat --</option>
                          {villages.map((v) => (
                            <option key={v.id} value={v.id}>
                              {v.name}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                  {profiles.length === 0 && (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-xs text-[var(--text-ink-muted)]">
                        Belum ada akun terdaftar atau masih dalam Mode Demo.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5">
      <p className="text-xs font-medium text-[var(--text-ink-muted)]">{label}</p>
      <p className="mt-1 font-mono text-2xl font-extrabold text-[var(--text-ink)]">
        {value}
      </p>
      <p className="mt-0.5 text-xs text-[var(--accent-brand)]">{sub}</p>
    </div>
  );
}
