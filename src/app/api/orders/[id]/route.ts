import { NextRequest, NextResponse } from "next/server";
import { canManageVillage, getAuthenticatedSession } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { updateOrderStatusSchema } from "@/lib/validators";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Mode Demo aktif: hubungkan Supabase untuk memperbarui pesanan." },
      { status: 503 },
    );
  }

  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = updateOrderStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Status pesanan tidak valid." },
      { status: 400 },
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Koneksi Supabase gagal." }, { status: 500 });
  }

  const { data: existing } = await supabase
    .from("orders")
    .select("id, village_id")
    .eq("id", id)
    .single();

  if (!existing) {
    return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
  }

  if (!canManageVillage(session.profile, existing.village_id)) {
    return NextResponse.json(
      { error: "Anda tidak memiliki izin mengubah pesanan desa lain." },
      { status: 403 },
    );
  }

  const { data, error } = await supabase
    .from("orders")
    .update({ status: parsed.data.status })
    .eq("id", id)
    .select(
      "*, village:villages(id, name, kecamatan, slug), waste_bank:waste_banks(id, name, whatsapp_number, pic_name), order_items(*)",
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ data });
}
