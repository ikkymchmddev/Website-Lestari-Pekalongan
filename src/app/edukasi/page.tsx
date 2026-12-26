import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { EducationCatalogClient } from "@/components/education/education-catalog-client";
import { getEducationArticles } from "@/lib/data/queries";

export const metadata: Metadata = {
  title: "Edukasi Pilah & Olah Sampah",
  description:
    "Panduan praktis memilah sampah rumah tangga, teknik pengolahan PKK, hingga inspirasi produk bernilai ekonomi.",
};

export default async function EdukasiPage() {
  const articles = await getEducationArticles();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-brand)]">
          <BookOpen className="h-3.5 w-3.5" />
          Edukasi Sampah WLP
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--text-ink)] sm:text-4xl">
          Pilah → Olah → Produk Bernilai Ekonomi
        </h1>
        <p className="mt-2 text-base text-[var(--text-ink-muted)]">
          Pilih jenis sampah rumah tangga untuk melihat langkah pemilahan higienis,
          proses pengolahan bersama kader PKK desa, dan estimasi nilai ekonomi per
          kilogram.
        </p>
      </div>

      <EducationCatalogClient articles={articles} />
    </div>
  );
}
