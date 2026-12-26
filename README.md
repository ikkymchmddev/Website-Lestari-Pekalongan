# Lestari Pekalongan (WLP) — Next.js App Router + Supabase + Vercel

Adaptasi arsitektur **Website Lestari Pekalongan (WLP)** dari PHP/CodeIgniter 4 + MySQL menjadi stack cloud-native modern yang siap di-deploy ke **Vercel**:

- **Framework:** Next.js 16 (App Router) + TypeScript + Tailwind CSS v4
- **Database:** Supabase PostgreSQL (9 tabel inti + view agregasi + Row Level Security)
- **Auth & RBAC:** Supabase Auth (`@supabase/ssr` + Next.js `proxy.ts`) dengan 3 peran: `warga`, `pkk_desa`, dan `admin_kabupaten`
- **Storage:** Supabase Storage (`education-media`, `product-media`, `donation-proofs`) — tanpa menyimpan file di filesystem lokal Vercel
- **Deployment:** Vercel (region `sin1` Singapura untuk latensi rendah ke Pekalongan)

---

## Fitur Utama

1. **Edukasi Sampah (`/edukasi`, `/edukasi/[slug]`)**
   - Alur **Pilah → Olah → Produk Bernilai Ekonomi** lengkap dengan estimasi nilai olahan per kilogram.
   - Filter berdasarkan 8 jenis sampah (`plastik`, `kertas`, `organik`, `logam`, `kaca`, `tekstil`, `minyak_jelantah`, `elektronik`) & tingkat kesulitan.
2. **E-Commerce Daur Ulang (`/produk`, `/produk/[slug]`, `/keranjang`)**
   - Katalog per desa dengan badge asal **Bank Sampah** dan **Kode Batch Produksi**.
   - Keranjang dikelompokkan otomatis per desa/Bank Sampah (setiap pengurus PKK memiliki nomor WhatsApp sendiri).
   - Validasi harga dan stok dilakukan ulang di server (`POST /api/orders`), menghasilkan ringkasan pesanan siap kirim ke WhatsApp pengurus PKK.
3. **Donasi & Setoran Sampah (`/donasi`, `/lacak`)**
   - Pengajuan setor/jemput sampah + upload bukti foto ke Supabase Storage (`donation-proofs`, bucket privat).
   - Kode pelacakan unik (`WLP-YYYY-XXXX`) dengan stepper status transparan:
     **Diajukan → Dijemput/Diterima → Ditimbang & Diverifikasi → Masuk Stok Olahan PKK**.
   - Endpoint pelacakan publik (`GET /api/donations/track?code=...`) menyamarkan nama penyetor dan tidak membocorkan nomor telepon/alamat.
4. **Direktori 1 Desa 1 Bank Sampah (`/bank-sampah`)**
   - Filter per kecamatan, jam layanan, kontak WhatsApp pengurus PKK, dan total sampah terkelola.
5. **Dashboard RBAC (`/dashboard`) & Halaman Demo (`/demo`)**
   - **Warga:** riwayat setoran dan pesanan.
   - **PKK Desa:** dibatasi khusus wilayah desanya via RLS (verifikasi setoran & berat aktual, batch produksi, produk + upload foto, pesanan masuk, artikel edukasi).
   - **Admin Kabupaten:** rekap lintas seluruh desa Kabupaten Pekalongan, perbandingan tonase, dan manajemen peran pengguna (`profiles`).
   - **Mode Demo Otomatis:** jika variabel `.env.local` Supabase belum diisi, aplikasi otomatis berjalan menggunakan data seed 6 desa/kelurahan Kabupaten Pekalongan sehingga antarmuka dapat langsung diuji.
6. **UI/UX**
   - Toggle **Dark / Light mode** tersimpan di `localStorage` tanpa kedipan tema.
   - Responsif mobile-first dengan palet *botanical emerald* & aksen *soga batik*.

---

## Struktur Proyek

```text
├── public/images/                           # Aset visual hero & ilustrasi produk lokal
├── supabase/
│   ├── migrations/
│   │   ├── 20261227000001_init_wlp_schema.sql   # 9 tabel, enum, index, trigger, RLS, view, Storage buckets
│   │   └── 20261227000002_seed_wlp_data.sql     # Seed 6 desa, 8 edukasi, 8 batch, 10 produk, 6 donasi, 3 order
│   └── seed.sql
├── src/
│   ├── proxy.ts                             # Next.js 16 request proxy (refresh sesi Supabase & proteksi /dashboard)
│   ├── app/
│   │   ├── api/                             # Route Handlers (/health, /stats, /villages, /education, /products, /batches, /donations, /orders, /profiles, /uploads)
│   │   ├── auth/                            # Callback konfirmasi email (/auth/confirm) & logout (/auth/signout)
│   │   ├── edukasi/, produk/, keranjang/    # Halaman publik inti WLP
│   │   ├── donasi/, lacak/, bank-sampah/    # Alur setoran, tracking, direktori
│   │   ├── demo/, login/, dashboard/        # Demo seed center, Supabase Auth, RBAC dashboard
│   ├── components/                          # Layout, Providers (Theme & Cart), UI, Forms, Dashboard
│   ├── lib/                                 # Supabase client/server/admin/proxy, auth, queries, validators (Zod), actions
│   └── types/database.ts                    # Tipe TypeScript seluruh entitas
├── .env.example
├── vercel.json
└── next.config.ts
```

