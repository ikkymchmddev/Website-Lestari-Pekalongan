import type {
  AppRole,
  ArticleDifficulty,
  BatchStatus,
  DonationStatus,
  OrderStatus,
  PickupMethod,
  WasteCategory,
} from "@/types/database";

export const WASTE_CATEGORIES: Record<
  WasteCategory,
  { label: string; shortLabel: string; badgeClass: string; description: string }
> = {
  plastik: {
    label: "Plastik & Sachet",
    shortLabel: "Plastik",
    badgeClass:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/70",
    description: "Botol PET, sachet multilayer, tutup botol, dan kresek bersih.",
  },
  kertas: {
    label: "Kertas & Kardus",
    shortLabel: "Kertas",
    badgeClass:
      "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border-amber-200 dark:border-amber-800/70",
    description: "Arsip HVS, kardus gelombang, koran, dan buku bekas kering.",
  },
  organik: {
    label: "Organik Rumah Tangga",
    shortLabel: "Organik",
    badgeClass:
      "bg-lime-100 text-lime-800 dark:bg-lime-950/70 dark:text-lime-300 border-lime-200 dark:border-lime-800/70",
    description: "Sisa sayur, kulit buah, ampas kopi, dan daun kering pekarangan.",
  },
  logam: {
    label: "Logam & Kaleng",
    shortLabel: "Logam",
    badgeClass:
      "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700",
    description: "Kaleng minuman aluminium, kaleng susu, dan potongan besi ringan.",
  },
  kaca: {
    label: "Botol & Kaca",
    shortLabel: "Kaca",
    badgeClass:
      "bg-cyan-100 text-cyan-800 dark:bg-cyan-950/70 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800/70",
    description: "Botol sirup, kecap, selai, dan wadah kaca utuh bebas retak.",
  },
  tekstil: {
    label: "Tekstil & Perca Batik",
    shortLabel: "Tekstil",
    badgeClass:
      "bg-orange-100 text-orange-800 dark:bg-orange-950/70 dark:text-orange-300 border-orange-200 dark:border-orange-800/70",
    description: "Perca katun batik, kain konveksi, dan pakaian layak daur ulang.",
  },
  minyak_jelantah: {
    label: "Minyak Jelantah",
    shortLabel: "Jelantah",
    badgeClass:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-950/70 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800/70",
    description: "Minyak goreng bekas tersaring dalam botol tertutup rapat.",
  },
  elektronik: {
    label: "E-Waste (Elektronik)",
    shortLabel: "Elektronik",
    badgeClass:
      "bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border-rose-200 dark:border-rose-800/70",
    description: "Kabel rusak, lampu LED mati, baterai bekas, dan gadget kecil.",
  },
};

export const WASTE_CATEGORY_LIST = Object.entries(WASTE_CATEGORIES).map(
  ([value, meta]) => ({ value: value as WasteCategory, ...meta }),
);

export const DONATION_STATUS_PIPELINE: DonationStatus[] = [
  "diajukan",
  "dijemput",
  "ditimbang",
  "stok_olahan",
];

export const DONATION_STATUS_META: Record<
  DonationStatus,
  { label: string; shortLabel: string; description: string; badgeClass: string }
> = {
  diajukan: {
    label: "Diajukan",
    shortLabel: "Diajukan",
    description: "Laporan setoran diterima sistem, menunggu konfirmasi jadwal PKK.",
    badgeClass:
      "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border-amber-200 dark:border-amber-800",
  },
  dijemput: {
    label: "Dijemput / Diterima",
    shortLabel: "Dijemput",
    description: "Sampah sedang dijemput petugas PKK atau telah diterima di pos Bank Sampah.",
    badgeClass:
      "bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300 border-sky-200 dark:border-sky-800",
  },
  ditimbang: {
    label: "Ditimbang & Diverifikasi",
    shortLabel: "Ditimbang",
    description: "Berat aktual dan kelayakan pilah telah diverifikasi pengurus Bank Sampah.",
    badgeClass:
      "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800",
  },
  stok_olahan: {
    label: "Masuk Stok Olahan PKK",
    shortLabel: "Stok Olahan",
    description: "Bahan baku siap diproduksi menjadi kriya/kompos bernilai ekonomi oleh PKK.",
    badgeClass:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
  },
  ditolak: {
    label: "Ditolak / Tidak Sesuai",
    shortLabel: "Ditolak",
    description: "Setoran belum memenuhi standar kebersihan atau jenis sampah yang diterima.",
    badgeClass:
      "bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border-rose-200 dark:border-rose-800",
  },
};

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  menunggu_konfirmasi: {
    label: "Menunggu Konfirmasi WA",
    badgeClass:
      "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border-amber-200 dark:border-amber-800",
  },
  dikonfirmasi: {
    label: "Dikonfirmasi PKK",
    badgeClass:
      "bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300 border-sky-200 dark:border-sky-800",
  },
  diproses: {
    label: "Sedang Dikemas",
    badgeClass:
      "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800",
  },
  selesai: {
    label: "Selesai",
    badgeClass:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
  },
  dibatalkan: {
    label: "Dibatalkan",
    badgeClass:
      "bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border-rose-200 dark:border-rose-800",
  },
};

export const BATCH_STATUS_META: Record<
  BatchStatus,
  { label: string; badgeClass: string }
> = {
  perencanaan: {
    label: "Perencanaan",
    badgeClass:
      "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700",
  },
  produksi: {
    label: "Dalam Produksi",
    badgeClass:
      "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border-amber-200 dark:border-amber-800",
  },
  selesai: {
    label: "Selesai / Siap Jual",
    badgeClass:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
  },
};

export const ROLE_META: Record<
  AppRole,
  { label: string; description: string; badgeClass: string }
> = {
  warga: {
    label: "Warga",
    description: "Setor sampah, lacak status, belanja produk desa, dan baca edukasi.",
    badgeClass:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300",
  },
  pkk_desa: {
    label: "PKK Desa",
    description: "Kelola setoran, batch produksi, produk, pesanan, dan edukasi desa sendiri.",
    badgeClass:
      "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300",
  },
  admin_kabupaten: {
    label: "Admin Kabupaten",
    description: "Rekap lintas seluruh desa, direktori Bank Sampah, artikel, dan peran akun.",
    badgeClass:
      "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300",
  },
};

export const PICKUP_METHOD_LABELS: Record<PickupMethod, string> = {
  jemput_pkk: "Dijemput Petugas PKK",
  antar_sendiri: "Antar ke Bank Sampah",
};

export const DIFFICULTY_LABELS: Record<ArticleDifficulty, string> = {
  mudah: "Pemula",
  menengah: "Menengah",
  lanjut: "Lanjutan",
};

export const STORAGE_BUCKETS = {
  education: "education-media",
  products: "product-media",
  donations: "donation-proofs",
} as const;
