import type { Metadata } from "next";
import { Truck } from "lucide-react";
import { DonationFormClient } from "@/components/donations/donation-form-client";
import { getAuthenticatedSession } from "@/lib/auth";
import { getVillages, getWasteBanks } from "@/lib/data/queries";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Donasi & Setor Sampah",
  description:
    "Ajukan penjemputan atau pengantaran sampah terpilah ke Bank Sampah desa di Kabupaten Pekalongan.",
};

export default async function DonasiPage({
  searchParams,
}: {
  searchParams: Promise<{ desa?: string }>;
}) {
  const sp = await searchParams;
  const configured = isSupabaseConfigured();
  const [villages, wasteBanks, session] = await Promise.all([
    getVillages(),
    getWasteBanks(),
    configured ? getAuthenticatedSession() : Promise.resolve(null),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-brand)]">
          <Truck className="h-3.5 w-3.5" />
          Donasi &amp; Setoran Sampah
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--text-ink)] sm:text-4xl">
          Ajukan Setor atau Jemput Sampah
        </h1>
        <p className="mt-2 text-base text-[var(--text-ink-muted)]">
          Pilih Bank Sampah desa tujuan, jenis sampah terpilah, dan jadwal penyerahan.
          Setiap pengajuan mendapatkan kode pelacakan unik untuk memantau proses
          penimbangan hingga masuk stok olahan PKK.
        </p>
      </div>

      <DonationFormClient
        villages={villages}
        wasteBanks={wasteBanks}
        defaultVillageSlug={sp.desa}
        isSupabaseReady={configured}
        defaultName={session?.profile.full_name ?? ""}
        defaultPhone={session?.profile.phone ?? ""}
        defaultAddress={session?.profile.address ?? ""}
      />
    </div>
  );
}
