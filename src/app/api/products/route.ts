import { NextRequest, NextResponse } from "next/server";
import { canManageVillage, getAuthenticatedSession } from "@/lib/auth";
import { getProducts } from "@/lib/data/queries";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import { createProductSchema, wasteCategorySchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const rawCat = sp.get("category") ?? "";
    const parsedCat = rawCat ? wasteCategorySchema.safeParse(rawCat) : null;
    const sortParam = sp.get("sort");
    const sort =
      sortParam === "termurah" || sortParam === "termahal"
        ? sortParam
        : "terbaru";

    const data = await getProducts({
      villageId: sp.get("village_id") ?? undefined,
      villageSlug: sp.get("desa") ?? undefined,
      category: parsedCat?.success ? parsedCat.data : "",
      query: sp.get("q") ?? undefined,
      featured: sp.get("featured") === "true",
      sort,
    });

    return NextResponse.json({ data });
  } catch (error) {
    console.error("[GET /api/products]", error);
    return NextResponse.json(
      { error: "Gagal memuat katalog produk." },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Mode Demo aktif: hubungkan Supabase untuk menambah produk." },
      { status: 503 },
    );
  }

  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  if (!["pkk_desa", "admin_kabupaten"].includes(session.profile.role)) {
    return NextResponse.json(
      { error: "Hanya pengurus PKK Desa atau Admin Kabupaten yang dapat menambah produk." },
      { status: 403 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = createProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data produk tidak valid." },
      { status: 400 },
    );
  }

  const villageId =
    session.profile.role === "pkk_desa"
      ? session.profile.village_id
      : parsed.data.village_id;

  if (!villageId || !canManageVillage(session.profile, villageId)) {
    return NextResponse.json(
      { error: "Desa produk tidak sesuai dengan hak akses Anda." },
      { status: 403 },
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Koneksi Supabase gagal." }, { status: 500 });
  }

  const { data: wasteBank } = await supabase
    .from("waste_banks")
    .select("id")
    .eq("village_id", villageId)
    .single();

  if (!wasteBank) {
    return NextResponse.json(
      { error: "Bank Sampah untuk desa tersebut belum terdaftar." },
      { status: 400 },
    );
  }

  const uniqueSlug = `${slugify(parsed.data.name)}-${Date.now().toString(36).slice(-4)}`;

  const { data, error } = await supabase
    .from("products")
    .insert({
      slug: uniqueSlug,
      village_id: villageId,
      waste_bank_id: wasteBank.id,
      production_batch_id: parsed.data.production_batch_id || null,
      name: parsed.data.name,
      waste_category: parsed.data.waste_category,
      description: parsed.data.description,
      price_idr: parsed.data.price_idr,
      stock: parsed.data.stock,
      unit: parsed.data.unit,
      weight_gram: parsed.data.weight_gram,
      materials_used: parsed.data.materials_used,
      image_url: parsed.data.image_url ?? null,
      is_featured: parsed.data.is_featured,
      is_active: parsed.data.is_active,
    })
    .select(
      "*, village:villages(id, name, kecamatan, slug), waste_bank:waste_banks(id, name, pic_name, whatsapp_number, address), production_batch:production_batches(id, batch_code, title, input_weight_kg, output_quantity, production_date, status)",
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ data }, { status: 201 });
}
