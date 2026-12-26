import Link from "next/link";
import { Leaf } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-24 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-brand-soft)] text-[var(--accent-brand)]">
        <Leaf className="h-6 w-6" />
      </span>
      <h1 className="mt-5 text-3xl font-extrabold text-[var(--text-ink)]">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-2 text-sm text-[var(--text-ink-muted)]">
        Halaman yang Anda cari mungkin telah dipindahkan atau alamat URL tidak sesuai.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-full bg-emerald-800 px-6 py-2.5 text-sm font-semibold text-white dark:bg-emerald-400 dark:text-emerald-950"
      >
        Kembali ke Beranda
      </Link>
    </div>
  );
}
