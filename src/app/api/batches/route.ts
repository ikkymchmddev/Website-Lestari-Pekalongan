import { NextRequest, NextResponse } from "next/server";
import { canManageVillage, getAuthenticatedSession } from "@/lib/auth";
import { getProductionBatches } from "@/lib/data/queries";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { createBatchSchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  try {
    const villageId = request.nextUrl.searchParams.get("village_id") ?? undefined;
    const batches = await getProductionBatches(villageId);
    return NextResponse.json({ data: batches });
  } catch (error) {
    console.error("[GET /api/batches]", error);
    return NextResponse.json(
      { error: "Gagal memuat data batch produksi." },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Mode Demo aktif: hubungkan Supabase untuk menyimpan batch baru." },
      { status: 503 },
    );
  }

  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  if (!["pkk_desa", "admin_kabupaten"].includes(session.profile.role)) {
    return NextResponse.json(
      { error: "Hanya pengurus PKK Desa atau Admin Kabupaten yang dapat membuat batch." },
      { status: 403 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = createBatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data batch tidak valid." },
      { status: 400 },
    );
  }

  const villageId =
    session.profile.role === "pkk_desa"
      ? session.profile.village_id
      : parsed.data.village_id;

  if (!villageId || !canManageVillage(session.profile, villageId)) {
    return NextResponse.json(
      { error: "Wilayah desa batch tidak sesuai kewenangan akun Anda." },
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
      { error: "Desa tersebut belum memiliki Bank Sampah aktif." },
      { status: 400 },
    );
  }

  const { data, error } = await supabase
    .from("production_batches")
    .insert({
      batch_code: parsed.data.batch_code,
      village_id: villageId,
      waste_bank_id: wasteBank.id,
      title: parsed.data.title,
      waste_category: parsed.data.waste_category,
      input_weight_kg: parsed.data.input_weight_kg,
      output_quantity: parsed.data.output_quantity,
      production_date: parsed.data.production_date,
      notes: parsed.data.notes ?? null,
      status: parsed.data.status,
      created_by: session.userId,
    })
    .select(
      "*, village:villages(id, name, kecamatan, slug), waste_bank:waste_banks(id, name)",
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ data }, { status: 201 });
}
