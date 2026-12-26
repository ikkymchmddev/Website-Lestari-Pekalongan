import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedSession, canManageVillage } from "@/lib/auth";
import { getVillages, getWasteBanks } from "@/lib/data/queries";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { updateWasteBankSchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  try {
    const kecamatan = request.nextUrl.searchParams.get("kecamatan") ?? undefined;
    const [villages, wasteBanks] = await Promise.all([
      getVillages(),
      getWasteBanks(kecamatan),
    ]);
    return NextResponse.json({ villages, waste_banks: wasteBanks });
  } catch (error) {
    console.error("[GET /api/villages]", error);
    return NextResponse.json(
      { error: "Gagal memuat direktori desa dan bank sampah." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Perubahan Bank Sampah memerlukan koneksi Supabase aktif." },
      { status: 503 },
    );
  }

  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const wasteBankId = body?.waste_bank_id;
  if (!wasteBankId || typeof wasteBankId !== "string") {
    return NextResponse.json({ error: "waste_bank_id wajib diisi." }, { status: 400 });
  }

  const parsed = updateWasteBankSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data tidak valid." },
      { status: 400 },
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase client gagal dibuat." }, { status: 500 });
  }

  const { data: targetBank, error: fetchErr } = await supabase
    .from("waste_banks")
    .select("id, village_id")
    .eq("id", wasteBankId)
    .single();

  if (fetchErr || !targetBank) {
    return NextResponse.json({ error: "Bank Sampah tidak ditemukan." }, { status: 404 });
  }

  if (!canManageVillage(session.profile, targetBank.village_id)) {
    return NextResponse.json(
      { error: "Anda tidak memiliki izin mengelola Bank Sampah desa ini." },
      { status: 403 },
    );
  }

  const { data, error } = await supabase
    .from("waste_banks")
    .update(parsed.data)
    .eq("id", wasteBankId)
    .select("*, village:villages(*)")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ data });
}
