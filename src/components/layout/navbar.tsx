"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Leaf,
  Menu,
  Moon,
  ShoppingBag,
  Sun,
  X,
  LayoutDashboard,
  LogIn,
} from "lucide-react";
import { useState } from "react";
import { useCart } from "@/components/providers/cart-provider";
import { useTheme } from "@/components/providers/theme-provider";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/edukasi", label: "Edukasi" },
  { href: "/produk", label: "Produk" },
  { href: "/donasi", label: "Setor Sampah" },
  { href: "/lacak", label: "Lacak" },
  { href: "/bank-sampah", label: "Bank Sampah" },
  { href: "/demo", label: "Demo" },
];

export function Navbar({
  isDemoMode,
  isAuthenticated,
}: {
  isDemoMode: boolean;
  isAuthenticated: boolean;
}) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { totalItems, lastAdded } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border-line)] bg-[var(--bg-canvas)]/88 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-800 text-emerald-50 shadow-sm dark:bg-emerald-500/20 dark:text-emerald-300">
            <Leaf className="h-5 w-5" />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-bold tracking-tight text-[var(--text-ink)]">
              Lestari Pekalongan
            </span>
            <span className="block text-[11px] font-medium text-[var(--text-ink-muted)]">
              1 Desa 1 Bank Sampah
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
          {NAV_LINKS.map((link) => {
            const active =
              pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-[var(--accent-brand-soft)] text-[var(--accent-brand)]"
                    : "text-[var(--text-ink-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-ink)]",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {isDemoMode && (
            <Link
              href="/demo"
              className="hidden rounded-full border border-amber-300 bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-900 dark:border-amber-700/70 dark:bg-amber-950/60 dark:text-amber-300 sm:inline-flex"
            >
              Mode Demo
            </Link>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--text-ink)] transition hover:bg-[var(--bg-surface-muted)]"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-emerald-900" />
            )}
          </button>

          <Link
            href="/keranjang"
            aria-label={`Keranjang belanja (${totalItems} item)`}
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--text-ink)] transition hover:bg-[var(--bg-surface-muted)]"
          >
            <ShoppingBag className="h-4 w-4" />
            {totalItems > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-700 px-1 text-[10px] font-bold text-white dark:bg-emerald-400 dark:text-emerald-950">
                {totalItems}
              </span>
            )}
          </Link>

          <Link
            href={isAuthenticated || isDemoMode ? "/dashboard" : "/login"}
            className="hidden items-center gap-1.5 rounded-full bg-emerald-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-900 dark:bg-emerald-400 dark:text-emerald-950 dark:hover:bg-emerald-300 sm:inline-flex"
          >
            {isAuthenticated || isDemoMode ? (
              <>
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                Masuk
              </>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--text-ink)] lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Notifikasi toast kecil saat produk masuk keranjang */}
      {lastAdded && (
        <div className="pointer-events-none fixed bottom-5 right-5 z-50 rounded-2xl border border-emerald-700/30 bg-emerald-900 px-4 py-3 text-sm text-white shadow-xl dark:bg-emerald-400 dark:text-emerald-950">
          Ditambahkan ke keranjang: <strong>{lastAdded}</strong>
        </div>
      )}

      {/* Menu Mobile */}
      {mobileOpen && (
        <div className="border-t border-[var(--border-line)] bg-[var(--bg-surface)] px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active =
                pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-xl px-4 py-2.5 text-sm font-medium",
                    active
                      ? "bg-[var(--accent-brand-soft)] text-[var(--accent-brand)]"
                      : "text-[var(--text-ink)] hover:bg-[var(--bg-surface-muted)]",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href={isAuthenticated || isDemoMode ? "/dashboard" : "/login"}
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white dark:bg-emerald-400 dark:text-emerald-950"
            >
              <LayoutDashboard className="h-4 w-4" />
              {isAuthenticated || isDemoMode ? "Buka Dashboard" : "Masuk / Daftar"}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
