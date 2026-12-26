-- ==============================================================================
-- Lestari Pekalongan (WLP) - Seed Data (Idempotent)
-- 6 Desa/Kelurahan Kabupaten Pekalongan (1 Desa 1 Bank Sampah)
-- 8 Artikel Edukasi, 8 Batch Produksi, 10 Produk, 6 Donasi Contoh, 3 Pesanan
-- ==============================================================================

-- 1. Villages (6 desa/kelurahan asli Kabupaten Pekalongan)
insert into public.villages (id, slug, name, kecamatan, kode_pos, description, population_estimate)
values
  ('11111111-1111-4111-8111-111111111101', 'kelurahan-kajen', 'Kelurahan Kajen', 'Kajen', '51161', 'Pusat pemerintahan Kabupaten Pekalongan dengan gerakan bank sampah percontohan terintegrasi PKK kelurahan.', 6420),
  ('11111111-1111-4111-8111-111111111102', 'kelurahan-kepatihan', 'Kelurahan Kepatihan', 'Wiradesa', '51152', 'Kawasan niaga jalur Pantura dengan unit Bank Sampah Lestari Lima yang aktif memberdayakan ibu rumah tangga.', 5180),
  ('11111111-1111-4111-8111-111111111103', 'desa-kedungjaran', 'Desa Kedungjaran', 'Sragi', '51155', 'Sentra pertanian dan pengolahan kompos organik desa yang dikelola sinergis bersama BUMDes dan PKK.', 4850),
  ('11111111-1111-4111-8111-111111111104', 'kelurahan-kedungwuni-barat', 'Kelurahan Kedungwuni Barat', 'Kedungwuni', '51173', 'Pusat industri konveksi dan batik yang menyulap limbah perca tekstil menjadi kriya bernilai tinggi.', 7910),
  ('11111111-1111-4111-8111-111111111105', 'desa-linggoasri', 'Desa Linggoasri', 'Kajen', '51161', 'Desa wisata alam di kaki perbukitan Kajen dengan program bebas plastik sekali pakai dan kerajinan kaca.', 3120),
  ('11111111-1111-4111-8111-111111111106', 'desa-lolong', 'Desa Lolong', 'Karanganyar', '51182', 'Sentra durian dan agrowisata Kabupaten Pekalongan yang fokus mengolah limbah organik dan kemasan kopi.', 3640)
on conflict (id) do update set
  name = excluded.name,
  kecamatan = excluded.kecamatan,
  kode_pos = excluded.kode_pos,
  description = excluded.description,
  population_estimate = excluded.population_estimate;

-- 2. Waste Banks (1 Desa 1 Bank Sampah)
insert into public.waste_banks (id, village_id, name, address, latitude, longitude, pic_name, whatsapp_number, operational_hours, is_active, total_collected_kg, active_members)
values
  ('22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111101', 'Bank Sampah Lestari Kajen', 'Jl. Mandurorejo No. 14, Kelurahan Kajen, Kec. Kajen', -7.026812, 109.580912, 'Ibu Sri Rahayu', '6281234567001', 'Senin - Sabtu, 08:00 - 15:00 WIB', true, 1842.50, 148),
  ('22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111102', 'Bank Sampah Lestari Lima', 'Dukuh Mrican RT 03/RW 02, Kel. Kepatihan, Kec. Wiradesa', -6.890124, 109.615430, 'Ibu Nur Hidayah', '6281234567002', 'Selasa - Minggu, 08:30 - 14:30 WIB', true, 1426.80, 119),
  ('22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111103', 'Bank Sampah Kedung Lestari', 'Kompleks Balai Desa Kedungjaran, Kec. Sragi', -6.935210, 109.556740, 'Ibu Siti Aminah', '6281234567003', 'Senin - Jumat, 08:00 - 14:00 WIB', true, 2110.40, 162),
  ('22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111104', 'Bank Sampah Bersih Perca', 'Jl. Raya Kedungwuni Barat No. 88, Kec. Kedungwuni', -6.968450, 109.644280, 'Ibu Dewi Kartika', '6281234567004', 'Senin - Sabtu, 09:00 - 16:00 WIB', true, 1695.20, 134),
  ('22222222-2222-4222-8222-222222222205', '11111111-1111-4111-8111-111111111105', 'Bank Sampah Asri Rimba', 'Jl. Wisata Linggoasri KM 2, Desa Linggoasri, Kec. Kajen', -7.081930, 109.609410, 'Ibu Wahyu Lestari', '6281234567005', 'Rabu - Minggu, 08:00 - 15:00 WIB', true, 894.60, 76),
  ('22222222-2222-4222-8222-222222222206', '11111111-1111-4111-8111-111111111106', 'Bank Sampah Hijau Lolong', 'Jl. Raya Karanganyar - Lolong, Desa Lolong, Kec. Karanganyar', -7.039820, 109.656110, 'Ibu Endah Purwanti', '6281234567006', 'Selasa - Sabtu, 08:00 - 14:30 WIB', true, 1058.30, 92)
