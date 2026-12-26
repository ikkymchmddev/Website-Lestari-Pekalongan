"use client";

import Link from "next/link";
import { CheckCircle2, Loader2, SearchCheck, Send } from "lucide-react";
import { useState } from "react";
import { ImageUpload } from "@/components/ui/image-upload";
import { WASTE_CATEGORY_LIST } from "@/lib/constants";
import type { PickupMethod, Village, WasteBank, WasteCategory } from "@/types/database";

const LOCAL_DONATIONS_KEY = "wlp-demo-donations-v1";

interface SubmittedReceipt {
  tracking_code: string;
  village_name: string;
  waste_bank_name: string;
  waste_category: WasteCategory;
  estimated_weight_kg: number;
  mode: "demo" | "supabase";
}

export function DonationFormClient({
  villages,
  wasteBanks,
  defaultVillageSlug,
  isSupabaseReady,
  defaultName = "",
  defaultPhone = "",
  defaultAddress = "",
}: {
  villages: Village[];
  wasteBanks: WasteBank[];
  defaultVillageSlug?: string;
  isSupabaseReady: boolean;
  defaultName?: string;
  defaultPhone?: string;
  defaultAddress?: string;
}) {
  const initialVillageId =
    villages.find((v) => v.slug === defaultVillageSlug)?.id ?? villages[0]?.id ?? "";

  const [donorName, setDonorName] = useState(defaultName);
  const [donorPhone, setDonorPhone] = useState(defaultPhone);
  const [donorAddress, setDonorAddress] = useState(defaultAddress);
  const [villageId, setVillageId] = useState(initialVillageId);
  const [category, setCategory] = useState<WasteCategory>("plastik");
  const [estimatedWeight, setEstimatedWeight] = useState("3.5");
  const [pickupMethod, setPickupMethod] = useState<PickupMethod>("jemput_pkk");
  const [preferredDate, setPreferredDate] = useState("");
  const [notes, setNotes] = useState("");
  const [proofUrl, setProofUrl] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SubmittedReceipt | null>(null);

  const selectedBank = wasteBanks.find((wb) => wb.village_id === villageId);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          donor_name: donorName,
          donor_phone: donorPhone,
          donor_address: donorAddress,
          village_id: villageId,
          waste_category: category,
          estimated_weight_kg: Number(estimatedWeight),
          pickup_method: pickupMethod,
          preferred_date: preferredDate || null,
          notes: notes || null,
          proof_image_url: proofUrl || null,
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload.error || "Gagal mengirim pengajuan setoran.");
      }

      const data = payload.data;
      if (payload.mode === "demo") {
        try {
          const prev = JSON.parse(
            window.localStorage.getItem(LOCAL_DONATIONS_KEY) || "[]",
          );
          const next = Array.isArray(prev) ? [data, ...prev].slice(0, 20) : [data];
          window.localStorage.setItem(LOCAL_DONATIONS_KEY, JSON.stringify(next));
        } catch {
          // Abaikan storage error
        }
      }

      setReceipt({
        tracking_code: data.tracking_code,
        village_name: data.village?.name ?? "-",
        waste_bank_name: data.waste_bank?.name ?? "-",
        waste_category: data.waste_category,
        estimated_weight_kg: Number(data.estimated_weight_kg),
        mode: payload.mode === "supabase" ? "supabase" : "demo",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <div className="rounded-3xl border border-emerald-500/40 bg-[var(--accent-brand-soft)] p-6 sm:p-10">
        <div className="flex items-center gap-2 text-sm font-bold text-[var(--accent-brand)]">
          <CheckCircle2 className="h-5 w-5" />
          Pengajuan Setoran Berhasil (
          {receipt.mode === "demo" ? "Tersimpan di Mode Demo Lokal" : "Tersimpan di Supabase"}
          )
        </div>

        <p className="mt-4 text-xs uppercase tracking-wider text-[var(--text-ink-muted)]">
          Kode Pelacakan Anda
        </p>
        <p className="mt-1 font-mono text-3xl font-extrabold text-[var(--text-ink)]">
          {receipt.tracking_code}
        </p>

        <p className="mt-3 text-sm text-[var(--text-ink-muted)]">
          Tujuan: <strong className="text-[var(--text-ink)]">{receipt.waste_bank_name}</strong>{" "}
          ({receipt.village_name}) · Estimasi{" "}
          <strong className="text-[var(--text-ink)]">
            {receipt.estimated_weight_kg} kg
          </strong>
          . Simpan kode ini untuk memantau status dari <em>Diajukan</em> hingga{" "}
          <em>Masuk Stok Olahan PKK</em>.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/lacak?code=${encodeURIComponent(receipt.tracking_code)}`}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-800 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-400 dark:text-emerald-950"
          >
            <SearchCheck className="h-4 w-4" />
            Lacak Status Sekarang
          </Link>
          <button
            type="button"
            onClick={() => {
              setReceipt(null);
              setNotes("");
              setProofUrl("");
            }}
            className="rounded-full border border-[var(--border-line)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--text-ink)]"
          >
            Ajukan Setoran Lain
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-3xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 sm:p-8"
    >
      {!isSupabaseReady && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
          <strong>Mode Demo Aktif:</strong> Pengajuan tetap berjalan dan kode pelacakan
          tersimpan lokal di browser agar bisa langsung dicoba di halaman{" "}
          <Link href="/lacak" className="underline font-semibold">
            Lacak
          </Link>
          .
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--text-ink)]">
            Nama Lengkap Penyetor *
          </label>
          <input
            type="text"
            required
            value={donorName}
            onChange={(e) => setDonorName(e.target.value)}
            placeholder="Contoh: Budi Santoso"
            className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-brand)]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--text-ink)]">
            Nomor WhatsApp *
          </label>
          <input
            type="tel"
            required
            value={donorPhone}
            onChange={(e) => setDonorPhone(e.target.value)}
            placeholder="0812xxxxxxxx"
            className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-brand)]"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-[var(--text-ink)]">
          Pilih Desa / Bank Sampah Tujuan *
        </label>
        <select
          required
          value={villageId}
          onChange={(e) => setVillageId(e.target.value)}
          className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-brand)]"
        >
          {villages.map((v) => {
            const bank = wasteBanks.find((wb) => wb.village_id === v.id);
            return (
              <option key={v.id} value={v.id}>
                {v.name} (Kec. {v.kecamatan}) — {bank?.name ?? "Bank Sampah"}
              </option>
            );
          })}
        </select>
        {selectedBank && (
          <p className="mt-1.5 text-xs text-[var(--text-ink-muted)]">
            PIC: <strong>{selectedBank.pic_name}</strong> · Jam layanan:{" "}
            {selectedBank.operational_hours}
          </p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-[var(--text-ink)]">
          Alamat Penjemputan / Domisili *
        </label>
        <textarea
          required
          rows={2}
          value={donorAddress}
          onChange={(e) => setDonorAddress(e.target.value)}
          placeholder="Nama jalan/dukuh, RT/RW, Desa, Kecamatan"
          className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-brand)]"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--text-ink)]">
            Jenis Sampah *
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as WasteCategory)}
            className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-brand)]"
          >
            {WASTE_CATEGORY_LIST.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--text-ink)]">
            Perkiraan Berat (kg) *
          </label>
          <input
            type="number"
            step="0.1"
            min="0.1"
            max="5000"
            required
            value={estimatedWeight}
            onChange={(e) => setEstimatedWeight(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-brand)]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--text-ink)]">
            Tanggal Rencana
          </label>
          <input
            type="date"
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-brand)]"
          />
        </div>
      </div>

      <div>
        <span className="mb-1.5 block text-xs font-semibold text-[var(--text-ink)]">
          Metode Penyerahan *
        </span>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            {
              id: "jemput_pkk" as const,
              title: "Dijemput Petugas PKK",
              desc: "Kader desa menjemput sesuai jadwal yang dikonfirmasi.",
            },
            {
              id: "antar_sendiri" as const,
              title: "Antar ke Bank Sampah",
              desc: "Bawa langsung ke pos penimbangan desa pada jam buka.",
            },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPickupMethod(opt.id)}
              className={`rounded-2xl border p-4 text-left transition ${
                pickupMethod === opt.id
                  ? "border-emerald-700 bg-[var(--accent-brand-soft)] dark:border-emerald-400"
                  : "border-[var(--border-line)] bg-[var(--bg-canvas)] hover:border-[var(--accent-brand)]"
              }`}
            >
              <p className="text-sm font-bold text-[var(--text-ink)]">{opt.title}</p>
              <p className="mt-0.5 text-xs text-[var(--text-ink-muted)]">{opt.desc}</p>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-[var(--text-ink)]">
          Catatan Tambahan
        </label>
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Mis. sudah dicuci bersih, dikemas dalam 2 karung / 3 botol..."
          className="w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-brand)]"
        />
      </div>

      {/* Upload bukti ke Supabase Storage (bucket donation-proofs) */}
      <ImageUpload
        bucket="donation-proofs"
        villageId={villageId}
        value={proofUrl}
        onChange={setProofUrl}
        label="Bukti Foto Sampah Terpilah (opsional · disimpan privat di Supabase Storage)"
      />

      {error && (
        <p className="rounded-xl bg-rose-100 px-4 py-2.5 text-sm text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:opacity-60 dark:bg-emerald-400 dark:text-emerald-950"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Mengirim Pengajuan...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Ajukan Setoran &amp; Dapatkan Kode Lacak
          </>
        )}
      </button>
    </form>
  );
}
