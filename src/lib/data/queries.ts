import "server-only";
import {
  DEMO_BATCHES,
  DEMO_DONATIONS,
  DEMO_EDUCATION_ARTICLES,
  DEMO_ORDERS,
  DEMO_PRODUCTS,
  DEMO_VILLAGES,
  DEMO_WASTE_BANKS,
} from "@/lib/demo-seed";
import { createAdminClient } from "@/lib/supabase/admin";
import { isDemoFallbackEnabled, isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { maskDonorName } from "@/lib/utils";
import type {
  DonationTrackingResult,
  EducationArticle,
  Order,
  PlatformStats,
  Product,
  ProductionBatch,
  Village,
  VillageImpactSummary,
  WasteBank,
  WasteCategory,
  WasteDonation,
} from "@/types/database";

function unwrapOne<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
}

export async function getVillages(): Promise<Village[]> {
  if (!isSupabaseConfigured()) {
    return isDemoFallbackEnabled() ? DEMO_VILLAGES : [];
  }

  const supabase = await createClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("villages")
    .select("*")
    .order("kecamatan", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    console.error("[getVillages]", error.message);
    return isDemoFallbackEnabled() ? DEMO_VILLAGES : [];
  }

  return (data ?? []) as Village[];
}

export async function getWasteBanks(kecamatan?: string): Promise<WasteBank[]> {
  if (!isSupabaseConfigured()) {
    if (!isDemoFallbackEnabled()) return [];
    return kecamatan
      ? DEMO_WASTE_BANKS.filter(
          (wb) => wb.village?.kecamatan.toLowerCase() === kecamatan.toLowerCase(),
        )
      : DEMO_WASTE_BANKS;
  }

  const supabase = await createClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("waste_banks")
    .select("*, village:villages(*)")
    .order("total_collected_kg", { ascending: false });

  if (error) {
    console.error("[getWasteBanks]", error.message);
    return isDemoFallbackEnabled() ? DEMO_WASTE_BANKS : [];
  }

  const rows = (data ?? []).map((row) => ({
    ...row,
    total_collected_kg: Number(row.total_collected_kg ?? 0),
    village: unwrapOne(row.village as Village | Village[] | null),
  })) as WasteBank[];

  if (kecamatan) {
    return rows.filter(
      (wb) => wb.village?.kecamatan.toLowerCase() === kecamatan.toLowerCase(),
    );
  }
  return rows;
}