on conflict (id) do update set
  name = excluded.name,
  address = excluded.address,
  pic_name = excluded.pic_name,
  whatsapp_number = excluded.whatsapp_number,
  total_collected_kg = excluded.total_collected_kg,
  active_members = excluded.active_members;

-- 3. Education Articles (8 kategori sampah: Pilah -> Olah -> Produk Bernilai Ekonomi)
insert into public.education_articles (
  id, slug, title, summary, waste_category, difficulty_level,
  sorting_steps, processing_steps, output_product_idea, estimated_value_per_kg,
  content_markdown, cover_image_url, village_id, is_published
)
values
  (
    '33333333-3333-4333-8333-333333333301',
    'anyaman-sachet-plastik-menjadi-tas',
    'Ubah Kemasan Sachet Plastik Jadi Tas Anyaman Tahan Air',
    'Panduan praktis membersihkan, memotong lipatan, dan menganyam plastik multilayer sachet kopi atau deterjen bersama kelompok PKK.',
    'plastik',
    'menengah',
    '["Pisahkan kemasan sachet multilayer dari botol PET dan kantong kresek biasa.", "Gunting bagian atas dan bawah agar tidak menyimpan sisa cairan atau bubuk.", "Cuci dengan air sabun hangat lalu jemur hingga benar-benar kering di tempat teduh.", "Kelompokkan berdasarkan warna dominan untuk memudahkan motif anyaman."]'::jsonb,
    '["Potong kemasan secara horizontal dengan lebar seragam 2-3 cm.", "Lipat memanjang dua kali agar sisi tajam tersembunyi dan helaian menjadi kuat.", "Rangkai pita lipatan dengan teknik anyaman silang membentuk modul 4x4 cm.", "Gabungkan modul menggunakan tali nilon dan tambahkan lapisan kain furing serta resleting."]'::jsonb,
    'Tas belanja lipat, pouch kosmetik, dan tikar piknik tahan air.',
    18500,
    E'Kemasan sachet plastik multilayer merupakan jenis sampah yang sulit terurai dan bernilai rendah bila dijual ke pengepul. Namun, melalui keterampilan anyaman tangan kader PKK Kabupaten Pekalongan, nilai ekonominya meningkat drastis.\n\nTips mutu produk:\n- Pastikan tidak ada bau kopi atau deterjen yang tertinggal sebelum masuk tahap penganyaman.\n- Gunakan warna kontras terinspirasi palet batik Pekalongan agar memiliki identitas lokal yang kuat.\n- Setiap satu tas tote ukuran sedang menyerap sekitar 90–120 lembar sachet bekas.',
    '/images/prod-sachet-bag.jpg',
    '11111111-1111-4111-8111-111111111102',
    true
  ),
  (
    '33333333-3333-4333-8333-333333333302',
    'perca-batik-kedungwuni-kriya-ekonomi',
    'Mengolah Limbah Perca Batik Menjadi Totebag & Aksesori',
    'Cara menyortir potongan kain perca konveksi dan memadukannya dengan teknik patchwork ramah lingkungan khas Kedungwuni.',
    'tekstil',
    'menengah',
    '["Pisahkan kain perca berbahan katun/primisima dari kain sintetis licin.", "Singkirkan benang lepas, jarum pentul, atau potongan terlalu kecil (< 5 cm).", "Kelompokkan menurut tema motif batik (soga, pesisiran cerah, indigo)."]'::jsonb,
    '["Setrika potongan perca agar rata dan mudah diukur.", "Susun pola patchwork selang-seling hingga membentuk lembaran kain baru.", "Jahit sambungan dengan kampuh 1 cm lalu lapisi viselin dan kain furing.", "Pasang tali bahu dari katun webbing serta kancing magnet atau resleting."]'::jsonb,
    'Totebag patchwork batik, dompet koin, scrunchie, dan tatakan gelas.',
    32000,
    E'Sebagai sentra tekstil dan batik di Kabupaten Pekalongan, limbah perca sangat melimpah di Kedungwuni Barat dan sekitarnya. Mengolahnya menjadi kriya patchwork tidak hanya menekan volume TPA, tetapi membuka peluang ekonomi kreatif ibu rumah tangga.\n\nKeunggulan produk perca batik:\n- Setiap unit memiliki motif unik (one-of-a-kind).\n- Dapat dikemas menggunakan kertas daur ulang dan label asal Bank Sampah.',
    '/images/prod-batik-tote.jpg',
    '11111111-1111-4111-8111-111111111104',
    true
  ),
  (
    '33333333-3333-4333-8333-333333333303',
    'minyak-jelantah-jadi-lilin-aromaterapi',
    'Penjernihan Minyak Jelantah Menjadi Lilin Aromaterapi',
    'Jangan buang minyak goreng bekas ke saluran air. Pelajari proses penjernihan aman dengan arang aktif untuk membuat lilin wangi.',
    'minyak_jelantah',
    'lanjut',
    '["Saring minyak jelantah dingin menggunakan kain kasa untuk memisahkan remah makanan.", "Simpan dalam botol tertutup rapat dan beri label tanggal pengumpulan.", "Hindari mencampur jelantah dengan air atau cairan pembersih dapur."]'::jsonb,
    '["Rendam arang aktif atau ampas tebu kering selama 24 jam untuk menyerap bau dan warna pekat.", "Saring ulang hingga minyak menjadi lebih bening dan netral.", "Panaskan campuran jelantah (70%) dengan stearic acid/palm wax (30%) pada suhu 65°C.", "Tambahkan minyak atsiri cengkeh/serai/pandan lalu tuang ke wadah keramik bersumbu katun."]'::jsonb,
    'Lilin aromaterapi rumahan, suvenir acara desa, dan sabun cuci tangan padat.',
    26000,
    E'Satu liter minyak jelantah yang dibuang ke selokan dapat mencemari ratusan liter air bersih. Melalui Bank Sampah Lestari Kajen, warga menabung jelantah per botol untuk diolah kembali secara kolektif.\n\nKeselamatan kerja wajib:\n- Gunakan sarung tangan dan ventilasi terbuka saat pemanasan wax.\n- Jangan panaskan melebihi 80°C dan jauhkan dari jangkauan anak-anak.',
    '/images/prod-jelantah-candle.svg',
    '11111111-1111-4111-8111-111111111101',
    true
  ),
  (
    '33333333-3333-4333-8333-333333333304',
    'kompos-organik-metode-keranjang-takakura',
    'Kompos Organik Padat & Pupuk Kasgot dari Sisa Dapur',
    'Mengubah sisa sayur, kulit buah, dan daun kering menjadi kompos subur siap pakai untuk pekarangan warga dan kelompok tani.',
    'organik',
    'mudah',
    '["Pisahkan sampah organik basah (sisa sayur, buah, ampas kopi) dari sisa tulang dan minyak.", "Cacah daun kering dan sisa sayur menjadi potongan kecil agar cepat terurai.", "Tiriskan kelebihan air sebelum dimasukkan ke wadah komposter."]'::jsonb,
    '["Siapkan perbandingan bahan cokelat (daun kering) dan hijau (sisa sayur) sekitar 2:1.", "Aduk merata dengan starter EM4 atau mol gula jawa dan jaga kelembapan 50%.", "Aduk setiap 3 hari sekali untuk aerasi dan pantau aroma (tidak berbau busuk).", "Setelah 3-4 minggu, ayak kompos matang berwarna hitam remah dan kemas dalam karung kraft."]'::jsonb,
    'Kompos padat kemasan 2 kg dan pupuk organik cair (POC) botol.',
    4500,
    E'Sampah organik menyumbang lebih dari 50% timbulan sampah rumah tangga di pedesaan. Di Desa Kedungjaran, pengolahan organik di tingkat rumah dan balai desa menghasilkan pupuk berkualitas bagi lahan pekarangan P2L.\n\nIndikator kompos matang:\n- Berwarna cokelat kehitaman menyerupai tanah hutan.\n- Suhu stabil sama dengan suhu ruang dan berbau tanah segar.',
    '/images/prod-compost-pack.svg',
    '11111111-1111-4111-8111-111111111103',
    true
  ),
  (
    '33333333-3333-4333-8333-333333333305',
    'botol-kaca-bekas-menjadi-vas-lukis-batik',
    'Kreasi Vas Bunga & Lampu Meja dari Botol Kaca Bekas',
    'Teknik pembersihan label, pelapisan primer, hingga melukis motif batik minimalis di atas botol kaca sirup dan kecap.',
    'kaca',
    'mudah',
    '["Pisahkan botol kaca utuh dari pecahan kaca tajam.", "Rendam botol dalam air hangat bersabun untuk melepas lem label kertas.", "Keringkan bagian dalam dan luar botol hingga bebas minyak."]'::jsonb,
    '["Lapisi permukaan luar dengan cat primer kaca/gesso tipis secara merata.", "Sketsa motif kawung atau daun tropis menggunakan pensil lembut.", "Warnai dengan cat akrilik lalu kunci dengan vernis matte tahan air.", "Kemas dengan pelindung kertas cacah agar aman saat pengiriman."]'::jsonb,
    'Vas bunga dekorasi meja, tempat difuser ruangan, dan lampu hias kafe.',
    22000,
    E'Botol kaca dapat bertahan ribuan tahun di alam, namun memiliki daya tahan dan nilai estetika tinggi bila di-upcycle. Unit Bank Sampah Asri Rimba di Linggoasri memanfaatkannya untuk dekorasi homestay dan oleh-oleh wisata.',
    '/images/prod-glass-vase.svg',
    '11111111-1111-4111-8111-111111111105',
    true
  ),
  (
    '33333333-3333-4333-8333-333333333306',
    'kertas-daur-ulang-arsip-jadi-undangan-estetik',
    'Daur Ulang Kertas Bekas Menjadi Kertas Seni & Buku Catatan',
    'Manfaatkan kertas HVS bekas dan kardus tipis menjadi lembaran kertas bertekstur untuk undangan, hang tag, dan sampul jurnal.',
    'kertas',
    'menengah',
    '["Pisahkan kertas putih, koran, dan karton dari kertas berlaminasi atau struk termal.", "Cabut isi staples, klip logam, dan selotip plastik.", "Simpan di tempat kering agar kertas tidak berjamur."]'::jsonb,
    '["Sobek kecil kertas dan rendam dalam air selama 4-6 jam.", "Blender dengan perbandingan 1 bagian kertas : 3 bagian air hingga menjadi bubur (pulp).", "Tambahkan kelopak bunga kering atau serat daun untuk tekstur estetik.", "Saring menggunakan screen cetak kayu lalu pres dan jemur hingga kering rata."]'::jsonb,
    'Kertas hang tag produk UMKM, sampul notebook, dan kartu ucapan ramah lingkungan.',
    14000,
    E'Kertas daur ulang buatan tangan memiliki karakter tepi deckle yang sangat digemari sebagai label kemasan produk kriya dan suvenir seminar.',
    '/images/edu-paper-craft.svg',
    '11111111-1111-4111-8111-111111111101',
    true
  ),
  (
    '33333333-3333-4333-8333-333333333307',
    'kaleng-logam-bekas-organizer-meja',
    'Transformasi Kaleng Biskuit & Susu Jadi Organizer Meja',
    'Panduan merapikan tepi tajam, pengecatan anti karat, dan balutan tali rami agar kaleng bekas aman dipakai sehari-hari.',
    'logam',
    'mudah',
    '["Bilas kaleng aluminium atau kaleng susu hingga bebas sisa makanan.", "Pisahkan jenis logam magnetik (besi/kaleng) dan non-magnetik (aluminium).", "Amankan tepi tajam dengan tang rata atau lem tembak."]'::jsonb,
    '["Bersihkan permukaan luar dengan kain alkohol.", "Semprot cat dasar anti-karat sebelum memberi warna pilihan.", "Lilitkan tali goni atau tempelkan pita perca batik di sekeliling bodi kaleng.", "Tambahkan alas karet tipis agar tidak menggores meja."]'::jsonb,
    'Tempat pensil meja belajar, pot tanaman sukulen, dan wadah bumbu dapur.',
    16500,
    E'Logam membutuhkan energi tambang besar saat diproduksi baru. Memperpanjang usia pakai kaleng rumah tangga menghemat bahan baku sekaligus mempercantik ruang kerja.',
    '/images/edu-paper-craft.svg',
    '11111111-1111-4111-8111-111111111106',
    true
  ),
  (
    '33333333-3333-4333-8333-333333333308',
    'pengelolaan-aman-e-waste-rumah-tangga',
    'Langkah Aman Memilah Sampah Elektronik (E-Waste) Rumah Tangga',
    'Prosedur penyimpanan aman kabel rusak, lampu LED mati, dan baterai bekas sebelum diserahkan ke titik pengumpulan resmi Bank Sampah.',
    'elektronik',
    'lanjut',
    '["Jangan membongkar baterai lithium atau lampu neon sendiri karena risiko bahan berbahaya.", "Tutup kutub baterai bekas dengan selotip bening agar tidak terjadi korsleting.", "Kumpulkan kabel rusak, charger mati, dan perangkat kecil di kotak kardus terpisah."]'::jsonb,
    '["Catat jenis dan jumlah unit elektronik saat diserahkan ke pengurus Bank Sampah.", "Petugas PKK mengelompokkan e-waste ke wadah berlabel B3 aman.", "Komponen yang masih utuh (seperti kabel tembaga) disalurkan ke mitra pendaur ulang berizin."]'::jsonb,
    'Penyaluran aman bernilai tebus komponen tembaga & logam mulia via mitra resmi.',
    9500,
    E'Sampah elektronik tidak boleh dibakar atau dicampur dengan sampah domestik ke TPA. Melalui mekanisme pencatatan di WLP, setiap e-waste yang masuk terlacak dari warga hingga titik mitra pengolahan berizin.',
    '/images/hero-wlp.jpg',
    '11111111-1111-4111-8111-111111111101',
    true
  )
