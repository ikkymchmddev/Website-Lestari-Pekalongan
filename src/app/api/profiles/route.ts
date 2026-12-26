import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { adminUpdateProfileSchema, updateProfileSchema } from "@/lib/validators";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ data: [] });
  }

  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  if (session.profile.role !== "admin_kabupaten") {
    return NextResponse.json({ data: [session.profile] });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Koneksi Supabase gagal." }, { status: 500 });
  }

  const { data, error } = await supabase
    .from("profiles")
    .select(
      "id, full_name, email, phone, address, role, village_id, avatar_url, created_at, updated_at, village:villages(id, name, kecamatan, slug)",
    )
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ data: data ?? [] });
}

export async function PATCH(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Mode Demo aktif: hubungkan Supabase untuk memperbarui profil." },
      { status: 503 },
    );
  }

  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Koneksi Supabase gagal." }, { status: 500 });
  }

  // Jika Admin Kabupaten memperbarui peran pengguna lain
  if (body?.target_user_id && session.profile.role === "admin_kabupaten") {
    const parsed = adminUpdateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data peran tidak valid." },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from("profiles")
      .update({
        role: parsed.data.role,
        village_id: parsed.data.village_id ?? null,
      })
      .eq("id", String(body.target_user_id))
      .select(
        "id, full_name, email, phone, address, role, village_id, avatar_url, created_at, updated_at, village:villages(id, name, kecamatan, slug)",
      )
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ data });
  }

  // Pengguna memperbarui profilnya sendiri (tidak bisa mengubah role)
  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data profil tidak valid." },
      { status: 400 },
    );
  }

  const payload =
    session.profile.role === "pkk_desa"
      ? {
          full_name: parsed.data.full_name,
          phone: parsed.data.phone,
          address: parsed.data.address,
        }
      : parsed.data;

  const { data, error } = await supabase
    .from("profiles")
    .update(payload)
    .eq("id", session.userId)
    .select(
      "id, full_name, email, phone, address, role, village_id, avatar_url, created_at, updated_at, village:villages(id, name, kecamatan, slug)",
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ data });
}
