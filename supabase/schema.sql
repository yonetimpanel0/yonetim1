-- ETİC sitesi: veritabanı + görsel deposu kurulumu.
-- Supabase panelinde  SQL Editor -> New query  içine yapıştırıp "Run" deyin.
-- Birden fazla çalıştırmak güvenlidir (mevcut verilerinizi silmez).

-- 1) Tablolar ----------------------------------------------------------------
create table if not exists public.site_settings (
  id int primary key default 1
);
alter table public.site_settings
  add column if not exists site_title text default 'ETİC',
  add column if not exists about_text text default '',
  add column if not exists mission_text text default '',
  add column if not exists vision_text text default '',
  add column if not exists whatsapp_number text default '',
  add column if not exists instagram_username text default '',
  add column if not exists address_text text default '',
  add column if not exists updated_at timestamptz default now();
insert into public.site_settings (id) values (1) on conflict (id) do nothing;

create table if not exists public.hero_slides (
  id uuid primary key default gen_random_uuid()
);
alter table public.hero_slides
  add column if not exists image_url text,
  add column if not exists caption text default '',
  add column if not exists created_at timestamptz default now();

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid()
);
alter table public.projects
  add column if not exists title text,
  add column if not exists description text default '',
  add column if not exists images text[] default '{}',
  add column if not exists status text default 'bitti',
  add column if not exists created_at timestamptz default now();

-- 2) Güvenlik ----------------------------------------------------------------
-- Site artık veriye YALNIZCA sunucudan (service_role anahtarıyla) erişir.
-- Tarayıcıdaki herkese açık (anon) anahtarın tablolara erişimi tamamen kapatılır;
-- böylece ziyaretçiler veritabanını okuyup değiştiremez.
alter table public.site_settings enable row level security;
alter table public.hero_slides   enable row level security;
alter table public.projects      enable row level security;

do $$
declare r record;
begin
  -- Eski sürümden kalan, herkese yazma izni veren politikaları kaldır.
  for r in select policyname, tablename from pg_policies
           where schemaname = 'public'
             and tablename in ('site_settings', 'hero_slides', 'projects')
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
  -- Depodaki eski "herkes yükleyebilir" politikaları (izin yoksa atlanır, kurulum bozulmaz).
  begin
    for r in select policyname from pg_policies
             where schemaname = 'storage' and tablename = 'objects'
               and (coalesce(qual, '') || coalesce(with_check, '')) like '%site-images%'
    loop
      execute format('drop policy %I on storage.objects', r.policyname);
    end loop;
  exception when others then
    raise notice 'Depo politikaları otomatik temizlenemedi: % (Storage > Policies bölümünden elle silebilirsiniz)', sqlerrm;
  end;
end $$;

-- 3) Görsel deposu -------------------------------------------------------------
-- Herkese açık okuma (görseller sitede görünsün); yükleme/silme yalnızca sunucudan.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-images', 'site-images', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update
  set public = true,
      file_size_limit = 5242880,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
