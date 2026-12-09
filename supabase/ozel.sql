-- RAGNAR ÖZEL ÖZELLİK KAPISI (Supabase SQL Editor'da bir kez çalıştır)
-- Açık olan cihazlar: ESPN verisi, Takımım, İstatistikler, Stadyuma giriş, Tahmin ligi, şehir kameraları.
-- Listede olmayan cihazlarda hepsi kapalıdır.

create table if not exists public.ragnar_pro(
  device text primary key,
  not_   text,
  eklendi timestamptz not null default now()
);
alter table public.ragnar_pro enable row level security;

create or replace function public.ragnar_pro_get(p_device text)
returns boolean language sql security definer set search_path = public as $$
  select exists(select 1 from public.ragnar_pro where device = upper(trim(p_device)));
$$;
revoke all on function public.ragnar_pro_get(text) from public;
grant execute on function public.ragnar_pro_get(text) to anon, authenticated;

-- Cihaz eklemek / çıkarmak:
-- insert into ragnar_pro(device, not_) values ('1LDQ1Y','Samsung TV (Uraz)'),('3E8ZIR','LG TV (Uraz)');
-- delete from ragnar_pro where device = 'XXXXXX';

-- ===== OpenSubtitles anahtarı (kodda durmaz; yalnız ragnar_pro listesindeki cihaza verilir) =====
create table if not exists public.ragnar_secret(
  name text primary key,
  val  text not null
);
alter table public.ragnar_secret enable row level security;

create or replace function public.ragnar_os_key(p_device text)
returns text language sql security definer set search_path = public as $$
  select s.val from public.ragnar_secret s
  where s.name = 'opensubtitles'
    and exists(select 1 from public.ragnar_pro p where p.device = upper(trim(p_device)));
$$;
revoke all on function public.ragnar_os_key(text) from public;
grant execute on function public.ragnar_os_key(text) to anon, authenticated;

-- YENİ anahtarı buraya yaz (eskisini opensubtitles.com'dan yenile; eskisi repo geçmişinde duruyor):
-- insert into ragnar_secret(name, val) values ('opensubtitles', 'YENI_ANAHTAR')
--   on conflict (name) do update set val = excluded.val;
