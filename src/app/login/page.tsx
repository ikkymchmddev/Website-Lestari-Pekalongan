import type { Metadata } from "next";
import Link from "next/link";
import { Leaf } from "lucide-react";
import { LoginFormClient } from "@/components/auth/login-form-client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Masuk & Daftar",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const sp = await searchParams;
  const configured = isSupabaseConfigured();

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14 sm:px-6">
      <div className="mb-6 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-800 text-emerald-50 dark:bg-emerald-400 dark:text-emerald-950">
          <Leaf className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[var(--text-ink)]">
          Masuk ke Lestari Pekalongan
        </h1>
        <p className="mt-1 text-sm text-[var(--text-ink-muted)]">
          Autentikasi berbasis peran (RBAC) menggunakan Supabase Auth.
        </p>
      </div>

      <LoginFormClient
        isSupabaseReady={configured}
        nextPath={sp.next ?? "/dashboard"}
        initialError={sp.error ?? ""}
      />

      <p className="mt-6 text-center text-xs text-[var(--text-ink-muted)]">
        Ingin meninjau tampilan seluruh peran tanpa login?{" "}
        <Link href="/demo" className="font-semibold text-[var(--accent-brand)] hover:underline">
          Buka Halaman Demo
        </Link>
      </p>
    </div>
  );
}
