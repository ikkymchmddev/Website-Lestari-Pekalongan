import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { AppRole, Profile } from "@/types/database";

export interface AuthenticatedSession {
  userId: string;
  email: string | null;
  profile: Profile;
}

/**
 * Mengambil user terverifikasi dari Supabase Auth + profil RBAC dari tabel public.profiles.
 * Tidak pernah mempercayai user_metadata untuk keputusan otorisasi.
 */
export async function getAuthenticatedSession(): Promise<AuthenticatedSession | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select(
      "id, full_name, email, phone, address, role, village_id, avatar_url, created_at, updated_at, village:villages(id, name, kecamatan, slug)",
    )
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    // Fallback profil minimal bila trigger belum selesai
    return {
      userId: user.id,
      email: user.email ?? null,
      profile: {
        id: user.id,
        full_name: user.email?.split("@")[0] ?? "Warga",
        email: user.email ?? null,
        phone: null,
        address: null,
        role: "warga",
        village_id: null,
        avatar_url: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        village: null,
      },
    };
  }

  const normalizedVillage = Array.isArray(profile.village)
    ? profile.village[0] ?? null
    : profile.village ?? null;

  return {
    userId: user.id,
    email: user.email ?? null,
    profile: {
      ...(profile as Omit<Profile, "village">),
      village: normalizedVillage,
    },
  };
}

export function hasRequiredRole(role: AppRole, allowed: AppRole[]): boolean {
  return allowed.includes(role);
}

export function canManageVillage(
  profile: Pick<Profile, "role" | "village_id">,
  targetVillageId: string | null | undefined,
): boolean {
  if (profile.role === "admin_kabupaten") return true;
  if (profile.role === "pkk_desa") {
    return Boolean(targetVillageId && profile.village_id === targetVillageId);
  }
  return false;
}
