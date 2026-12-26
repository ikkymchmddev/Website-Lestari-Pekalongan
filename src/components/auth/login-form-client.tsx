"use client";

import Link from "next/link";
import { Loader2, LogIn, UserPlus } from "lucide-react";
import { useActionState, useState } from "react";
import { loginAction, signupAction, type AuthActionState } from "@/lib/actions/auth";

const initialState: AuthActionState = {};

export function LoginFormClient({
  isSupabaseReady,
  nextPath = "/dashboard",
  initialError = "",
}: {
  isSupabaseReady: boolean;
  nextPath?: string;
  initialError?: string;
}) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loginState, formLoginAction, loginPending] = useActionState(
    loginAction,
    initialState,
  );
  const [signupState, formSignupAction, signupPending] = useActionState(
    signupAction,
    initialState,
  );

  const activeState = mode === "login" ? loginState : signupState;
  const pending = mode === "login" ? loginPending : signupPending;

  return (
    <div className="rounded-3xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 shadow-sm sm:p-8">
      {!isSupabaseReady && (
        <div className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
          <strong>Supabase Auth belum dihubungkan.</strong> Isi{" "}
          <code className="font-mono">.env.local</code> untuk mengaktifkan login nyata,
          atau buka{" "}
          <Link href="/demo" className="font-semibold underline">
            Halaman Demo &amp; Seed
          </Link>{" "}
          untuk mencoba simulasi peran Warga, PKK Desa, dan Admin Kabupaten.
        </div>
      )}

      {initialError && (
        <div className="mb-5 rounded-xl bg-rose-100 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:bg-rose-950/60 dark:text-rose-200">
          {initialError}
        </div>
      )}

      <div className="grid grid-cols-2 rounded-2xl bg-[var(--bg-canvas)] p-1">
        <button
          type="button"
          onClick={() => setMode("login")}
          className={`rounded-xl py-2 text-sm font-semibold transition ${
            mode === "login"
              ? "bg-[var(--bg-surface)] text-[var(--text-ink)] shadow-sm"
              : "text-[var(--text-ink-muted)]"
          }`}
        >
          Masuk
        </button>
        <button
          type="button"
          onClick={() => setMode("signup")}
          className={`rounded-xl py-2 text-sm font-semibold transition ${
            mode === "signup"
              ? "bg-[var(--bg-surface)] text-[var(--text-ink)] shadow-sm"
              : "text-[var(--text-ink-muted)]"
          }`}
        >
          Daftar Warga
        </button>
      </div>

      <form
        action={mode === "login" ? formLoginAction : formSignupAction}
        className="mt-6 space-y-4"
      >
        <input type="hidden" name="next" value={nextPath} />

        {mode === "signup" && (
          <>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-ink)]">
                Nama Lengkap *
              </label>
              <input
                name="full_name"
                type="text"
                required
                placeholder="Nama sesuai KTP / panggilan"
                className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-brand)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-ink)]">
                Nomor WhatsApp
              </label>
              <input
                name="phone"
                type="tel"
                placeholder="0812xxxxxxxx"
                className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-brand)]"
              />
            </div>
          </>
        )}

        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--text-ink)]">
            Email *
          </label>
          <input
            name="email"
            type="email"
            required
            placeholder="nama@desa.id"
            className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-brand)]"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--text-ink)]">
            Kata Sandi *
          </label>
          <input
            name="password"
            type="password"
            required
            minLength={6}
            placeholder="Minimal 6 karakter"
            className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-brand)]"
          />
        </div>

        {activeState.error && (
          <p className="rounded-xl bg-rose-100 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:bg-rose-950/60 dark:text-rose-200">
            {activeState.error}
          </p>
        )}

        {activeState.success && (
          <p className="rounded-xl bg-[var(--accent-brand-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--accent-brand)]">
            {activeState.success}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:opacity-60 dark:bg-emerald-400 dark:text-emerald-950"
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : mode === "login" ? (
            <>
              <LogIn className="h-4 w-4" />
              Masuk ke Akun
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              Buat Akun Warga
            </>
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-[var(--text-ink-muted)]">
        Pendaftaran baru otomatis memiliki peran <strong>Warga</strong>. Pengangkatan
        peran <strong>PKK Desa</strong> diatur oleh Admin Kabupaten di Supabase.
      </p>
    </div>
  );
}
