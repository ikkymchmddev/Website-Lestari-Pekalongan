import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth";
import { DEMO_DONATIONS, DEMO_VILLAGES, DEMO_WASTE_BANKS } from "@/lib/demo-seed";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { generateTrackingCode } from "@/lib/utils";
import { createDonationSchema } from "@/lib/validators";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ mode: "demo", data: DEMO_DONATIONS });
  }

  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Koneksi Supabase gagal." }, { status: 500 });
  }

  // RLS otomatis menyaring: warga (miliknya), pkk_desa (desanya), admin_kabupaten (semua)
  const { data, error } = await supabase
    .from("waste_donations")
    .select(
      "*, village:villages(id, name, kecamatan, slug), waste_bank:waste_banks(id, name, whatsapp_number, pic_name)",
    )
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ mode: "supabase", data: data ?? [] });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = createDonationSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data setoran tidak valid." },
      { status: 400 },
    );
  }

  const trackingCode = generateTrackingCode();

  if (!isSupabaseConfigured()) {
    const village = DEMO_VILLAGES.find((v) => v.id === parsed.data.village_id);
    const wasteBank = DEMO_WASTE_BANKS.find(
      (wb) => wb.village_id === parsed.data.village_id,
    );

    if (!village || !wasteBank) {
      return NextResponse.json(
        { error: "Desa atau Bank Sampah tujuan tidak ditemukan." },
        { status: 404 },
      );
    }

    const demoRecord = {
      id: `demo-${Date.now()}`,
      tracking_code: trackingCode,
      donor_id: null,
      ...parsed.data,
      waste_bank_id: wasteBank.id,
      actual_weight_kg: null,
      status: "diajukan" as const,
      status_notes: "Laporan demo diterima. Hubungkan Supabase agar tersimpan permanen.",
      verified_by: null,
      verified_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      village,
      waste_bank: wasteBank,
    };

    return NextResponse.json({ mode: "demo", data: demoRecord }, { status: 201 });
  }

  const session = await getAuthenticatedSession();
  const userClient = await createClient();
  const adminClient = createAdminClient();

  // Guest donation membutuhkan admin client di server agar RLS tidak memblokir tanpa login
  const db = session ? userClient : adminClient;
  if (!db) {
    return NextResponse.json(
      {
        error:
          "Pengajuan tanpa login memerlukan SUPABASE_SERVICE_ROLE_KEY di server, atau silakan login sebagai Warga terlebih dahulu.",
      },
      { status: 401 },
    );
  }

  const lookupDb = adminClient ?? userClient;
  const { data: wasteBank, error: wbError } = await lookupDb!
    .from("waste_banks")
    .select("id, name, whatsapp_number, pic_name")
    .eq("village_id", parsed.data.village_id)
    .single();

  if (wbError || !wasteBank) {
    return NextResponse.json(
      { error: "Bank Sampah untuk desa tersebut tidak ditemukan." },
      { status: 404 },
    );
  }

  const { data, error } = await db
    .from("waste_donations")
    .insert({
      tracking_code: trackingCode,
      donor_id: session?.userId ?? null,
      donor_name: parsed.data.donor_name,
      donor_phone: parsed.data.donor_phone,
      donor_address: parsed.data.donor_address,
      village_id: parsed.data.village_id,
      waste_bank_id: wasteBank.id,
      waste_category: parsed.data.waste_category,
      estimated_weight_kg: parsed.data.estimated_weight_kg,
      pickup_method: parsed.data.pickup_method,
      preferred_date: parsed.data.preferred_date || null,
      notes: parsed.data.notes || null,
      proof_image_url: parsed.data.proof_image_url || null,
      status: "diajukan",
      status_notes: "Laporan setoran diterima sistem, menunggu konfirmasi jadwal PKK.",
    })
    .select(
      "*, village:villages(id, name, kecamatan, slug), waste_bank:waste_banks(id, name, whatsapp_number, pic_name)",
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ mode: "supabase", data }, { status: 201 });
}
