"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getSiteUrl, isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

const authSchema = z.object({
  email: z.string().trim().email("Format email tidak valid."),
  password: z.string().min(6, "Kata sandi minimal 6 karakter."),
  full_name: z.string().trim().max(120).optional(),
  phone: z.string().trim().max(20).optional(),
  next: z.string().optional(),
});

export interface AuthActionState {
  error?: string;
  success?: string;
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Supabase belum dihubungkan. Gunakan halaman /demo untuk mencoba simulasi peran lokal.",
    };
  }

  const parsed = authSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ?? "/dashboard",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data login tidak valid." };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { error: "Koneksi Supabase gagal dibuat." };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { error: error.message || "Email atau kata sandi salah." };
  }

  const rawNext = parsed.data.next ?? "/dashboard";
  const safeNext = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/dashboard";
  revalidatePath("/", "layout");
  redirect(safeNext);
}

export async function signupAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Supabase belum dihubungkan. Atur .env.local terlebih dahulu untuk registrasi akun.",
    };
  }

  const parsed = authSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    full_name: formData.get("full_name") ?? undefined,
    phone: formData.get("phone") ?? undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data pendaftaran tidak valid." };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { error: "Koneksi Supabase gagal dibuat." };
  }

  // Trigger DB handle_new_user selalu menetapkan role = 'warga' secara aman.
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${getSiteUrl()}/auth/confirm?next=/dashboard`,
      data: {
        full_name: parsed.data.full_name || parsed.data.email.split("@")[0],
        phone: parsed.data.phone || "",
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  return {
    success:
      "Pendaftaran berhasil! Silakan periksa kotak masuk email Anda untuk tautan verifikasi (atau langsung login jika konfirmasi email dimatikan di Supabase).",
  };
}