---

## 1. Setup Proyek Supabase (PostgreSQL + Auth + Storage)

1. Buat proyek baru di [Supabase Dashboard](https://supabase.com/dashboard) (disarankan region **Southeast Asia / Singapore `ap-southeast-1`**).
2. Buka **SQL Editor** → **New query**, lalu jalankan isi file secara berurutan:
   - [`supabase/migrations/20261227000001_init_wlp_schema.sql`](./supabase/migrations/20261227000001_init_wlp_schema.sql)
   - [`supabase/migrations/20261227000002_seed_wlp_data.sql`](./supabase/migrations/20261227000002_seed_wlp_data.sql)
   *(File migrasi pertama sudah otomatis membuat 9 tabel, mengaktifkan RLS di seluruh tabel, membuat schema helper `private` untuk mencegah rekursi RLS, view `village_impact_summary` dengan `security_invoker = true`, serta 3 bucket Supabase Storage: `education-media`, `product-media`, dan `donation-proofs`.)*
3. Buka **Project Settings → API** (atau dialog **Connect**), lalu salin:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` / `publishable` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` / `secret` key → `SUPABASE_SERVICE_ROLE_KEY` *(HANYA untuk server Vercel, jangan pernah gunakan prefix `NEXT_PUBLIC_`)*
4. **Konfigurasi Email Auth Template (PKCE SSR):**
   - Buka **Authentication → URL Configuration**: atur *Site URL* ke domain Vercel Anda (mis. `https://lestari-pekalongan.vercel.app`) dan tambahkan Redirect URL `https://<domain>/auth/confirm`.
   - Buka **Authentication → Emails → Confirm signup**: ubah link menjadi:
     `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`
5. **Membuat Akun Pengurus PKK Desa & Admin Kabupaten:**
   - Daftar akun lewat `/login` (otomatis mendapat peran aman `warga` via trigger `handle_new_user`), atau buat manual di **Authentication → Users**.
   - Promosikan peran lewat **SQL Editor**:
     ```sql
     -- Contoh menjadikan akun Admin Kabupaten
     update public.profiles
     set role = 'admin_kabupaten', village_id = null
     where email = 'admin@lestaripekalongan.id';

     -- Contoh menjadikan akun PKK Kelurahan Kajen
     update public.profiles
     set role = 'pkk_desa',
         village_id = '11111111-1111-4111-8111-111111111101'
     where email = 'pkk.kajen@lestaripekalongan.id';

     -- Contoh menjadikan akun PKK Kelurahan Kepatihan (Wiradesa)
     update public.profiles
     set role = 'pkk_desa',
         village_id = '11111111-1111-4111-8111-111111111102'
     where email = 'pkk.kepatihan@lestaripekalongan.id';
     ```

---

## 2. Pengembangan Lokal

```bash
cp .env.example .env.local
# Isi nilai NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
# (Atau biarkan kosong terlebih dahulu untuk mencoba Mode Demo lokal)

npm install
npm run dev
```

Buka `http://localhost:3000`. Verifikasi kualitas kode sebelum deploy:

```bash
npm run typecheck
npm run lint
npm run build
```

---

## 3. Deploy ke Vercel

1. Push repositori ini ke GitHub / GitLab / Bitbucket.
2. Buka [Vercel Dashboard](https://vercel.com/new) → **Import Project** → pilih repositori ini.
3. Framework akan terdeteksi otomatis sebagai **Next.js** (file `vercel.json` sudah mengatur region `sin1` dan security headers dasar).
4. Tambahkan **Environment Variables** pada Vercel (**Production** & **Preview**):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` *(centang Server/Encrypted)*
   - `NEXT_PUBLIC_SITE_URL` *(URL domain Vercel Anda, mis. `https://lestari-pekalongan.vercel.app`)*
5. Klik **Deploy**.
6. Setelah aktif, tambahkan domain produksi Vercel ke **Supabase → Authentication → URL Configuration → Site URL & Redirect URLs**.

---

## Catatan Keamanan Penting

- **`SUPABASE_SERVICE_ROLE_KEY`** hanya diimpor di `src/lib/supabase/admin.ts` yang dilindungi `import "server-only"`.
- **Anti-eskalasi peran:** Trigger `handle_new_user()` mengabaikan `raw_user_meta_data.role` saat registrasi dan selalu menetapkan `warga`. Trigger `guard_profile_privilege_columns()` menolak perubahan `role` atau `village_id` oleh non-admin.
- **Anti-manipulasi harga checkout:** Route handler `POST /api/orders` selalu membaca harga produk, stok, dan kode batch otoritatif langsung dari database/seed di server.
- **Isolasi 1 Desa 1 Bank Sampah:** Kolom `waste_banks.village_id` memiliki constraint `UNIQUE`, dan seluruh kebijakan RLS tabel operasional (`waste_donations`, `products`, `production_batches`, `orders`, `education_articles`) membatasi `pkk_desa` hanya pada `village_id` miliknya.
- **Upload Storage aman:** `POST /api/uploads` memvalidasi autentikasi, MIME (`image/jpeg`, `image/png`, `image/webp`), ukuran maksimal 4 MB (di bawah batas payload Vercel 4.5 MB), serta folder prefix sesuai kebijakan RLS `storage.objects`.
