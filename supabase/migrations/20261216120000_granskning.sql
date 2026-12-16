-- Studycoach: åtgärder efter granskningen 16 dec 2026.
-- Körs en gång i Supabase (SQL Editor) EFTER de tidigare migreringarna.
--
-- 1. rate_limits + rate_limit_hit: hastighetsgräns per IP (nivåtestets rättning, lektionsbokningar, elevkoder).
-- 2. profiles.premium_source: varifrån det nuvarande passet kommer ('stripe' eller 'code'). Påminnelsen
--    "fyll på för 149 kr" skickas bara till dem som betalat.
-- 3. Återbetalningar: payments.payment_intent + refunded_at, refund_premium() drar av passets månader.
--    lesson_bookings får stripe_payment_intent, refunded_at och statusen 'refunded'.

-- ---------- 1. hastighetsgräns ----------
create table public.rate_limits (
  id bigint generated always as identity primary key,
  key text not null check (length(key) between 1 and 120),
  hit_at timestamptz not null default now()
);
create index rate_limits_key_time_idx on public.rate_limits (key, hit_at);
create index rate_limits_time_idx on public.rate_limits (hit_at);
alter table public.rate_limits enable row level security;
revoke all on public.rate_limits from anon, authenticated;   -- inga policys: bara servern

-- true = tillåtet (anropet räknas), false = gränsen nådd. Låset gör att samtidiga anrop räknas ett i taget.
create function public.rate_limit_hit(p_key text, p_window_seconds integer, p_max integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_antal integer;
begin
  if p_window_seconds is null or p_window_seconds < 1 or p_max is null or p_max < 1 then
    raise exception 'ogiltig gräns';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_key, 0));
  select count(*) into v_antal from public.rate_limits
  where key = p_key and hit_at > now() - make_interval(secs => p_window_seconds);
  if v_antal >= p_max then
    return false;
  end if;
  insert into public.rate_limits (key) values (p_key);
  -- städa ibland, så att tabellen inte växer
  if random() < 0.02 then
    delete from public.rate_limits where hit_at < now() - interval '1 day';
  end if;
  return true;
end;
$$;
revoke execute on function public.rate_limit_hit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, integer, integer) to service_role;

-- ---------- 2. varifrån passet kommer ----------
alter table public.profiles add column premium_source text check (premium_source in ('stripe', 'code'));
update public.profiles p set premium_source = case
  when exists (select 1 from public.payments x where x.user_id = p.id) then 'stripe'
  when p.unlocked_via_code is not null then 'code'
end
where p.has_premium;

-- Samma inlösning som förut, men premium_source = 'code' när koden faktiskt förlänger passet.
create or replace function public.redeem_student_code_inner(p_user_id uuid, p_code text)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_norm text := upper(btrim(coalesce(p_code, '')));
  v_code public.student_codes%rowtype;
  v_prof public.profiles%rowtype;
  v_until timestamptz;
  v_kalla text;
begin
  select * into v_code from public.student_codes where code = v_norm for update;
  if not found or not v_code.is_active then
    return json_build_object('ok', false, 'fel', 'ogiltig');
  end if;
  if v_code.max_uses is not null and v_code.used_count >= v_code.max_uses then
    return json_build_object('ok', false, 'fel', 'forbrukad');
  end if;

  select * into v_prof from public.profiles where id = p_user_id for update;
  if not found then
    return json_build_object('ok', false, 'fel', 'profil-saknas');
  end if;
  if exists (select 1 from public.code_redemptions where user_id = p_user_id and code = v_norm) then
    return json_build_object('ok', false, 'fel', 'redan-inlost');
  end if;

  v_until := now() + (v_code.valid_months || ' months')::interval;
  v_kalla := 'code';
  if v_prof.has_premium and v_prof.premium_expires_at > v_until then
    v_until := v_prof.premium_expires_at;   -- ett längre pass behålls, och då även dess källa
    v_kalla := v_prof.premium_source;
  end if;

  update public.student_codes set used_count = used_count + 1 where code = v_norm;
  insert into public.code_redemptions (user_id, code) values (p_user_id, v_norm);
  update public.profiles
  set has_premium = true, premium_expires_at = v_until, unlocked_via_code = v_norm, renewal_reminder_sent = false,
      premium_source = v_kalla
  where id = p_user_id;

  return json_build_object('ok', true, 'premium_expires_at', v_until, 'valid_months', v_code.valid_months);
