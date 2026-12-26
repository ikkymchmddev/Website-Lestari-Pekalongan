import { z } from "zod";

export const wasteCategorySchema = z.enum([
  "plastik",
  "kertas",
  "organik",
  "logam",
  "kaca",
  "tekstil",
  "minyak_jelantah",
  "elektronik",
]);

export const donationStatusSchema = z.enum([
  "diajukan",
  "dijemput",
  "ditimbang",
  "stok_olahan",
  "ditolak",
]);

export const pickupMethodSchema = z.enum(["jemput_pkk", "antar_sendiri"]);

export const orderStatusSchema = z.enum([
  "menunggu_konfirmasi",
  "dikonfirmasi",
  "diproses",
  "selesai",
  "dibatalkan",
]);

export const batchStatusSchema = z.enum(["perencanaan", "produksi", "selesai"]);

export const articleDifficultySchema = z.enum(["mudah", "menengah", "lanjut"]);

export const appRoleSchema = z.enum(["warga", "pkk_desa", "admin_kabupaten"]);

export const createDonationSchema = z.object({
  donor_name: z.string().trim().min(2, "Nama lengkap minimal 2 karakter").max(120),
  donor_phone: z
    .string()
    .trim()
    .min(9, "Nomor WhatsApp tidak valid")
    .max(20)
    .regex(/^[0-9+\-\s()]+$/, "Nomor telepon hanya boleh angka atau simbol + -"),
  donor_address: z.string().trim().min(5, "Alamat lengkap wajib diisi").max(300),
  village_id: z.string().uuid("Pilih desa tujuan yang valid"),
  waste_category: wasteCategorySchema,
  estimated_weight_kg: z.coerce
    .number()
    .positive("Perkiraan berat harus lebih dari 0 kg")
    .max(5000, "Perkiraan berat maksimal 5.000 kg per pengajuan"),
  pickup_method: pickupMethodSchema,
  preferred_date: z.string().trim().optional().nullable(),
  notes: z.string().trim().max(500).optional().nullable(),
  proof_image_url: z.string().trim().max(1000).optional().nullable(),
});

export const updateDonationStatusSchema = z.object({
  status: donationStatusSchema,
  actual_weight_kg: z.coerce.number().min(0).max(5000).optional().nullable(),
  status_notes: z.string().trim().max(500).optional().nullable(),
});

export const createEducationSchema = z.object({
  title: z.string().trim().min(5, "Judul minimal 5 karakter").max(160),
  summary: z.string().trim().min(10, "Ringkasan minimal 10 karakter").max(350),
  waste_category: wasteCategorySchema,
  difficulty_level: articleDifficultySchema.default("mudah"),
  sorting_steps: z.array(z.string().trim().min(3)).min(1, "Minimal 1 langkah pilah"),
  processing_steps: z.array(z.string().trim().min(3)).min(1, "Minimal 1 langkah olah"),
  output_product_idea: z.string().trim().min(3).max(200),
  estimated_value_per_kg: z.coerce.number().int().min(0).max(1000000).default(0),
  content_markdown: z.string().trim().min(20, "Isi panduan minimal 20 karakter").max(10000),
  cover_image_url: z.string().trim().max(1000).optional().nullable(),
  village_id: z.string().uuid().optional().nullable(),
  is_published: z.boolean().default(true),
});

export const updateEducationSchema = createEducationSchema.partial();

export const createBatchSchema = z.object({
  batch_code: z
    .string()
    .trim()
    .min(4)
    .max(40)
    .regex(/^[A-Z0-9-]+$/, "Gunakan huruf kapital, angka, dan tanda hubung"),
  village_id: z.string().uuid().optional(),
  title: z.string().trim().min(4).max(160),
  waste_category: wasteCategorySchema,
  input_weight_kg: z.coerce.number().positive().max(10000),
  output_quantity: z.coerce.number().int().min(0).max(100000),
  production_date: z.string().trim().min(8),
  notes: z.string().trim().max(500).optional().nullable(),
  status: batchStatusSchema.default("produksi"),
});

export const createProductSchema = z.object({
  name: z.string().trim().min(3, "Nama produk minimal 3 karakter").max(160),
  village_id: z.string().uuid().optional(),
  production_batch_id: z.string().uuid().optional().nullable(),
  waste_category: wasteCategorySchema,
  description: z.string().trim().min(10, "Deskripsi minimal 10 karakter").max(2000),
  price_idr: z.coerce.number().int().positive("Harga harus lebih dari Rp0").max(50000000),
  stock: z.coerce.number().int().min(0).max(100000).default(0),
  unit: z.string().trim().min(1).max(30).default("pcs"),
  weight_gram: z.coerce.number().int().positive().max(500000).default(250),
  materials_used: z.string().trim().min(3).max(400),
  image_url: z.string().trim().max(1000).optional().nullable(),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
});

export const updateProductSchema = createProductSchema.partial();

export const createOrderSchema = z.object({
  buyer_name: z.string().trim().min(2, "Nama pembeli wajib diisi").max(120),
  buyer_phone: z
    .string()
    .trim()
    .min(9, "Nomor WhatsApp pembeli tidak valid")
    .max(20)
    .regex(/^[0-9+\-\s()]+$/, "Nomor telepon tidak valid"),
  buyer_address: z.string().trim().min(5, "Alamat pengiriman/pengambilan wajib diisi").max(300),
  notes: z.string().trim().max(500).optional().nullable(),
  village_id: z.string().uuid("Desa tujuan tidak valid"),
  items: z
    .array(
      z.object({
        product_id: z.string().uuid(),
        quantity: z.coerce.number().int().positive().max(500),
      }),
    )
    .min(1, "Keranjang tidak boleh kosong"),
});

export const updateOrderStatusSchema = z.object({
  status: orderStatusSchema,
});

export const updateProfileSchema = z.object({
  full_name: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(20).optional().nullable(),
  address: z.string().trim().max(300).optional().nullable(),
  village_id: z.string().uuid().optional().nullable(),
});

export const adminUpdateProfileSchema = z.object({
  role: appRoleSchema,
  village_id: z.string().uuid().optional().nullable(),
});

export const updateWasteBankSchema = z.object({
  name: z.string().trim().min(3).max(140).optional(),
  address: z.string().trim().min(5).max(300).optional(),
  pic_name: z.string().trim().min(2).max(120).optional(),
  whatsapp_number: z
    .string()
    .trim()
    .regex(/^[0-9]{10,16}$/, "Gunakan format angka 628xxxxxxxxxx")
    .optional(),
  operational_hours: z.string().trim().min(4).max(120).optional(),
  is_active: z.boolean().optional(),
  active_members: z.coerce.number().int().min(0).max(100000).optional(),
});
