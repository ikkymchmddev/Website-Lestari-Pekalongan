-- ==============================================================================
-- Lestari Pekalongan (WLP) - Initial Database Schema & Row Level Security
-- Konsep: 1 Desa 1 Bank Sampah (Kabupaten Pekalongan)
-- Stack: Supabase PostgreSQL + Auth + Storage
-- ==============================================================================

-- 1. Extensions
create extension if not exists pgcrypto;

-- 2. Custom Enums
do $$ begin
  create type public.app_role as enum ('warga', 'pkk_desa', 'admin_kabupaten');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.waste_category as enum (
    'plastik',
    'kertas',
    'organik',
    'logam',
    'kaca',
    'tekstil',
    'minyak_jelantah',
    'elektronik'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.donation_status as enum (
    'diajukan',
    'dijemput',
    'ditimbang',
    'stok_olahan',
    'ditolak'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.pickup_method as enum ('jemput_pkk', 'antar_sendiri');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.order_status as enum (
    'menunggu_konfirmasi',
    'dikonfirmasi',
    'diproses',
    'selesai',
    'dibatalkan'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.batch_status as enum ('perencanaan', 'produksi', 'selesai');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.article_difficulty as enum ('mudah', 'menengah', 'lanjut');
exception when duplicate_object then null; end $$;

-- 3. Generic updated_at Trigger Function (unprivileged, invoker)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ==============================================================================
-- 4. Core Tables (9 tabel utama WLP)
-- ==============================================================================

-- 4.1 Desa / Kelurahan di Kabupaten Pekalongan
create table if not exists public.villages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  kecamatan text not null,
  kode_pos text,
  description text,
  population_estimate integer check (population_estimate is null or population_estimate >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 4.2 Bank Sampah Desa (UNIQUE village_id => 1 Desa 1 Bank Sampah)
create table if not exists public.waste_banks (
  id uuid primary key default gen_random_uuid(),
  village_id uuid not null unique references public.villages(id) on delete cascade,
  name text not null,
  address text not null,
  latitude numeric(9, 6),
  longitude numeric(9, 6),
  pic_name text not null,
  whatsapp_number text not null check (whatsapp_number ~ '^[0-9]{10,16}$'),
  operational_hours text not null default 'Senin - Sabtu, 08:00 - 15:00 WIB',
  is_active boolean not null default true,
  total_collected_kg numeric(12, 2) not null default 0 check (total_collected_kg >= 0),
  active_members integer not null default 0 check (active_members >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 4.3 Profil Pengguna & RBAC (terhubung ke auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text,
  phone text,
  address text,
  role public.app_role not null default 'warga',
  village_id uuid references public.villages(id) on delete set null,
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 4.4 Donasi & Setoran Sampah Warga
create table if not exists public.waste_donations (
  id uuid primary key default gen_random_uuid(),
  tracking_code text not null unique,
  donor_id uuid references public.profiles(id) on delete set null,
  donor_name text not null,
  donor_phone text not null,
  donor_address text not null,
  village_id uuid not null references public.villages(id) on delete restrict,
  waste_bank_id uuid not null references public.waste_banks(id) on delete restrict,
  waste_category public.waste_category not null,
  estimated_weight_kg numeric(10, 2) not null check (estimated_weight_kg > 0),
  actual_weight_kg numeric(10, 2) check (actual_weight_kg is null or actual_weight_kg >= 0),
  pickup_method public.pickup_method not null default 'jemput_pkk',
  preferred_date date,
  notes text,
  proof_image_url text,
  status public.donation_status not null default 'diajukan',
  status_notes text,
  verified_by uuid references public.profiles(id) on delete set null,
  verified_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 4.5 Artikel Edukasi Sampah (Pilah -> Olah -> Produk Bernilai Ekonomi)
create table if not exists public.education_articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title text not null,
  summary text not null,
  waste_category public.waste_category not null,
  difficulty_level public.article_difficulty not null default 'mudah',
  sorting_steps jsonb not null default '[]'::jsonb,
  processing_steps jsonb not null default '[]'::jsonb,
  output_product_idea text not null,
  estimated_value_per_kg integer not null default 0 check (estimated_value_per_kg >= 0),
  content_markdown text not null,
  cover_image_url text,
  author_id uuid references public.profiles(id) on delete set null,
  village_id uuid references public.villages(id) on delete set null,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 4.6 Batch Produksi Olahan PKK Desa
create table if not exists public.production_batches (
  id uuid primary key default gen_random_uuid(),
  batch_code text not null unique,
  village_id uuid not null references public.villages(id) on delete restrict,
  waste_bank_id uuid not null references public.waste_banks(id) on delete restrict,
  title text not null,
  waste_category public.waste_category not null,
  input_weight_kg numeric(10, 2) not null check (input_weight_kg > 0),
  output_quantity integer not null check (output_quantity >= 0),
  production_date date not null default current_date,
  notes text,
  status public.batch_status not null default 'perencanaan',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 4.7 Produk E-Commerce Daur Ulang
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  village_id uuid not null references public.villages(id) on delete restrict,
  waste_bank_id uuid not null references public.waste_banks(id) on delete restrict,
  production_batch_id uuid references public.production_batches(id) on delete set null,
  name text not null,
  waste_category public.waste_category not null,
  description text not null,
  price_idr integer not null check (price_idr > 0),
  stock integer not null default 0 check (stock >= 0),
  unit text not null default 'pcs',
  weight_gram integer not null default 250 check (weight_gram > 0),
  materials_used text not null,
  image_url text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 4.8 Pesanan E-Commerce (ringkasan & tautan checkout WhatsApp pengurus PKK)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  buyer_id uuid references public.profiles(id) on delete set null,
  buyer_name text not null,
  buyer_phone text not null,
  buyer_address text not null,
  village_id uuid not null references public.villages(id) on delete restrict,
  waste_bank_id uuid not null references public.waste_banks(id) on delete restrict,
  total_amount_idr integer not null check (total_amount_idr >= 0),
  notes text,
  status public.order_status not null default 'menunggu_konfirmasi',
  whatsapp_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 4.9 Detail Item Pesanan
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  product_name_snapshot text not null,
  batch_code_snapshot text,
  unit_price_idr integer not null check (unit_price_idr > 0),
  quantity integer not null check (quantity > 0),
  subtotal_idr integer not null check (subtotal_idr > 0),
  created_at timestamptz not null default timezone('utc', now())
);

-- ==============================================================================
-- 5. Indexes (FK + kolom filter RLS + pencarian umum)
-- ==============================================================================
create index if not exists idx_waste_banks_village_id on public.waste_banks(village_id);
create index if not exists idx_profiles_village_id on public.profiles(village_id);
create index if not exists idx_profiles_role on public.profiles(role);

create index if not exists idx_waste_donations_donor_id on public.waste_donations(donor_id);
create index if not exists idx_waste_donations_village_id on public.waste_donations(village_id);
create index if not exists idx_waste_donations_waste_bank_id on public.waste_donations(waste_bank_id);
create index if not exists idx_waste_donations_verified_by on public.waste_donations(verified_by);
create index if not exists idx_waste_donations_status on public.waste_donations(status);
create index if not exists idx_waste_donations_created_at on public.waste_donations(created_at desc);

create index if not exists idx_education_articles_category on public.education_articles(waste_category);
create index if not exists idx_education_articles_village_id on public.education_articles(village_id);
create index if not exists idx_education_articles_author_id on public.education_articles(author_id);
create index if not exists idx_education_articles_published on public.education_articles(is_published);

create index if not exists idx_production_batches_village_id on public.production_batches(village_id);
create index if not exists idx_production_batches_waste_bank_id on public.production_batches(waste_bank_id);
create index if not exists idx_production_batches_created_by on public.production_batches(created_by);

create index if not exists idx_products_village_id on public.products(village_id);
create index if not exists idx_products_waste_bank_id on public.products(waste_bank_id);
create index if not exists idx_products_batch_id on public.products(production_batch_id);
create index if not exists idx_products_category on public.products(waste_category);
create index if not exists idx_products_active_featured on public.products(is_active, is_featured);

create index if not exists idx_orders_buyer_id on public.orders(buyer_id);
create index if not exists idx_orders_village_id on public.orders(village_id);
create index if not exists idx_orders_waste_bank_id on public.orders(waste_bank_id);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_created_at on public.orders(created_at desc);

create index if not exists idx_order_items_order_id on public.order_items(order_id);
create index if not exists idx_order_items_product_id on public.order_items(product_id);

-- ==============================================================================
-- 6. Private Schema Helpers (menghindari rekursi RLS & aman dari paparan API)
-- ==============================================================================
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.current_app_role()
returns public.app_role
language sql
stable
security definer
set search_path = ''
as $$
  select p.role
  from public.profiles p
  where p.id = (select auth.uid())
  limit 1;
$$;

create or replace function private.current_village_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select p.village_id
  from public.profiles p
  where p.id = (select auth.uid())
  limit 1;
$$;

revoke execute on function private.current_app_role() from public, anon;
revoke execute on function private.current_village_id() from public, anon;
grant execute on function private.current_app_role() to authenticated;
grant execute on function private.current_village_id() to authenticated;

-- ==============================================================================
-- 7. Auth Profile Triggers & Privilege Guard
-- ==============================================================================
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Selalu tetapkan role awal sebagai 'warga' (abaikan klaim role dari metadata klien)
  insert into public.profiles (id, full_name, email, phone, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(coalesce(new.email, 'warga'), '@', 1)),
    new.email,
    nullif(trim(new.raw_user_meta_data ->> 'phone'), ''),
    'warga'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Cegah eskalasi peran mandiri melalui UPDATE profiles oleh pengguna biasa
create or replace function private.guard_profile_privilege_columns()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_role public.app_role;
begin
  -- Izinkan eksekusi dari service_role / SQL Editor (tanpa auth.uid())
  if (select auth.uid()) is null then
    return new;
  end if;

  select role into actor_role from public.profiles where id = (select auth.uid());

  if actor_role is distinct from 'admin_kabupaten' then
    if new.role is distinct from old.role then
      raise exception 'Hanya Admin Kabupaten yang dapat mengubah peran akun.';
    end if;
    if old.role = 'pkk_desa' and new.village_id is distinct from old.village_id then
      raise exception 'Pengurus PKK Desa tidak dapat memindahkan wilayah desa sendiri.';
    end if;
  end if;

  return new;
end;
$$;

revoke execute on function private.guard_profile_privilege_columns() from public, anon, authenticated;

drop trigger if exists trg_guard_profile_privileges on public.profiles;
create trigger trg_guard_profile_privileges
  before update on public.profiles
  for each row execute function private.guard_profile_privilege_columns();

-- Updated_at triggers
drop trigger if exists trg_villages_updated_at on public.villages;
create trigger trg_villages_updated_at before update on public.villages for each row execute function public.set_updated_at();

drop trigger if exists trg_waste_banks_updated_at on public.waste_banks;
create trigger trg_waste_banks_updated_at before update on public.waste_banks for each row execute function public.set_updated_at();

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();

drop trigger if exists trg_waste_donations_updated_at on public.waste_donations;
create trigger trg_waste_donations_updated_at before update on public.waste_donations for each row execute function public.set_updated_at();

drop trigger if exists trg_education_articles_updated_at on public.education_articles;
create trigger trg_education_articles_updated_at before update on public.education_articles for each row execute function public.set_updated_at();

drop trigger if exists trg_production_batches_updated_at on public.production_batches;
create trigger trg_production_batches_updated_at before update on public.production_batches for each row execute function public.set_updated_at();

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at before update on public.products for each row execute function public.set_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at before update on public.orders for each row execute function public.set_updated_at();

-- ==============================================================================
-- 8. Explicit Grants for Data API Roles
-- ==============================================================================
grant select on public.villages to anon, authenticated;
grant insert, update, delete on public.villages to authenticated;

grant select on public.waste_banks to anon, authenticated;
grant insert, update, delete on public.waste_banks to authenticated;

grant select, insert, update on public.profiles to authenticated;

grant select, insert, update, delete on public.waste_donations to authenticated;

grant select on public.education_articles to anon, authenticated;
grant insert, update, delete on public.education_articles to authenticated;

grant select on public.production_batches to anon, authenticated;
grant insert, update, delete on public.production_batches to authenticated;

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

grant select, insert, update, delete on public.orders to authenticated;
grant select, insert, delete on public.order_items to authenticated;

-- ==============================================================================
-- 9. Enable Row Level Security (RLS) pada SELURUH 9 tabel public
-- ==============================================================================
alter table public.villages enable row level security;
alter table public.waste_banks enable row level security;
alter table public.profiles enable row level security;
alter table public.waste_donations enable row level security;
alter table public.education_articles enable row level security;
alter table public.production_batches enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- 9.1 villages: publik baca, admin_kabupaten kelola
drop policy if exists "villages_public_select" on public.villages;
create policy "villages_public_select" on public.villages
  for select to anon, authenticated using (true);

drop policy if exists "villages_admin_insert" on public.villages;
create policy "villages_admin_insert" on public.villages
  for insert to authenticated
  with check ((select private.current_app_role()) = 'admin_kabupaten');

drop policy if exists "villages_admin_update" on public.villages;
create policy "villages_admin_update" on public.villages
  for update to authenticated
  using ((select private.current_app_role()) = 'admin_kabupaten')
  with check ((select private.current_app_role()) = 'admin_kabupaten');

drop policy if exists "villages_admin_delete" on public.villages;
create policy "villages_admin_delete" on public.villages
  for delete to authenticated
  using ((select private.current_app_role()) = 'admin_kabupaten');

-- 9.2 waste_banks: publik baca, pkk_desa update desanya sendiri, admin_kabupaten kelola semua
drop policy if exists "waste_banks_public_select" on public.waste_banks;
create policy "waste_banks_public_select" on public.waste_banks
  for select to anon, authenticated using (true);

drop policy if exists "waste_banks_admin_insert" on public.waste_banks;
create policy "waste_banks_admin_insert" on public.waste_banks
  for insert to authenticated
  with check ((select private.current_app_role()) = 'admin_kabupaten');

drop policy if exists "waste_banks_manage_update" on public.waste_banks;
create policy "waste_banks_manage_update" on public.waste_banks
  for update to authenticated
  using (
    (select private.current_app_role()) = 'admin_kabupaten'
    or (
      (select private.current_app_role()) = 'pkk_desa'
      and village_id = (select private.current_village_id())
    )
  )
  with check (
    (select private.current_app_role()) = 'admin_kabupaten'
    or (
      (select private.current_app_role()) = 'pkk_desa'
      and village_id = (select private.current_village_id())
    )
  );

drop policy if exists "waste_banks_admin_delete" on public.waste_banks;
create policy "waste_banks_admin_delete" on public.waste_banks
  for delete to authenticated
  using ((select private.current_app_role()) = 'admin_kabupaten');

-- 9.3 profiles: user baca/ubah miliknya, pkk_desa baca warga desanya, admin baca/ubah semua
drop policy if exists "profiles_select_scoped" on public.profiles;
create policy "profiles_select_scoped" on public.profiles
  for select to authenticated
  using (
    id = (select auth.uid())
    or (select private.current_app_role()) = 'admin_kabupaten'
    or (
      (select private.current_app_role()) = 'pkk_desa'
      and village_id = (select private.current_village_id())
    )
  );

drop policy if exists "profiles_insert_self" on public.profiles;
create policy "profiles_insert_self" on public.profiles
  for insert to authenticated
  with check (id = (select auth.uid()) and role = 'warga');

drop policy if exists "profiles_update_self_or_admin" on public.profiles;
create policy "profiles_update_self_or_admin" on public.profiles
  for update to authenticated
  using (
    id = (select auth.uid())
    or (select private.current_app_role()) = 'admin_kabupaten'
  )
  with check (
    id = (select auth.uid())
    or (select private.current_app_role()) = 'admin_kabupaten'
  );

-- 9.4 waste_donations: warga lihat/ajukan miliknya, pkk_desa kelola desanya, admin kelola semua
drop policy if exists "donations_select_scoped" on public.waste_donations;
create policy "donations_select_scoped" on public.waste_donations
  for select to authenticated
  using (
    donor_id = (select auth.uid())
    or (select private.current_app_role()) = 'admin_kabupaten'
    or (
      (select private.current_app_role()) = 'pkk_desa'
      and village_id = (select private.current_village_id())
    )
  );

drop policy if exists "donations_insert_authenticated" on public.waste_donations;
create policy "donations_insert_authenticated" on public.waste_donations
  for insert to authenticated
  with check (
    donor_id = (select auth.uid())
    and status = 'diajukan'
  );

drop policy if exists "donations_update_staff" on public.waste_donations;
create policy "donations_update_staff" on public.waste_donations
  for update to authenticated
  using (
    (select private.current_app_role()) = 'admin_kabupaten'
    or (
      (select private.current_app_role()) = 'pkk_desa'
      and village_id = (select private.current_village_id())
    )
  )
  with check (
    (select private.current_app_role()) = 'admin_kabupaten'
    or (
      (select private.current_app_role()) = 'pkk_desa'
      and village_id = (select private.current_village_id())
    )
  );

drop policy if exists "donations_delete_admin" on public.waste_donations;
create policy "donations_delete_admin" on public.waste_donations
  for delete to authenticated
  using ((select private.current_app_role()) = 'admin_kabupaten');

-- 9.5 education_articles: publik baca yang published, pkk_desa kelola desanya, admin kelola semua
drop policy if exists "education_select_public_or_staff" on public.education_articles;
create policy "education_select_public_or_staff" on public.education_articles
  for select to anon, authenticated
  using (
    is_published = true
    or (select private.current_app_role()) = 'admin_kabupaten'
    or (
      (select private.current_app_role()) = 'pkk_desa'
      and village_id = (select private.current_village_id())
    )
  );

drop policy if exists "education_insert_staff" on public.education_articles;
create policy "education_insert_staff" on public.education_articles
  for insert to authenticated
  with check (
    (select private.current_app_role()) = 'admin_kabupaten'
    or (
      (select private.current_app_role()) = 'pkk_desa'
      and village_id = (select private.current_village_id())
    )
  );

drop policy if exists "education_update_staff" on public.education_articles;
create policy "education_update_staff" on public.education_articles
  for update to authenticated
  using (
    (select private.current_app_role()) = 'admin_kabupaten'
    or (
      (select private.current_app_role()) = 'pkk_desa'
      and village_id = (select private.current_village_id())
    )
  )
  with check (
    (select private.current_app_role()) = 'admin_kabupaten'
    or (
      (select private.current_app_role()) = 'pkk_desa'
      and village_id = (select private.current_village_id())
    )
  );

drop policy if exists "education_delete_staff" on public.education_articles;
create policy "education_delete_staff" on public.education_articles
  for delete to authenticated
  using (
    (select private.current_app_role()) = 'admin_kabupaten'
    or (
      (select private.current_app_role()) = 'pkk_desa'
      and village_id = (select private.current_village_id())
    )
  );

-- 9.6 production_batches: publik baca (untuk transparansi badge batch produk), pkk_desa kelola desanya
drop policy if exists "batches_public_select" on public.production_batches;
create policy "batches_public_select" on public.production_batches
  for select to anon, authenticated using (true);

drop policy if exists "batches_insert_staff" on public.production_batches;
create policy "batches_insert_staff" on public.production_batches
  for insert to authenticated
  with check (
    (select private.current_app_role()) = 'admin_kabupaten'
    or (
      (select private.current_app_role()) = 'pkk_desa'
      and village_id = (select private.current_village_id())
    )
  );

drop policy if exists "batches_update_staff" on public.production_batches;
create policy "batches_update_staff" on public.production_batches
  for update to authenticated
  using (
    (select private.current_app_role()) = 'admin_kabupaten'
    or (
      (select private.current_app_role()) = 'pkk_desa'
      and village_id = (select private.current_village_id())
    )
  )
  with check (
    (select private.current_app_role()) = 'admin_kabupaten'
    or (
      (select private.current_app_role()) = 'pkk_desa'
      and village_id = (select private.current_village_id())
    )
  );

drop policy if exists "batches_delete_staff" on public.production_batches;
create policy "batches_delete_staff" on public.production_batches
  for delete to authenticated
  using (
    (select private.current_app_role()) = 'admin_kabupaten'
    or (
      (select private.current_app_role()) = 'pkk_desa'
      and village_id = (select private.current_village_id())
    )
  );

-- 9.7 products: publik baca produk aktif, pkk_desa kelola desanya, admin kelola semua
drop policy if exists "products_select_public_or_staff" on public.products;
create policy "products_select_public_or_staff" on public.products
  for select to anon, authenticated
  using (
    is_active = true
    or (select private.current_app_role()) = 'admin_kabupaten'
    or (
      (select private.current_app_role()) = 'pkk_desa'
      and village_id = (select private.current_village_id())
    )
  );

drop policy if exists "products_insert_staff" on public.products;
create policy "products_insert_staff" on public.products
  for insert to authenticated
  with check (
    (select private.current_app_role()) = 'admin_kabupaten'
    or (
      (select private.current_app_role()) = 'pkk_desa'
      and village_id = (select private.current_village_id())
    )
  );

drop policy if exists "products_update_staff" on public.products;
create policy "products_update_staff" on public.products
  for update to authenticated
  using (
    (select private.current_app_role()) = 'admin_kabupaten'
    or (
      (select private.current_app_role()) = 'pkk_desa'
      and village_id = (select private.current_village_id())
    )
  )
  with check (
    (select private.current_app_role()) = 'admin_kabupaten'
    or (
      (select private.current_app_role()) = 'pkk_desa'
      and village_id = (select private.current_village_id())
    )
  );

drop policy if exists "products_delete_staff" on public.products;
create policy "products_delete_staff" on public.products
  for delete to authenticated
  using (
    (select private.current_app_role()) = 'admin_kabupaten'
    or (
      (select private.current_app_role()) = 'pkk_desa'
      and village_id = (select private.current_village_id())
    )
  );

-- 9.8 orders: pembeli baca miliknya, pkk_desa baca/update desanya, admin kelola semua
-- Catatan: checkout guest & perhitungan harga server-side dilakukan lewat Route Handler /api/orders
drop policy if exists "orders_select_scoped" on public.orders;
create policy "orders_select_scoped" on public.orders
  for select to authenticated
  using (
    buyer_id = (select auth.uid())
    or (select private.current_app_role()) = 'admin_kabupaten'
    or (
      (select private.current_app_role()) = 'pkk_desa'
      and village_id = (select private.current_village_id())
    )
  );

drop policy if exists "orders_insert_authenticated" on public.orders;
create policy "orders_insert_authenticated" on public.orders
  for insert to authenticated
  with check (buyer_id = (select auth.uid()));

drop policy if exists "orders_update_staff" on public.orders;
create policy "orders_update_staff" on public.orders
  for update to authenticated
  using (
    (select private.current_app_role()) = 'admin_kabupaten'
    or (
      (select private.current_app_role()) = 'pkk_desa'
      and village_id = (select private.current_village_id())
    )
  )
  with check (
    (select private.current_app_role()) = 'admin_kabupaten'
    or (
      (select private.current_app_role()) = 'pkk_desa'
      and village_id = (select private.current_village_id())
    )
  );

-- 9.9 order_items: ikuti akses order induknya
drop policy if exists "order_items_select_scoped" on public.order_items;
create policy "order_items_select_scoped" on public.order_items
  for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and (
          o.buyer_id = (select auth.uid())
          or (select private.current_app_role()) = 'admin_kabupaten'
          or (
            (select private.current_app_role()) = 'pkk_desa'
            and o.village_id = (select private.current_village_id())
          )
        )
    )
  );

drop policy if exists "order_items_insert_authenticated" on public.order_items;
create policy "order_items_insert_authenticated" on public.order_items
  for insert to authenticated
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and o.buyer_id = (select auth.uid())
    )
  );

-- ==============================================================================
-- 10. View Ringkasan Statistik Desa (security_invoker = true agar ikuti RLS)
-- ==============================================================================
create or replace view public.village_impact_summary
with (security_invoker = true) as
select
  v.id as village_id,
  v.slug as village_slug,
  v.name as village_name,
  v.kecamatan,
  wb.id as waste_bank_id,
  wb.name as waste_bank_name,
  wb.total_collected_kg,
  wb.active_members,
  wb.is_active,
  count(distinct p.id) filter (where p.is_active = true) as active_products_count,
  count(distinct b.id) as production_batches_count
from public.villages v
left join public.waste_banks wb on wb.village_id = v.id
left join public.products p on p.village_id = v.id
left join public.production_batches b on b.village_id = v.id
group by v.id, v.slug, v.name, v.kecamatan, wb.id, wb.name, wb.total_collected_kg, wb.active_members, wb.is_active;

grant select on public.village_impact_summary to anon, authenticated;

-- ==============================================================================
-- 11. Supabase Storage Buckets & RLS Policies
-- ==============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('education-media', 'education-media', true, 4194304, array['image/jpeg', 'image/png', 'image/webp']),
  ('product-media', 'product-media', true, 4194304, array['image/jpeg', 'image/png', 'image/webp']),
  ('donation-proofs', 'donation-proofs', false, 4194304, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- education-media (public read; upload/update/delete oleh pkk_desa pada foldernya atau admin_kabupaten)
drop policy if exists "education_media_public_read" on storage.objects;
create policy "education_media_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'education-media');

drop policy if exists "education_media_staff_insert" on storage.objects;
create policy "education_media_staff_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'education-media'
    and (
      (select private.current_app_role()) = 'admin_kabupaten'
      or (
        (select private.current_app_role()) = 'pkk_desa'
        and (storage.foldername(name))[1] = (select private.current_village_id()::text)
      )
    )
  );

drop policy if exists "education_media_staff_update" on storage.objects;
create policy "education_media_staff_update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'education-media'
    and (
      (select private.current_app_role()) = 'admin_kabupaten'
      or (
        (select private.current_app_role()) = 'pkk_desa'
        and (storage.foldername(name))[1] = (select private.current_village_id()::text)
      )
    )
  )
  with check (
    bucket_id = 'education-media'
    and (
      (select private.current_app_role()) = 'admin_kabupaten'
      or (
        (select private.current_app_role()) = 'pkk_desa'
        and (storage.foldername(name))[1] = (select private.current_village_id()::text)
      )
    )
  );

drop policy if exists "education_media_staff_delete" on storage.objects;
create policy "education_media_staff_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'education-media'
    and (
      (select private.current_app_role()) = 'admin_kabupaten'
      or (
        (select private.current_app_role()) = 'pkk_desa'
        and (storage.foldername(name))[1] = (select private.current_village_id()::text)
      )
    )
  );

-- product-media (public read; upload/update/delete oleh pkk_desa folder desanya atau admin_kabupaten)
drop policy if exists "product_media_public_read" on storage.objects;
create policy "product_media_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'product-media');

drop policy if exists "product_media_staff_insert" on storage.objects;
create policy "product_media_staff_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'product-media'
    and (
      (select private.current_app_role()) = 'admin_kabupaten'
      or (
        (select private.current_app_role()) = 'pkk_desa'
        and (storage.foldername(name))[1] = (select private.current_village_id()::text)
      )
    )
  );

drop policy if exists "product_media_staff_update" on storage.objects;
create policy "product_media_staff_update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'product-media'
    and (
      (select private.current_app_role()) = 'admin_kabupaten'
      or (
        (select private.current_app_role()) = 'pkk_desa'
        and (storage.foldername(name))[1] = (select private.current_village_id()::text)
      )
    )
  )
  with check (
    bucket_id = 'product-media'
    and (
      (select private.current_app_role()) = 'admin_kabupaten'
      or (
        (select private.current_app_role()) = 'pkk_desa'
        and (storage.foldername(name))[1] = (select private.current_village_id()::text)
      )
    )
  );

drop policy if exists "product_media_staff_delete" on storage.objects;
create policy "product_media_staff_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'product-media'
    and (
      (select private.current_app_role()) = 'admin_kabupaten'
      or (
        (select private.current_app_role()) = 'pkk_desa'
        and (storage.foldername(name))[1] = (select private.current_village_id()::text)
      )
    )
  );

-- donation-proofs (PRIVATE bucket; user upload/baca foldernya sendiri, pkk_desa/admin baca via server signed URL)
drop policy if exists "donation_proofs_select_scoped" on storage.objects;
create policy "donation_proofs_select_scoped" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'donation-proofs'
    and (
      (storage.foldername(name))[1] = (select auth.uid()::text)
      or (select private.current_app_role()) = 'admin_kabupaten'
      or (
        (select private.current_app_role()) = 'pkk_desa'
        and (storage.foldername(name))[2] = (select private.current_village_id()::text)
      )
    )
  );

drop policy if exists "donation_proofs_user_insert" on storage.objects;
create policy "donation_proofs_user_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'donation-proofs'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

drop policy if exists "donation_proofs_user_update" on storage.objects;
create policy "donation_proofs_user_update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'donation-proofs'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  )
  with check (
    bucket_id = 'donation-proofs'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );
