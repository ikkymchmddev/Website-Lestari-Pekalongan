import type { Metadata } from "next";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { CartProvider } from "@/components/providers/cart-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { getAuthenticatedSession } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Lestari Pekalongan (WLP) — 1 Desa 1 Bank Sampah",
    template: "%s | Lestari Pekalongan",
  },
  description:
    "Platform edukasi pilah sampah, pelacakan donasi, direktori Bank Sampah desa, dan e-commerce produk daur ulang Kabupaten Pekalongan berbasis Next.js & Supabase.",
};

const themeInitScript = `
(function(){
  try {
    var saved = localStorage.getItem('wlp-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const configured = isSupabaseConfigured();
  const session = configured ? await getAuthenticatedSession() : null;

  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <ThemeProvider>
          <CartProvider>
            <Navbar
              isDemoMode={!configured}
              isAuthenticated={Boolean(session)}
            />
            <main className="flex-1">{children}</main>
            <Footer />
          </CartProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