end;
$$;
revoke execute on function public.redeem_student_code_inner(uuid, text) from public, anon, authenticated, service_role;

-- ---------- 3. betalningar: payment_intent och återbetalning ----------
alter table public.payments add column payment_intent text unique;
alter table public.payments add column refunded_at timestamptz;

drop function public.grant_premium(uuid, text, text, integer, text, integer);
create function public.grant_premium(
  p_user_id uuid, p_session_id text, p_customer_id text, p_amount integer, p_currency text, p_months integer default 3,
  p_payment_intent text default null)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_prof public.profiles%rowtype;
  v_rader integer;
  v_until timestamptz;
begin
  select * into v_prof from public.profiles where id = p_user_id for update;
  if not found then
    return json_build_object('ok', false, 'fel', 'profil-saknas');
  end if;

  insert into public.payments (stripe_session_id, user_id, amount, currency, months, payment_intent)
  values (p_session_id, p_user_id, p_amount, p_currency, p_months, p_payment_intent)
  on conflict (stripe_session_id) do nothing;
  get diagnostics v_rader = row_count;
  if v_rader = 0 then
    return json_build_object('ok', true, 'dubblett', true, 'premium_expires_at', v_prof.premium_expires_at);
  end if;

  v_until := greatest(coalesce(v_prof.premium_expires_at, now()), now()) + (p_months || ' months')::interval;
  update public.profiles
  set has_premium = true, premium_expires_at = v_until, renewal_reminder_sent = false, premium_source = 'stripe',
      stripe_customer_id = coalesce(p_customer_id, stripe_customer_id)
  where id = p_user_id;

  return json_build_object('ok', true, 'dubblett', false, 'premium_expires_at', v_until);
end;
$$;
revoke execute on function public.grant_premium(uuid, text, text, integer, text, integer, text) from public, anon, authenticated;
grant execute on function public.grant_premium(uuid, text, text, integer, text, integer, text) to service_role;

-- Hel återbetalning av ett pass: månaderna dras av från slutdatumet. Idempotent (refunded_at).
create function public.refund_premium(p_payment_intent text)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pay public.payments%rowtype;
  v_until timestamptz;
begin
  select * into v_pay from public.payments where payment_intent = p_payment_intent for update;
  if not found then
    return json_build_object('ok', false, 'fel', 'okand-betalning');
  end if;
  if v_pay.refunded_at is not null then
    return json_build_object('ok', true, 'dubblett', true, 'user_id', v_pay.user_id);
  end if;
  update public.payments set refunded_at = now() where stripe_session_id = v_pay.stripe_session_id;
  if v_pay.user_id is null then
    return json_build_object('ok', true, 'dubblett', false, 'user_id', null);
  end if;
  update public.profiles
  set premium_expires_at = premium_expires_at - (v_pay.months || ' months')::interval
  where id = v_pay.user_id and premium_expires_at is not null
  returning premium_expires_at into v_until;
  update public.profiles set has_premium = false where id = v_pay.user_id and premium_expires_at <= now();
  return json_build_object('ok', true, 'dubblett', false, 'user_id', v_pay.user_id, 'premium_expires_at', v_until);
end;
$$;
revoke execute on function public.refund_premium(text) from public, anon, authenticated;
grant execute on function public.refund_premium(text) to service_role;

alter table public.lesson_bookings add column stripe_payment_intent text unique;
alter table public.lesson_bookings add column refunded_at timestamptz;
alter table public.lesson_bookings drop constraint lesson_bookings_payment_status_check;
alter table public.lesson_bookings add constraint lesson_bookings_payment_status_check
  check (payment_status in ('pending', 'paid', 'refunded'));