on conflict (id) do update set
  title = excluded.title,
  summary = excluded.summary,
  sorting_steps = excluded.sorting_steps,
  processing_steps = excluded.processing_steps,
  output_product_idea = excluded.output_product_idea,
  estimated_value_per_kg = excluded.estimated_value_per_kg,
  cover_image_url = excluded.cover_image_url,
  is_published = excluded.is_published;

-- 4. Production Batches (8 batch terlacak)
insert into public.production_batches (
  id, batch_code, village_id, waste_bank_id, title, waste_category,
  input_weight_kg, output_quantity, production_date, notes, status
)
values
  ('44444444-4444-4444-8444-444444444401', 'BATCH-KJN-2611-A', '11111111-1111-4111-8111-111111111101', '22222222-2222-4222-8222-222222222201', 'Lilin Aromaterapi Jelantah Seri Batik', 'minyak_jelantah', 18.50, 60, '2026-11-12', 'Penjernihan arang aktif 24 jam, varian pandan dan cengkeh.', 'selesai'),
  ('44444444-4444-4444-8444-444444444402', 'BATCH-WRD-2611-B', '11111111-1111-4111-8111-111111111102', '22222222-2222-4222-8222-222222222202', 'Anyaman Tas & Pouch Kemasan Sachet', 'plastik', 24.00, 40, '2026-11-18', 'Olahan 3.800 lembar sachet kopi bersih dari warga RW 01-04.', 'selesai'),
  ('44444444-4444-4444-8444-444444444403', 'BATCH-SRG-2611-C', '11111111-1111-4111-8111-111111111103', '22222222-2222-4222-8222-222222222203', 'Kompos Padat Organik Subur Desa', 'organik', 185.00, 90, '2026-11-20', 'Fermentasi 28 hari sisa sayur pasar dan daun kering pekarangan.', 'selesai'),
  ('44444444-4444-4444-8444-444444444404', 'BATCH-KDW-2611-D', '11111111-1111-4111-8111-111111111104', '22222222-2222-4222-8222-222222222204', 'Totebag & Pouch Perca Batik Primisima', 'tekstil', 32.50, 55, '2026-11-25', 'Kolaborasi 12 ibu penjahit PKK dari potongan industri batik lokal.', 'selesai'),
  ('44444444-4444-4444-8444-444444444405', 'BATCH-LNG-2612-E', '11111111-1111-4111-8111-111111111105', '22222222-2222-4222-8222-222222222205', 'Vas Bunga Kaca Lukis Motif Kawung', 'kaca', 21.00, 35, '2026-12-03', 'Botol kaca sirup daur ulang siap suvenir desa wisata.', 'selesai'),
  ('44444444-4444-4444-8444-444444444406', 'BATCH-KJN-2612-F', '11111111-1111-4111-8111-111111111101', '22222222-2222-4222-8222-222222222201', 'Kertas Daur Ulang & Jurnal Saku', 'kertas', 14.00, 75, '2026-12-08', 'Arsip HVS bekas kelurahan diolah dengan serat bunga kering.', 'selesai'),
  ('44444444-4444-4444-8444-444444444407', 'BATCH-LLG-2612-G', '11111111-1111-4111-8111-111111111106', '22222222-2222-4222-8222-222222222206', 'Organizer Meja Kaleng Lilit Rami', 'logam', 11.20, 48, '2026-12-10', 'Kaleng susu dan biskuit dilapisi primer anti-karat.', 'selesai'),
  ('44444444-4444-4444-8444-444444444408', 'BATCH-WRD-2612-H', '11111111-1111-4111-8111-111111111102', '22222222-2222-4222-8222-222222222202', 'Ecobrick Kursi Taman Komunitas', 'plastik', 68.00, 12, '2026-12-15', 'Sedang dalam perakitan rangka besi bersama pemuda karang taruna.', 'produksi')
