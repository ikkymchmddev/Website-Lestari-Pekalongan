import { NextRequest, NextResponse } from "next/server";
import { canManageVillage, getAuthenticatedSession } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { updateProductSchema } from "@/lib/validators";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase belum dikonfigurasi." },
      { status: 503 },
    );
  }

  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = updateProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data produk tidak valid." },
      { status: 400 },
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Koneksi Supabase gagal." }, { status: 500 });
  }

  const { data: existing } = await supabase
    .from("products")
    .select("id, village_id")
    .eq("id", id)
    .single();

  if (!existing) {
    return NextResponse.json({ error: "Produk tidak ditemukan." }, { status: 404 });
  }

  if (!canManageVillage(session.profile, existing.village_id)) {
    return NextResponse.json(
      { error: "Anda tidak memiliki izin mengubah produk desa ini." },
      { status: 403 },
    );
  }

  const { village_id: _ignoredVillage, ...safePayload } = parsed.data;
  void _ignoredVillage;

  const { data, error } = await supabase
    .from("products")
    .update(safePayload)
    .eq("id", id)
    .select(
      "*, village:villages(id, name, kecamatan, slug), waste_bank:waste_banks(id, name, pic_name, whatsapp_number, address), production_batch:production_batches(id, batch_code, title, input_weight_kg, output_quantity, production_date, status)",
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ data });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase belum dikonfigurasi." },
      { status: 503 },
    );
  }

  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  const { id } = await context.params;
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Koneksi Supabase gagal." }, { status: 500 });
  }

  const { data: existing } = await supabase
    .from("products")
    .select("id, village_id")
    .eq("id", id)
    .single();

  if (!existing) {
    return NextResponse.json({ error: "Produk tidak ditemukan." }, { status: 404 });
  }

  if (!canManageVillage(session.profile, existing.village_id)) {
    return NextResponse.json(
      { error: "Anda tidak memiliki izin menghapus produk desa ini." },
      { status: 403 },
    );
  }

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ deleted: true });
}
