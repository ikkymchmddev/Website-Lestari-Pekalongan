export type AppRole = "warga" | "pkk_desa" | "admin_kabupaten";

export type WasteCategory =
  | "plastik"
  | "kertas"
  | "organik"
  | "logam"
  | "kaca"
  | "tekstil"
  | "minyak_jelantah"
  | "elektronik";

export type DonationStatus =
  | "diajukan"
  | "dijemput"
  | "ditimbang"
  | "stok_olahan"
  | "ditolak";

export type PickupMethod = "jemput_pkk" | "antar_sendiri";

export type OrderStatus =
  | "menunggu_konfirmasi"
  | "dikonfirmasi"
  | "diproses"
  | "selesai"
  | "dibatalkan";

export type BatchStatus = "perencanaan" | "produksi" | "selesai";

export type ArticleDifficulty = "mudah" | "menengah" | "lanjut";

export interface Village {
  id: string;
  slug: string;
  name: string;
  kecamatan: string;
  kode_pos: string | null;
  description: string | null;
  population_estimate: number | null;
  created_at: string;
  updated_at: string;
}

export interface WasteBank {
  id: string;
  village_id: string;
  name: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  pic_name: string;
  whatsapp_number: string;
  operational_hours: string;
  is_active: boolean;
  total_collected_kg: number;
  active_members: number;
  created_at: string;
  updated_at: string;
  village?: Village | null;
}

export interface Profile {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  role: AppRole;
  village_id: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
  village?: Pick<Village, "id" | "name" | "kecamatan" | "slug"> | null;
}

export interface WasteDonation {
  id: string;
  tracking_code: string;
  donor_id: string | null;
  donor_name: string;
  donor_phone: string;
  donor_address: string;
  village_id: string;
  waste_bank_id: string;
  waste_category: WasteCategory;
  estimated_weight_kg: number;
  actual_weight_kg: number | null;
  pickup_method: PickupMethod;
  preferred_date: string | null;
  notes: string | null;
  proof_image_url: string | null;
  status: DonationStatus;
  status_notes: string | null;
  verified_by: string | null;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
  village?: Pick<Village, "id" | "name" | "kecamatan" | "slug"> | null;
  waste_bank?: Pick<WasteBank, "id" | "name" | "whatsapp_number" | "pic_name"> | null;
}

export interface DonationTrackingResult {
  tracking_code: string;
  donor_masked: string;
  village_name: string;
  kecamatan: string;
  waste_bank_name: string;
  waste_bank_wa: string;
  waste_category: WasteCategory;
  estimated_weight_kg: number;
  actual_weight_kg: number | null;
  pickup_method: PickupMethod;
  preferred_date: string | null;
  status: DonationStatus;
  status_notes: string | null;
  created_at: string;
  updated_at: string;
  verified_at: string | null;
}

export interface EducationArticle {
  id: string;
  slug: string;
  title: string;
  summary: string;
  waste_category: WasteCategory;
  difficulty_level: ArticleDifficulty;
  sorting_steps: string[];
  processing_steps: string[];
  output_product_idea: string;
  estimated_value_per_kg: number;
  content_markdown: string;
  cover_image_url: string | null;
  author_id: string | null;
  village_id: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  village?: Pick<Village, "id" | "name" | "kecamatan" | "slug"> | null;
}

export interface ProductionBatch {
  id: string;
  batch_code: string;
  village_id: string;
  waste_bank_id: string;
  title: string;
  waste_category: WasteCategory;
  input_weight_kg: number;
  output_quantity: number;
  production_date: string;
  notes: string | null;
  status: BatchStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  village?: Pick<Village, "id" | "name" | "kecamatan" | "slug"> | null;
  waste_bank?: Pick<WasteBank, "id" | "name"> | null;
}

export interface Product {
  id: string;
  slug: string;
  village_id: string;
  waste_bank_id: string;
  production_batch_id: string | null;
  name: string;
  waste_category: WasteCategory;
  description: string;
  price_idr: number;
  stock: number;
  unit: string;
  weight_gram: number;
  materials_used: string;
  image_url: string | null;
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  village?: Pick<Village, "id" | "name" | "kecamatan" | "slug"> | null;
  waste_bank?: Pick<
    WasteBank,
    "id" | "name" | "pic_name" | "whatsapp_number" | "address"
  > | null;
  production_batch?: Pick<
    ProductionBatch,
    "id" | "batch_code" | "title" | "input_weight_kg" | "output_quantity" | "production_date" | "status"
  > | null;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name_snapshot: string;
  batch_code_snapshot: string | null;
  unit_price_idr: number;
  quantity: number;
  subtotal_idr: number;
  created_at: string;
}

export interface Order {
  id: string;
  order_code: string;
  buyer_id: string | null;
  buyer_name: string;
  buyer_phone: string;
  buyer_address: string;
  village_id: string;
  waste_bank_id: string;
  total_amount_idr: number;
  notes: string | null;
  status: OrderStatus;
  whatsapp_url: string | null;
  created_at: string;
  updated_at: string;
  village?: Pick<Village, "id" | "name" | "kecamatan" | "slug"> | null;
  waste_bank?: Pick<WasteBank, "id" | "name" | "whatsapp_number" | "pic_name"> | null;
  order_items?: OrderItem[];
}

export interface VillageImpactSummary {
  village_id: string;
  village_slug: string;
  village_name: string;
  kecamatan: string;
  waste_bank_id: string;
  waste_bank_name: string;
  total_collected_kg: number;
  active_members: number;
  is_active: boolean;
  active_products_count: number;
  production_batches_count: number;
}

export interface PlatformStats {
  total_villages: number;
  active_waste_banks: number;
  total_collected_kg: number;
  total_active_members: number;
  total_products: number;
  total_articles: number;
  total_batches: number;
  total_donations: number;
  pending_donations: number;
  mode: "supabase" | "demo";
  village_breakdown: VillageImpactSummary[];
}

export interface CartItem {
  product_id: string;
  slug: string;
  name: string;
  price_idr: number;
  unit: string;
  stock: number;
  quantity: number;
  image_url: string | null;
  village_id: string;
  village_name: string;
  waste_bank_id: string;
  waste_bank_name: string;
  waste_bank_wa: string;
  batch_code: string | null;
  waste_category: WasteCategory;
}