on conflict (id) do update set
  title = excluded.title,
  input_weight_kg = excluded.input_weight_kg,
  output_quantity = excluded.output_quantity,
  status = excluded.status;

-- 5. Products (10 produk e-commerce daur ulang per desa dengan traceability batch)
insert into public.products (
  id, slug, village_id, waste_bank_id, production_batch_id,
  name, waste_category, description, price_idr, stock, unit, weight_gram,
  materials_used, image_url, is_featured, is_active
)
values
  (
    '55555555-5555-4555-8555-555555555501',
    'tas-anyaman-sachet-lestari-lima',
    '11111111-1111-4111-8111-111111111102',
    '22222222-2222-4222-8222-222222222202',
    '44444444-4444-4444-8444-444444444402',
    'Tas Anyaman Sachet Seri Pesisir',
    'plastik',
    'Tas belanja kokoh dan tahan air hasil anyaman ±110 lembar kemasan sachet kopi bersih oleh kader PKK Kelurahan Kepatihan. Dilengkapi furing katun dan resleting YKK.',
    65000, 18, 'pcs', 340,
    '110 lembar plastik multilayer sachet + tali nilon + furing katun',
    '/images/prod-sachet-bag.jpg', true, true
  ),
  (
    '55555555-5555-4555-8555-555555555502',
    'totebag-perca-batik-kedungwuni',
    '11111111-1111-4111-8111-111111111104',
    '22222222-2222-4222-8222-222222222204',
    '44444444-4444-4444-8444-444444444404',
    'Totebag Patchwork Perca Batik Soga',
    'tekstil',
    'Totebag motif unik satu-satunya yang menggabungkan potongan perca katun batik asli Kedungwuni dengan pelapis viselin kuat untuk muatan laptop 14 inci.',
    78000, 22, 'pcs', 280,
    '320 gram perca katun batik primisima + viselin + tali katun webbing',
    '/images/prod-batik-tote.jpg', true, true
  ),
  (
    '55555555-5555-4555-8555-555555555503',
    'lilin-aromaterapi-jelantah-pandan-cengkeh',
    '11111111-1111-4111-8111-111111111101',
    '22222222-2222-4222-8222-222222222201',
    '44444444-4444-4444-8444-444444444401',
    'Lilin Aromaterapi Jelantah (Pandan & Cengkeh)',
    'minyak_jelantah',
    'Lilin aromaterapi hangat dari minyak jelantah tersaring dan terjernihkan arang aktif, dikemas dalam cangkir keramik handmade dengan waktu nyala hingga 22 jam.',
    35000, 34, 'cup', 220,
    '140 ml jelantah terjernihkan + palm wax + minyak atsiri pandan & cengkeh',
    '/images/prod-jelantah-candle.svg', true, true
  ),
  (
    '55555555-5555-4555-8555-555555555504',
    'kompos-padat-organik-subur-2kg',
    '11111111-1111-4111-8111-111111111103',
    '22222222-2222-4222-8222-222222222203',
    '44444444-4444-4444-8444-444444444403',
    'Kompos Padat Organik Subur 2 Kg',
    'organik',
    'Pupuk kompos matang hasil fermentasi 28 hari sisa sayuran dapur dan dedaunan Desa Kedungjaran. Kaya unsur hara untuk tanaman hias, cabai, dan hidroponik pekarangan.',
    18000, 56, 'pack', 2000,
    'Sisa sayur pasar + daun kering + starter EM4 alami',
    '/images/prod-compost-pack.svg', true, true
  ),
  (
    '55555555-5555-4555-8555-555555555505',
    'vas-bunga-kaca-lukis-kawung',
    '11111111-1111-4111-8111-111111111105',
    '22222222-2222-4222-8222-222222222205',
    '44444444-4444-4444-8444-444444444405',
    'Vas Bunga Botol Kaca Lukis Kawung',
    'kaca',
    'Set dekorasi meja elegan dari botol kaca bekas berbalut lukisan tangan motif batik kawung khas Pekalongan, dilapisi vernis matte tahan lembap.',
    48000, 14, 'pcs', 450,
    'Botol kaca bekas 700ml + cat primer + cat akrilik + vernis matte',
    '/images/prod-glass-vase.svg', true, true
  ),
  (
    '55555555-5555-4555-8555-555555555506',
    'jurnal-saku-kertas-daur-ulang-kajen',
    '11111111-1111-4111-8111-111111111101',
    '22222222-2222-4222-8222-222222222201',
    '44444444-4444-4444-8444-444444444406',
    'Buku Jurnal Saku Kertas Daur Ulang',
    'kertas',
    'Notebook A6 bertekstur lembut dengan sisipan kelopak bunga kering dari pengolahan ulang arsip kertas kantor Kelurahan Kajen. Cocok untuk sketsa dan suvenir seminar.',
    28000, 42, 'pcs', 160,
    '180 gram kertas arsip bekas + serat bunga kering + benang rami',
    '/images/edu-paper-craft.svg', false, true
  ),
  (
    '55555555-5555-4555-8555-555555555507',
    'organizer-meja-kaleng-lilit-rami',
    '11111111-1111-4111-8111-111111111106',
    '22222222-2222-4222-8222-222222222206',
    '44444444-4444-4444-8444-444444444407',
    'Organizer Meja Kaleng Lilit Rami',
    'logam',
    'Tempat alat tulis atau sendok garpu dari kaleng susu bekas berlapis anti-karat, dibalut tali rami natural dan aksen pita batik.',
    32000, 29, 'pcs', 210,
    'Kaleng logam daur ulang + cat anti-karat + tali goni + pita batik',
    '/images/edu-paper-craft.svg', false, true
  ),
  (
    '55555555-5555-4555-8555-555555555508',
    'pouch-serbaguna-sachet-mini',
    '11111111-1111-4111-8111-111111111102',
    '22222222-2222-4222-8222-222222222202',
    '44444444-4444-4444-8444-444444444402',
    'Pouch Serbaguna Anyaman Sachet',
    'plastik',
    'Pouch mungil tahan percikan air untuk menyimpan charger, kosmetik, atau kartu. Dibuat dari 38 lembar sachet kopi yang telah disterilkan.',
    29000, 31, 'pcs', 120,
    '38 lembar sachet kopi multilayer + resleting nilon',
    '/images/prod-sachet-bag.jpg', false, true
  ),
  (
    '55555555-5555-4555-8555-555555555509',
    'dompet-koin-perca-batik-set-3',
    '11111111-1111-4111-8111-111111111104',
    '22222222-2222-4222-8222-222222222204',
    '44444444-4444-4444-8444-444444444404',
    'Paket 3 Dompet Koin Perca Batik',
    'tekstil',
    'Paket hemat 3 dompet koin cantik cocok untuk suvenir rapat atau hantaran lokal. Memanfaatkan potongan terkecil kain batik yang biasanya terbuang.',
    42000, 26, 'set', 150,
    'Perca batik katun campuran + resleting kuningan',
    '/images/prod-batik-tote.jpg', false, true
  ),
  (
    '55555555-5555-4555-8555-555555555510',
    'bangku-ecobrick-komunitas-modular',
    '11111111-1111-4111-8111-111111111102',
    '22222222-2222-4222-8222-222222222202',
    '44444444-4444-4444-8444-444444444408',
    'Bangku Taman Ecobrick Modular',
    'plastik',
    'Bangku kokoh berkapasitas beban 120 kg dari 24 botol ecobrick padat berbobot ±550 gram per botol, ideal untuk taman baca, posyandu, dan balai desa.',
    225000, 6, 'unit', 13500,
    '24 botol ecobrick padat plastik kresek + rangka besi cat duco',
    '/images/hero-wlp.jpg', true, true
  )
