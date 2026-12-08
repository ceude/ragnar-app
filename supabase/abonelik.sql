-- =====================================================================
-- RAGNAR ABONELİK ALTYAPISI  (Supabase SQL Editor'da bir kez çalıştır)
-- =====================================================================
-- Kimlik: TV'deki cihaz kodu (Ayarlar > "Cihaz kodu", ör. 1LDQ1Y).
--
-- Akış
--  1) TV açılışta  ragnar_sub_get(p_device)        -> bitiş tarihi
--       Kaydı yoksa now() + 999 gün ile açılır (geçiş dönemi).
--  2) TV "Aboneliğimi yenile" / süresi dolunca
--       ragnar_pay_code_new(p_device, p_code)         -> kodun kalan saniyesi (3600), çakışırsa 0
--       QR: https://cudlabs.com/ragnar/payment/?c=<6 hane>
--  3) Site (cudlabs.com/ragnar/payment)
--       ragnar_pay_code_info(p_code)                  -> {ok, kalan_sn, bitis, yeni_bitis}
--       ok=false ise "kod bulunamadı / süresi doldu"; sayaç kalan_sn ile.
--       Ödeme başlatılırken kod ödeme sağlayıcısına metadata olarak verilir.
--  4) Ödeme onayı (YALNIZ sunucu: Stripe webhook / Edge Function, service_role anahtarıyla)
--       ragnar_sub_extend(p_code, p_ref)              -> yeni bitiş
--       bitiş = greatest(bitiş, now()) + 1 yıl
--         - süresi bitmemişse ya da son günse: mevcut bitişe 1 yıl
--         - bitmişse: bugüne 1 yıl
--       p_ref (ödeme/oturum kimliği) tekildir: aynı webhook iki kez gelirse ikinci kez eklemez.
--       Kod 60 dk geçerli ama ödeme onayı kod oluşturulduktan sonraki 24 saat içinde kabul edilir
--       (ödeme sırasında süre dolarsa para boşa gitmesin).
--  5) TV ödeme ekranı açıkken ~8 sn'de bir ragnar_sub_get ile bitişi yokluyor; uzayınca ekran kapanır.
--
-- anon anahtar yalnız 1-3'ü çağırabilir; tablolar doğrudan okunamaz (RLS açık, politika yok).
-- =====================================================================

create table if not exists public.ragnar_sub(
  device     text primary key,
  bitis      timestamptz not null,
  olusturma  timestamptz not null default now(),
  guncelleme timestamptz not null default now()
);

create table if not exists public.ragnar_pay_code(
  code       text primary key,
  device     text not null,
  olusturma  timestamptz not null default now(),
  son        timestamptz not null,
  kullanildi timestamptz
);
create index if not exists ragnar_pay_code_device on public.ragnar_pay_code(device);

create table if not exists public.ragnar_sub_log(
  id     bigserial primary key,
  device text not null,
  code   text,
  ref    text unique,
  eski   timestamptz,
  yeni   timestamptz not null,
  zaman  timestamptz not null default now()
);

alter table public.ragnar_sub      enable row level security;
alter table public.ragnar_pay_code enable row level security;
alter table public.ragnar_sub_log  enable row level security;

-- 1) TV: bitiş tarihini oku, kayıt yoksa 999 günle başlat
create or replace function public.ragnar_sub_get(p_device text)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare v timestamptz;
begin
  if p_device is null or length(p_device) < 4 or length(p_device) > 32 then return null; end if;
  insert into ragnar_sub(device, bitis) values (p_device, now() + interval '999 days')
    on conflict (device) do nothing;
  select bitis into v from ragnar_sub where device = p_device;
  return v;
end $$;

-- 2) TV: 60 dakikalık ödeme kodu (6 hane). Çakışırsa 0 döner, TV başka kod dener.
create or replace function public.ragnar_pay_code_new(p_device text, p_code text)
returns integer language plpgsql security definer set search_path = public as $$
begin
  if p_code !~ '^[0-9]{6}$' or p_device is null or length(p_device) < 4 then return 0; end if;
  perform ragnar_sub_get(p_device);
  -- 24 saatten eski kodları temizle (onay penceresi bitti)
  delete from ragnar_pay_code where olusturma < now() - interval '24 hours';
  -- aynı cihazın eski geçerli kodlarını kapat (TV'de tek kod görünür)
  update ragnar_pay_code set son = least(son, now()) where device = p_device and son > now();
  insert into ragnar_pay_code(code, device, son) values (p_code, p_device, now() + interval '60 minutes')
    on conflict (code) do nothing;
  if not found then return 0; end if;
  return 3600;
end $$;

-- 3) Site: kod geçerli mi, sayaç, şimdiki ve ödeme sonrası bitiş
create or replace function public.ragnar_pay_code_info(p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare c ragnar_pay_code; b timestamptz;
begin
  select * into c from ragnar_pay_code where code = regexp_replace(coalesce(p_code,''), '\D', '', 'g');
  if not found or c.son <= now() or c.kullanildi is not null then
    return json_build_object('ok', false, 'kullanildi', coalesce(c.kullanildi is not null, false));
  end if;
  select bitis into b from ragnar_sub where device = c.device;
  return json_build_object(
    'ok', true,
    'kalan_sn', greatest(0, floor(extract(epoch from (c.son - now()))))::int,
    'bitis', b,
    'yeni_bitis', greatest(coalesce(b, now()), now()) + interval '1 year');
end $$;

-- 4) Ödeme onayı: YALNIZ service_role (webhook). 1 yıl ekler, idempotent.
create or replace function public.ragnar_sub_extend(p_code text, p_ref text)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare c ragnar_pay_code; eski timestamptz; yeni timestamptz;
begin
  if p_ref is not null then
    select l.yeni into yeni from ragnar_sub_log l where l.ref = p_ref;
    if found then return yeni; end if;
  end if;
  select * into c from ragnar_pay_code where code = p_code for update;
  if not found or c.olusturma < now() - interval '24 hours' then
    raise exception 'ragnar: kod yok ya da onay süresi geçti (%)', p_code;
  end if;
  insert into ragnar_sub(device, bitis) values (c.device, now()) on conflict (device) do nothing;
  select bitis into eski from ragnar_sub where device = c.device for update;
  yeni := greatest(eski, now()) + interval '1 year';
  update ragnar_sub set bitis = yeni, guncelleme = now() where device = c.device;
  update ragnar_pay_code set kullanildi = now(), son = least(son, now()) where code = c.code;
  insert into ragnar_sub_log(device, code, ref, eski, yeni) values (c.device, c.code, p_ref, eski, yeni);
  return yeni;
end $$;

revoke all on function public.ragnar_sub_get(text)             from public;
revoke all on function public.ragnar_pay_code_new(text, text)  from public;
revoke all on function public.ragnar_pay_code_info(text)       from public;
revoke all on function public.ragnar_sub_extend(text, text)    from public, anon, authenticated;
grant execute on function public.ragnar_sub_get(text)            to anon, authenticated;
grant execute on function public.ragnar_pay_code_new(text, text) to anon, authenticated;
grant execute on function public.ragnar_pay_code_info(text)      to anon, authenticated;
grant execute on function public.ragnar_sub_extend(text, text)   to service_role;

-- Test (SQL Editor'dan, ödeme olmadan): bir cihaza 1 yıl ekle
--   select ragnar_pay_code_new('1LDQ1Y','123456');  select ragnar_sub_extend('123456','test-1');
-- Süresi dolmuş ekranı denemek için:
--   update ragnar_sub set bitis = now() - interval '1 day' where device = '1LDQ1Y';
