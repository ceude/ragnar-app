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
