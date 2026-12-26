import { NextResponse } from "next/server";
import { getPlatformStats } from "@/lib/data/queries";

export async function GET() {
  try {
    const stats = await getPlatformStats();
    return NextResponse.json(stats);
  } catch (error) {
    console.error("[GET /api/stats]", error);
    return NextResponse.json(
      { error: "Gagal memuat statistik platform." },
      { status: 500 },
    );
  }
}
