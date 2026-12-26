import { NextResponse } from "next/server";
import { isDemoFallbackEnabled, isSupabaseConfigured } from "@/lib/supabase/env";

export async function GET() {
  return NextResponse.json({
    ok: true,
    app: "Lestari Pekalongan (WLP)",
    mode: isSupabaseConfigured() ? "supabase" : "demo",
    demoFallback: isDemoFallbackEnabled(),
    timestamp: new Date().toISOString(),
  });
}
