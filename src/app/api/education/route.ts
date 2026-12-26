import { NextRequest, NextResponse } from "next/server";
import { canManageVillage, getAuthenticatedSession } from "@/lib/auth";
import { getEducationArticles } from "@/lib/data/queries";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import { createEducationSchema, wasteCategorySchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  try {
    const rawCat = request.nextUrl.searchParams.get("category") ?? "";
    const parsedCat = rawCat ? wasteCategorySchema.safeParse(rawCat) : null;
    const category = parsedCat?.success ? parsedCat.data : "";
    const query = request.nextUrl.searchParams.get("q") ?? undefined;
    const includeUnpublished =
      request.nextUrl.searchParams.get("all") === "true";

    let allowUnpublished = false;
    if (includeUnpublished && isSupabaseConfigured()) {
      const session = await getAuthenticatedSession();
      allowUnpublished = Boolean(
        session && ["pkk_desa", "admin_kabupaten"].includes(session.profile.role),
      );
    }

    const data = await getEducationArticles({
      category,
      query,
      includeUnpublished: allowUnpublished,
    });
    return NextResponse.json({ data });
  } catch (error) {
    console.error("[GET /api/education]", error);
    return NextResponse.json(
      { error: "Gagal memuat artikel edukasi." },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Mode Demo aktif: hubungkan Supabase untuk menyimpan artikel." },
      { status: 503 },
    );
  }

  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  if (!["pkk_desa", "admin_kabupaten"].includes(session.profile.role)) {
    return NextResponse.json(
      { error: "Hanya pengurus PKK Desa atau Admin Kabupaten yang dapat menerbitkan edukasi." },
      { status: 403 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = createEducationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data artikel tidak valid." },
      { status: 400 },
    );
  }

  const villageId =
    session.profile.role === "pkk_desa"
      ? session.profile.village_id
      : parsed.data.village_id ?? null;

  if (
    session.profile.role === "pkk_desa" &&
    !canManageVillage(session.profile, villageId)
  ) {
    return NextResponse.json(
      { error: "Akun PKK Desa belum dikaitkan dengan wilayah desa." },
      { status: 403 },
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Koneksi Supabase gagal." }, { status: 500 });
  }

  const uniqueSlug = `${slugify(parsed.data.title)}-${Date.now().toString(36).slice(-4)}`;

  const { data, error } = await supabase
    .from("education_articles")
    .insert({
      slug: uniqueSlug,
      title: parsed.data.title,
      summary: parsed.data.summary,
      waste_category: parsed.data.waste_category,
      difficulty_level: parsed.data.difficulty_level,
      sorting_steps: parsed.data.sorting_steps,
      processing_steps: parsed.data.processing_steps,
      output_product_idea: parsed.data.output_product_idea,
      estimated_value_per_kg: parsed.data.estimated_value_per_kg,
      content_markdown: parsed.data.content_markdown,
      cover_image_url: parsed.data.cover_image_url ?? null,
      author_id: session.userId,
      village_id: villageId,
      is_published: parsed.data.is_published,
    })
    .select("*, village:villages(id, name, kecamatan, slug)")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ data }, { status: 201 });
}