on conflict (id) do update set
  name = excluded.name,
  price_idr = excluded.price_idr,
  stock = excluded.stock,
  image_url = excluded.image_url,
  is_featured = excluded.is_featured;

-- 6. Sample Waste Donations (semua 4 tahapan pipeline terlihat aktif)
insert into public.waste_donations (
  id, tracking_code, donor_name, donor_phone, donor_address,
  village_id, waste_bank_id, waste_category, estimated_weight_kg, actual_weight_kg,
  pickup_method, preferred_date, notes, status, status_notes, verified_at
)
values
  ('66666666-6666-4666-8666-666666666601', 'WLP-2026-1001', 'Budi Santoso', '081234560101', 'Jl. Diponegoro RT 02/RW 01, Kajen', '11111111-1111-4111-8111-111111111101', '22222222-2222-4222-8222-222222222201', 'minyak_jelantah', 4.5, 4.8, 'jemput_pkk', '2026-12-10', 'Sudah disaring awal dan dikemas dalam 3 botol 1.5L.', 'stok_olahan', 'Telah masuk tangki penjernihan untuk batch lilin Januari.', '2026-12-12T08:30:00Z'),
  ('66666666-6666-4666-8666-666666666602', 'WLP-2026-1002', 'Rina Marlina', '081234560102', 'Dukuh Mrican RT 05/RW 02, Kepatihan', '11111111-1111-4111-8111-111111111102', '22222222-2222-4222-8222-222222222202', 'plastik', 3.0, 3.2, 'antar_sendiri', '2026-12-18', 'Sachet kopi bersih dan kering, sudah dipilah.', 'ditimbang', 'Ditimbang 3.2 kg kondisi sangat baik, menunggu jadwal anyaman.', '2026-12-19T09:15:00Z'),
  ('66666666-6666-4666-8666-666666666603', 'WLP-2026-1003', 'Agus Prasetyo', '081234560103', 'Dusun Tengah RT 01/RW 03, Kedungjaran', '11111111-1111-4111-8111-111111111103', '22222222-2222-4222-8222-222222222203', 'organik', 12.0, null, 'jemput_pkk', '2026-12-26', 'Sisa panen sayur dan daun pisang kering dalam 2 karung.', 'dijemput', 'Petugas PKK menjadwalkan penjemputan pagi pukul 09.00 WIB.', null),
  ('66666666-6666-4666-8666-666666666604', 'WLP-2026-1004', 'Lestari Konveksi', '081234560104', 'Jl. Raya Kedungwuni Barat RT 04/RW 01', '11111111-1111-4111-8111-111111111104', '22222222-2222-4222-8222-222222222204', 'tekstil', 8.5, null, 'jemput_pkk', '2026-12-28', 'Potongan perca katun batik ukuran sedang-besar, bebas jarum.', 'diajukan', 'Menunggu konfirmasi jadwal penjemputan dari pengurus PKK.', null),
  ('66666666-6666-4666-8666-666666666605', 'WLP-2026-1005', 'Sari Puspita', '081234560105', 'Desa Linggoasri RT 02/RW 01, Kajen', '11111111-1111-4111-8111-111111111105', '22222222-2222-4222-8222-222222222205', 'kaca', 5.0, 5.4, 'antar_sendiri', '2026-12-14', '12 botol kaca sirup utuh sudah dilepas labelnya.', 'stok_olahan', 'Masuk rak pengeringan untuk batch vas lukis kawung.', '2026-12-15T10:00:00Z'),
  ('66666666-6666-4666-8666-666666666606', 'WLP-2026-1006', 'Hendra Wijaya', '081234560106', 'Desa Lolong RT 03/RW 02, Karanganyar', '11111111-1111-4111-8111-111111111106', '22222222-2222-4222-8222-222222222206', 'logam', 2.8, 2.8, 'antar_sendiri', '2026-12-20', '8 kaleng susu bersih siap diolah.', 'ditimbang', 'Sudah lolos pengecekan kebersihan dan siap diprimer.', '2026-12-20T14:20:00Z')