export async function getEducationArticles(filters?: {
  category?: WasteCategory | "";
  query?: string;
  includeUnpublished?: boolean;
}): Promise<EducationArticle[]> {
  if (!isSupabaseConfigured()) {
    if (!isDemoFallbackEnabled()) return [];
    return DEMO_EDUCATION_ARTICLES.filter((article) => {
      if (!filters?.includeUnpublished && !article.is_published) return false;
      if (filters?.category && article.waste_category !== filters.category) return false;
      if (filters?.query) {
        const q = filters.query.toLowerCase();
        return (
          article.title.toLowerCase().includes(q) ||
          article.summary.toLowerCase().includes(q) ||
          article.output_product_idea.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }

  const supabase = await createClient();
  if (!supabase) return [];

  let req = supabase
    .from("education_articles")
    .select("*, village:villages(id, name, kecamatan, slug)")
    .order("created_at", { ascending: false });

  if (!filters?.includeUnpublished) {
    req = req.eq("is_published", true);
  }
  if (filters?.category) {
    req = req.eq("waste_category", filters.category);
  }
  if (filters?.query) {
    const safe = filters.query.replace(/[,%()]/g, " ").trim();
    if (safe) {
      req = req.or(`title.ilike.%${safe}%,summary.ilike.%${safe}%`);
    }
  }

  const { data, error } = await req;
  if (error) {
    console.error("[getEducationArticles]", error.message);
    return isDemoFallbackEnabled() ? DEMO_EDUCATION_ARTICLES : [];
  }

  return (data ?? []).map((row) => ({
    ...row,
    sorting_steps: Array.isArray(row.sorting_steps) ? row.sorting_steps : [],
    processing_steps: Array.isArray(row.processing_steps) ? row.processing_steps : [],
    village: unwrapOne(
      row.village as EducationArticle["village"] | EducationArticle["village"][],
    ),
  })) as EducationArticle[];
}

export async function getEducationArticleBySlug(
  slug: string,
): Promise<EducationArticle | null> {
  if (!isSupabaseConfigured()) {
    return isDemoFallbackEnabled()
      ? DEMO_EDUCATION_ARTICLES.find((a) => a.slug === slug) ?? null
      : null;
  }

  const supabase = await createClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("education_articles")
    .select("*, village:villages(id, name, kecamatan, slug)")
    .eq("slug", slug)
    .single();

  if (error || !data) {
    return isDemoFallbackEnabled()
      ? DEMO_EDUCATION_ARTICLES.find((a) => a.slug === slug) ?? null
      : null;
  }

  return {
    ...data,
    sorting_steps: Array.isArray(data.sorting_steps) ? data.sorting_steps : [],
    processing_steps: Array.isArray(data.processing_steps) ? data.processing_steps : [],
    village: unwrapOne(
      data.village as EducationArticle["village"] | EducationArticle["village"][],
    ),
  } as EducationArticle;
}

export async function getProducts(filters?: {
  villageId?: string;
  villageSlug?: string;
  category?: WasteCategory | "";
  query?: string;
  featured?: boolean;
  sort?: "terbaru" | "termurah" | "termahal";
  includeInactive?: boolean;
}): Promise<Product[]> {
  if (!isSupabaseConfigured()) {
    if (!isDemoFallbackEnabled()) return [];
    let list = DEMO_PRODUCTS.filter((p) => {
      if (!filters?.includeInactive && !p.is_active) return false;
      if (filters?.featured && !p.is_featured) return false;
      if (filters?.villageId && p.village_id !== filters.villageId) return false;
      if (filters?.villageSlug && p.village?.slug !== filters.villageSlug) return false;
      if (filters?.category && p.waste_category !== filters.category) return false;
      if (filters?.query) {
        const q = filters.query.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.village?.name.toLowerCase().includes(q) ?? false) ||
          (p.production_batch?.batch_code.toLowerCase().includes(q) ?? false)
        );
      }
      return true;
    });
    if (filters?.sort === "termurah") {
      list = [...list].sort((a, b) => a.price_idr - b.price_idr);
    } else if (filters?.sort === "termahal") {
      list = [...list].sort((a, b) => b.price_idr - a.price_idr);
    }
    return list;
  }

  const supabase = await createClient();
  if (!supabase) return [];

  let req = supabase
    .from("products")
    .select(
      "*, village:villages(id, name, kecamatan, slug), waste_bank:waste_banks(id, name, pic_name, whatsapp_number, address), production_batch:production_batches(id, batch_code, title, input_weight_kg, output_quantity, production_date, status)",
    );

  if (!filters?.includeInactive) req = req.eq("is_active", true);
  if (filters?.featured) req = req.eq("is_featured", true);
  if (filters?.villageId) req = req.eq("village_id", filters.villageId);
  if (filters?.category) req = req.eq("waste_category", filters.category);
  if (filters?.query) {
    const safe = filters.query.replace(/[,%()]/g, " ").trim();
    if (safe) {
      req = req.or(`name.ilike.%${safe}%,description.ilike.%${safe}%`);
    }
  }

  if (filters?.sort === "termurah") {
    req = req.order("price_idr", { ascending: true });
  } else if (filters?.sort === "termahal") {
    req = req.order("price_idr", { ascending: false });
  } else {
    req = req.order("created_at", { ascending: false });
  }

  const { data, error } = await req;
  if (error) {
    console.error("[getProducts]", error.message);
    return isDemoFallbackEnabled() ? DEMO_PRODUCTS : [];
  }

  const rows = (data ?? []).map((row) => ({
    ...row,
    village: unwrapOne(row.village as Product["village"] | Product["village"][]),
    waste_bank: unwrapOne(
      row.waste_bank as Product["waste_bank"] | Product["waste_bank"][],
    ),
    production_batch: unwrapOne(
      row.production_batch as
        | Product["production_batch"]
        | Product["production_batch"][],
    ),
  })) as Product[];

  if (filters?.villageSlug) {
    return rows.filter((p) => p.village?.slug === filters.villageSlug);
  }
  return rows;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!isSupabaseConfigured()) {
    return isDemoFallbackEnabled()
      ? DEMO_PRODUCTS.find((p) => p.slug === slug) ?? null
      : null;
  }

  const supabase = await createClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("products")
    .select(
      "*, village:villages(id, name, kecamatan, slug), waste_bank:waste_banks(id, name, pic_name, whatsapp_number, address), production_batch:production_batches(id, batch_code, title, input_weight_kg, output_quantity, production_date, status)",
    )
    .eq("slug", slug)
    .single();

  if (error || !data) {
    return isDemoFallbackEnabled()
      ? DEMO_PRODUCTS.find((p) => p.slug === slug) ?? null
      : null;
  }

  return {
    ...data,
    village: unwrapOne(data.village as Product["village"] | Product["village"][]),
    waste_bank: unwrapOne(
      data.waste_bank as Product["waste_bank"] | Product["waste_bank"][],
    ),
    production_batch: unwrapOne(
      data.production_batch as
        | Product["production_batch"]
        | Product["production_batch"][],
    ),
  } as Product;
}

export async function getProductionBatches(
  villageId?: string,
): Promise<ProductionBatch[]> {
  if (!isSupabaseConfigured()) {
    if (!isDemoFallbackEnabled()) return [];
    return villageId
      ? DEMO_BATCHES.filter((b) => b.village_id === villageId)
      : DEMO_BATCHES;
  }

  const supabase = await createClient();
  if (!supabase) return [];

  let req = supabase
    .from("production_batches")
    .select(
      "*, village:villages(id, name, kecamatan, slug), waste_bank:waste_banks(id, name)",
    )
    .order("production_date", { ascending: false });

  if (villageId) req = req.eq("village_id", villageId);

  const { data, error } = await req;
  if (error) {
    console.error("[getProductionBatches]", error.message);
    return isDemoFallbackEnabled() ? DEMO_BATCHES : [];
  }

  return (data ?? []).map((row) => ({
    ...row,
    input_weight_kg: Number(row.input_weight_kg ?? 0),
    village: unwrapOne(
      row.village as ProductionBatch["village"] | ProductionBatch["village"][],
    ),
    waste_bank: unwrapOne(
      row.waste_bank as
        | ProductionBatch["waste_bank"]
        | ProductionBatch["waste_bank"][],
    ),
  })) as ProductionBatch[];
}

export async function trackDonationByCode(
  rawCode: string,
): Promise<DonationTrackingResult | null> {
  const code = rawCode.trim().toUpperCase();
  if (!code) return null;

  if (!isSupabaseConfigured()) {
    const found = DEMO_DONATIONS.find((d) => d.tracking_code.toUpperCase() === code);
    if (!found) return null;
    return {
      tracking_code: found.tracking_code,
      donor_masked: maskDonorName(found.donor_name),
      village_name: found.village?.name ?? "-",
      kecamatan: found.village?.kecamatan ?? "-",
      waste_bank_name: found.waste_bank?.name ?? "-",
      waste_bank_wa: found.waste_bank?.whatsapp_number ?? "",
      waste_category: found.waste_category,
      estimated_weight_kg: found.estimated_weight_kg,
      actual_weight_kg: found.actual_weight_kg,
      pickup_method: found.pickup_method,
      preferred_date: found.preferred_date,
      status: found.status,
      status_notes: found.status_notes,
      created_at: found.created_at,
      updated_at: found.updated_at,
      verified_at: found.verified_at,
    };
  }

  // Tracking publik hanya mengembalikan data non-PII melalui server client/admin
  const serverClient = createAdminClient() ?? (await createClient());
  if (!serverClient) return null;

  const { data, error } = await serverClient
    .from("waste_donations")
    .select(
      "tracking_code, donor_name, waste_category, estimated_weight_kg, actual_weight_kg, pickup_method, preferred_date, status, status_notes, created_at, updated_at, verified_at, village:villages(name, kecamatan), waste_bank:waste_banks(name, whatsapp_number)",
    )
    .ilike("tracking_code", code)
    .maybeSingle();

  if (error || !data) return null;

  const village = unwrapOne(
    data.village as
      | { name: string; kecamatan: string }
      | Array<{ name: string; kecamatan: string }>
      | null,
  );
  const wasteBank = unwrapOne(
    data.waste_bank as
      | { name: string; whatsapp_number: string }
      | Array<{ name: string; whatsapp_number: string }>
      | null,
  );

  return {
    tracking_code: data.tracking_code,
    donor_masked: maskDonorName(data.donor_name),
    village_name: village?.name ?? "-",
    kecamatan: village?.kecamatan ?? "-",
    waste_bank_name: wasteBank?.name ?? "-",
    waste_bank_wa: wasteBank?.whatsapp_number ?? "",
    waste_category: data.waste_category,
    estimated_weight_kg: Number(data.estimated_weight_kg ?? 0),
    actual_weight_kg:
      data.actual_weight_kg !== null ? Number(data.actual_weight_kg) : null,
    pickup_method: data.pickup_method,
    preferred_date: data.preferred_date,
    status: data.status,
    status_notes: data.status_notes,
    created_at: data.created_at,
    updated_at: data.updated_at,
    verified_at: data.verified_at,
  };
}

export async function getPlatformStats(): Promise<PlatformStats> {
  if (!isSupabaseConfigured()) {
    const villageBreakdown: VillageImpactSummary[] = DEMO_VILLAGES.map((v) => {
      const wb = DEMO_WASTE_BANKS.find((b) => b.village_id === v.id)!;
      return {
        village_id: v.id,
        village_slug: v.slug,
        village_name: v.name,
        kecamatan: v.kecamatan,
        waste_bank_id: wb.id,
        waste_bank_name: wb.name,
        total_collected_kg: wb.total_collected_kg,
        active_members: wb.active_members,
        is_active: wb.is_active,
        active_products_count: DEMO_PRODUCTS.filter(
          (p) => p.village_id === v.id && p.is_active,
        ).length,
        production_batches_count: DEMO_BATCHES.filter((b) => b.village_id === v.id)
          .length,
      };
    });

    return {
      total_villages: DEMO_VILLAGES.length,
      active_waste_banks: DEMO_WASTE_BANKS.filter((w) => w.is_active).length,
      total_collected_kg: villageBreakdown.reduce(
        (acc, item) => acc + item.total_collected_kg,
        0,
      ),
      total_active_members: villageBreakdown.reduce(
        (acc, item) => acc + item.active_members,
        0,
      ),
      total_products: DEMO_PRODUCTS.filter((p) => p.is_active).length,
      total_articles: DEMO_EDUCATION_ARTICLES.filter((a) => a.is_published).length,
      total_batches: DEMO_BATCHES.length,
      total_donations: DEMO_DONATIONS.length,
      pending_donations: DEMO_DONATIONS.filter((d) =>
        ["diajukan", "dijemput", "ditimbang"].includes(d.status),
      ).length,
      mode: "demo",
      village_breakdown: villageBreakdown,
    };
  }

  const supabase = await createClient();
  const admin = createAdminClient();
  if (!supabase) {
    return {
      total_villages: 0,
      active_waste_banks: 0,
      total_collected_kg: 0,
      total_active_members: 0,
      total_products: 0,
      total_articles: 0,
      total_batches: 0,
      total_donations: 0,
      pending_donations: 0,
      mode: "supabase",
      village_breakdown: [],
    };
  }

  const [summaryRes, productsRes, articlesRes, batchesRes, donationsRes] =
    await Promise.all([
      supabase.from("village_impact_summary").select("*"),
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("is_active", true),
      supabase
        .from("education_articles")
        .select("id", { count: "exact", head: true })
        .eq("is_published", true),
      supabase.from("production_batches").select("id", { count: "exact", head: true }),
      (admin ?? supabase).from("waste_donations").select("status"),
    ]);

  const breakdown = ((summaryRes.data ?? []) as VillageImpactSummary[]).map(
    (row) => ({
      ...row,
      total_collected_kg: Number(row.total_collected_kg ?? 0),
      active_members: Number(row.active_members ?? 0),
      active_products_count: Number(row.active_products_count ?? 0),
      production_batches_count: Number(row.production_batches_count ?? 0),
    }),
  );

  const donationsList = donationsRes.data ?? [];

  return {
    total_villages: breakdown.length,
    active_waste_banks: breakdown.filter((v) => v.is_active).length,
    total_collected_kg: breakdown.reduce((s, v) => s + v.total_collected_kg, 0),
    total_active_members: breakdown.reduce((s, v) => s + v.active_members, 0),
    total_products: productsRes.count ?? 0,
    total_articles: articlesRes.count ?? 0,
    total_batches: batchesRes.count ?? 0,
    total_donations: donationsList.length,
    pending_donations: donationsList.filter((d) =>
      ["diajukan", "dijemput", "ditimbang"].includes(String(d.status)),
    ).length,
    mode: "supabase",
    village_breakdown: breakdown,
  };
}

export async function getDemoDashboardData(): Promise<{
  donations: WasteDonation[];
  orders: Order[];
}> {
  return {
    donations: DEMO_DONATIONS,
    orders: DEMO_ORDERS,
  };
}
