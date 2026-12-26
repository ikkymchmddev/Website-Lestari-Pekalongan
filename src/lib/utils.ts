import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatKg(weight: number): string {
  return `${new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 1,
  }).format(weight)} kg`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value);
}

export function formatDateId(dateInput: string | null | undefined): string {
  if (!dateInput) return "-";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return dateInput;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function normalizeWhatsappNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith("8")) {
    return `62${digits}`;
  }
  return digits;
}

export function maskDonorName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "Warga";
  return trimmed
    .split(/\s+/)
    .map((part) => {
      if (part.length <= 2) return `${part[0]}*`;
      return `${part.slice(0, 2)}${"*".repeat(Math.min(part.length - 2, 4))}`;
    })
    .join(" ");
}

export function generateTrackingCode(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  const stamp = Date.now().toString(36).slice(-3).toUpperCase();
  return `WLP-${year}-${rand}${stamp}`;
}

export function generateOrderCode(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(100 + Math.random() * 900);
  return `ORD-WLP-${yy}${mm}${dd}-${rand}`;
}

export function buildWhatsappOrderUrl(params: {
  whatsappNumber: string;
  wasteBankName: string;
  villageName: string;
  orderCode: string;
  buyerName: string;
  buyerPhone: string;
  buyerAddress: string;
  notes?: string | null;
  items: Array<{
    name: string;
    quantity: number;
    unit: string;
    unitPriceIdr: number;
    batchCode?: string | null;
  }>;
  totalAmountIdr: number;
}): string {
  const cleanNumber = normalizeWhatsappNumber(params.whatsappNumber);
  const lines = [
    `Halo Pengurus ${params.wasteBankName} (${params.villageName}),`,
    `Saya ingin memesan produk daur ulang melalui *Lestari Pekalongan (WLP)*.`,
    ``,
    `*Kode Pesanan:* ${params.orderCode}`,
    `*Nama:* ${params.buyerName}`,
    `*No. WA:* ${params.buyerPhone}`,
    `*Alamat:* ${params.buyerAddress}`,
    ``,
    `*Daftar Produk:*`,
    ...params.items.map((item, idx) => {
      const subtotal = item.quantity * item.unitPriceIdr;
      const batch = item.batchCode;
      return `${idx + 1}. ${item.name}${batch ? ` [Batch: ${batch}]` : ""} — ${item.quantity} ${item.unit} x ${formatRupiah(item.unitPriceIdr)} = ${formatRupiah(subtotal)}`;
    }),
    ``,
    `*Total Estimasi:* ${formatRupiah(params.totalAmountIdr)}`,
    ...(params.notes ? [`*Catatan:* ${params.notes}`] : []),
    ``,
    `Mohon konfirmasi ketersediaan stok & opsi pengambilan/pengiriman. Terima kasih!`,
  ];

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
}