on conflict (id) do nothing;

-- 7. Sample Orders & Order Items
insert into public.orders (
  id, order_code, buyer_name, buyer_phone, buyer_address,
  village_id, waste_bank_id, total_amount_idr, notes, status, whatsapp_url
)
values
  ('77777777-7777-4777-8777-777777777701', 'ORD-WLP-261201', 'Nadia Putri', '081398765432', 'Perum Kajen Asri Blok B4, Kajen', '11111111-1111-4111-8111-111111111101', '22222222-2222-4222-8222-222222222201', 98000, 'Untuk kado acara PKK kecamatan.', 'selesai', 'https://wa.me/6281234567001?text=Halo%20Bank%20Sampah%20Lestari%20Kajen'),
  ('77777777-7777-4777-8777-777777777702', 'ORD-WLP-261202', 'Fajar Nugroho', '081223344556', 'Jl. Ahmad Yani No. 22, Wiradesa', '11111111-1111-4111-8111-111111111102', '22222222-2222-4222-8222-222222222202', 94000, 'Mohon konfirmasi warna anyaman yang ready.', 'diproses', 'https://wa.me/6281234567002?text=Halo%20Bank%20Sampah%20Lestari%20Lima'),
  ('77777777-7777-4777-8777-777777777703', 'ORD-WLP-261203', 'Dinas Koperasi UMKM', '081566778899', 'Kompleks Setda Kab. Pekalongan, Kajen', '11111111-1111-4111-8111-111111111104', '22222222-2222-4222-8222-222222222204', 234000, 'Pesanan suvenir rapat kerja bulanan.', 'menunggu_konfirmasi', 'https://wa.me/6281234567004?text=Halo%20Bank%20Sampah%20Bersih%20Perca')
