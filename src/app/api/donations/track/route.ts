import { NextRequest, NextResponse } from "next/server";
import { trackDonationByCode } from "@/lib/data/queries";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code")?.trim() ?? "";

  if (!code || code.length < 4) {
    return NextResponse.json(
      { error: "Masukkan kode pelacakan yang valid (contoh: WLP-2026-1001)." },
      { status: 400 },
    );
  }

  try {
    const result = await trackDonationByCode(code);
    if (!result) {
      return NextResponse.json(
        { error: `Kode setoran "${code.toUpperCase()}" tidak ditemukan.` },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: result });
  } catch (error) {
    console.error("[GET /api/donations/track]", error);
    return NextResponse.json(
      { error: "Gagal melacak status setoran." },
      { status: 500 },
    );
  }
}
