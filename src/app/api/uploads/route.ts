import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth";
import { STORAGE_BUCKETS } from "@/lib/constants";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

const ALLOWED_BUCKETS = new Set<string>(Object.values(STORAGE_BUCKETS));
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MB (aman di bawah batas body 4.5 MB Vercel)

function safeExtension(mime: string): string {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return "jpg";
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Upload file ke Supabase Storage memerlukan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY.",
      },
      { status: 503 },
    );
  }

  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json(
      { error: "Silakan login terlebih dahulu untuk mengunggah foto." },
      { status: 401 },
    );
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Payload form-data tidak valid." }, { status: 400 });
  }

  const file = formData.get("file");
  const bucket = String(formData.get("bucket") ?? "");
  const villageIdParam = String(formData.get("village_id") ?? "").trim();

  if (!ALLOWED_BUCKETS.has(bucket)) {
    return NextResponse.json({ error: "Bucket penyimpanan tidak diizinkan." }, { status: 400 });
  }

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File gambar wajib dipilih." }, { status: 400 });
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Format file harus JPG, PNG, atau WebP." },
      { status: 400 },
    );
  }

  if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: "Ukuran file maksimal 4 MB." },
      { status: 400 },
    );
  }

  // Otorisasi upload per bucket
  if (
    bucket !== STORAGE_BUCKETS.donations &&
    !["pkk_desa", "admin_kabupaten"].includes(session.profile.role)
  ) {
    return NextResponse.json(
      { error: "Hanya pengurus PKK Desa atau Admin Kabupaten yang dapat mengunggah media ini." },
      { status: 403 },
    );
  }

  const ext = safeExtension(file.type);
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  let objectPath: string;
  if (bucket === STORAGE_BUCKETS.donations) {
    const villageFolder = villageIdParam || session.profile.village_id || "umum";
    objectPath = `${session.userId}/${villageFolder}/${filename}`;
  } else {
    const villageFolder =
      session.profile.role === "pkk_desa"
        ? session.profile.village_id ?? "umum"
        : villageIdParam || "kabupaten";
    objectPath = `${villageFolder}/${filename}`;
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Koneksi Supabase gagal." }, { status: 500 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(objectPath, arrayBuffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: `Gagal mengunggah ke Storage: ${uploadError.message}` },
      { status: 400 },
    );
  }

  if (bucket === STORAGE_BUCKETS.donations) {
    const { data: signedData } = await supabase.storage
      .from(bucket)
      .createSignedUrl(objectPath, 60 * 60 * 24);
    return NextResponse.json(
      {
        bucket,
        path: objectPath,
        url: signedData?.signedUrl ?? objectPath,
      },
      { status: 201 },
    );
  }

  const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(objectPath);
  return NextResponse.json(
    {
      bucket,
      path: objectPath,
      url: publicData.publicUrl,
    },
    { status: 201 },
  );
}