on conflict (id) do nothing;

insert into public.order_items (
  id, order_id, product_id, product_name_snapshot, batch_code_snapshot,
  unit_price_idr, quantity, subtotal_idr
)
values
  ('88888888-8888-4888-8888-888888888801', '77777777-7777-4777-8777-777777777701', '55555555-5555-4555-8555-555555555503', 'Lilin Aromaterapi Jelantah (Pandan & Cengkeh)', 'BATCH-KJN-2611-A', 35000, 2, 70000),
  ('88888888-8888-4888-8888-888888888802', '77777777-7777-4777-8777-777777777701', '55555555-5555-4555-8555-555555555506', 'Buku Jurnal Saku Kertas Daur Ulang', 'BATCH-KJN-2612-F', 28000, 1, 28000),
  ('88888888-8888-4888-8888-888888888803', '77777777-7777-4777-8777-777777777702', '55555555-5555-4555-8555-555555555501', 'Tas Anyaman Sachet Seri Pesisir', 'BATCH-WRD-2611-B', 65000, 1, 65000),
  ('88888888-8888-4888-8888-888888888804', '77777777-7777-4777-8777-777777777702', '55555555-5555-4555-8555-555555555508', 'Pouch Serbaguna Anyaman Sachet', 'BATCH-WRD-2611-B', 29000, 1, 29000),
  ('88888888-8888-4888-8888-888888888805', '77777777-7777-4777-8777-777777777703', '55555555-5555-4555-8555-555555555502', 'Totebag Patchwork Perca Batik Soga', 'BATCH-KDW-2611-D', 78000, 3, 234000)
on conflict (id) do nothing;
