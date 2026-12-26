import { NextRequest, NextResponse } from "next/server";
import { canManageVillage, getAuthenticatedSession } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { updateDonationStatusSchema } from "@/lib/validators";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Mode Demo aktif: hubungkan Supabase untuk memperbarui status setoran." },
      { status: 503 },
    );
  }

  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = updateDonationStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data status tidak valid." },
      { status: 400 },
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Koneksi Supabase gagal." }, { status: 500 });
  }

  const { data: existing, error: findErr } = await supabase
    .from("waste_donations")
    .select("id, village_id, waste_bank_id, status, actual_weight_kg")
    .eq("id", id)
    .single();

  if (findErr || !existing) {
    return NextResponse.json(
      { error: "Data setoran tidak ditemukan." },
      { status: 404 },
    );
  }

  if (!canManageVillage(session.profile, existing.village_id)) {
    return NextResponse.json(
      { error: "Anda tidak memiliki izin memverifikasi setoran desa lain." },
      { status: 403 },
    );
  }

  const shouldVerify = ["ditimbang", "stok_olahan"].includes(parsed.data.status);
  const actualWeight =
    parsed.data.actual_weight_kg !== undefined
      ? parsed.data.actual_weight_kg
      : existing.actual_weight_kg;

  if (shouldVerify && (actualWeight === null || actualWeight <= 0)) {
    return NextResponse.json(
      { error: "Berat aktual (> 0 kg) wajib diisi saat menimbang atau memasukkan ke stok olahan." },
      { status: 400 },
    );
  }

  const { data: updated, error: updErr } = await supabase
    .from("waste_donations")
    .update({
      status: parsed.data.status,
      actual_weight_kg: actualWeight,
      status_notes: parsed.data.status_notes ?? null,
      verified_by: shouldVerify ? session.userId : null,
      verified_at: shouldVerify ? new Date().toISOString() : null,
    })
    .eq("id", id)
    .select(
      "*, village:villages(id, name, kecamatan, slug), waste_bank:waste_banks(id, name, whatsapp_number, pic_name)",
    )
    .single();

  if (updErr) {
    return NextResponse.json({ error: updErr.message }, { status: 400 });
  }

  // Tambah akumulasi tonase Bank Sampah jika baru pertama kali masuk status stok_olahan
  if (
    parsed.data.status === "stok_olahan" &&
    existing.status !== "stok_olahan" &&
    actualWeight &&
    actualWeight > 0
  ) {
    const db = createAdminClient() ?? supabase;
    const { data: bank } = await db
      .from("waste_banks")
      .select("total_collected_kg")
      .eq("id", existing.waste_bank_id)
      .single();

    if (bank) {
      await db
        .from("waste_banks")
        .update({
          total_collected_kg: Number(bank.total_collected_kg ?? 0) + Number(actualWeight),
        })
        .eq("id", existing.waste_bank_id);
    }
  }

  return NextResponse.json({ data: updated });
}
