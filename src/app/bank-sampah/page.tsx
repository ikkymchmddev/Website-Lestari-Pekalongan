import type { Metadata } from "next";
import { Building2 } from "lucide-react";
import { WasteBankDirectoryClient } from "@/components/villages/waste-bank-directory-client";
import { getWasteBanks } from "@/lib/data/queries";

export const metadata: Metadata = {
  title: "Direktori 1 Desa 1 Bank Sampah",
  description:
    "Daftar unit Bank Sampah desa dan kelurahan aktif di Kabupaten Pekalongan beserta kontak pengurus PKK.",
};

export default async function BankSampahPage() {
  const wasteBanks = await getWasteBanks();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-brand)]">
          <Building2 className="h-3.5 w-3.5" />
          1 Desa 1 Bank Sampah
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--text-ink)] sm:text-4xl">
          Direktori Bank Sampah Pekalongan
        </h1>
        <p className="mt-2 text-base text-[var(--text-ink-muted)]">
          Temukan unit Bank Sampah terdekat di kecamatan Anda, cek jam layanan,
          total sampah terkelola, serta hubungi pengurus PKK langsung melalui WhatsApp.
        </p>
      </div>

      <WasteBankDirectoryClient wasteBanks={wasteBanks} />
    </div>
  );
}
