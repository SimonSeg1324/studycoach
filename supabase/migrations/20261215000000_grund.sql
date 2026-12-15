-- Studycoach: konton, pass, framsteg, streak och elevkoder.
-- Körs en gång i Supabase (SQL Editor, eller `supabase db push`).
--
-- Säkerhetsmodell:
-- * Row Level Security (RLS) är på för alla tabeller.
-- * Inloggade elever får bara LÄSA sin egen profil och sina egna framsteg.
-- * Ingen elev får skriva direkt. Allt som ändrar data (framsteg, streak, pass, elevkoder) går via
--   API-routerna på Vercel, som använder service_role-nyckeln och anropar funktionerna längst ned.
--   Då kan ingen ge sig själv has_premium = true från webbläsaren.

-- ---------- tabeller ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  has_premium boolean not null default false,
  premium_expires_at timestamptz,
  stripe_customer_id text unique,
  unlocked_via_code text,
  current_streak integer not null default 0 check (current_streak >= 0),
  last_active_date date,
  renewal_reminder_sent boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.user_progress (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  course_id text not null,
  topic_id text not null,            -- 'omrade/moment', t.ex. 'algebra/monster'
  difficulty text not null check (difficulty in ('E', 'C', 'A')),
  solved_count integer not null default 0 check (solved_count >= 0),
  updated_at timestamptz not null default now(),
  unique (user_id, course_id, topic_id, difficulty)
);

create table public.student_codes (
  code text primary key check (code = upper(code) and length(code) between 4 and 40),
  is_active boolean not null default true,
  max_uses integer check (max_uses is null or max_uses > 0),   -- null = obegränsat
  used_count integer not null default 0 check (used_count >= 0),
  valid_months integer not null default 3 check (valid_months between 1 and 24),
  created_at timestamptz not null default now()
);

-- Vilka koder varje elev har löst in. Gör att samma kod aldrig kan användas två gånger av samma elev,
-- inte ens om eleven växlar mellan två koder för att förlänga passet.
create table public.code_redemptions (
  user_id uuid not null references public.profiles (id) on delete cascade,
  code text not null references public.student_codes (code),
  redeemed_at timestamptz not null default now(),
  primary key (user_id, code)
);

-- ---------- Row Level Security ----------
alter table public.profiles enable row level security;
alter table public.user_progress enable row level security;
alter table public.student_codes enable row level security;
alter table public.code_redemptions enable row level security;

create policy "Elever ser sin egen profil" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

create policy "Elever ser sina egna framsteg" on public.user_progress
  for select to authenticated using ((select auth.uid()) = user_id);

-- student_codes och code_redemptions har inga policys alls: bara servern kommer åt dem.
-- Extra lås utöver RLS: webbläsarens roller får inte skriva någonstans och inte se koderna.
revoke insert, update, delete, truncate on public.profiles, public.user_progress from anon, authenticated;
revoke all on public.student_codes, public.code_redemptions from anon, authenticated;

-- ---------- profil skapas automatiskt vid registrering ----------
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- rätt svar: framsteg + streak i en transaktion ----------
-- Streaken räknas i svensk tid: samma dag = oförändrad, dagen efter = +1, längre uppehåll = 1.
create function public.record_progress(p_user_id uuid, p_course_id text, p_topic_id text, p_difficulty text)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_today date := (now() at time zone 'Europe/Stockholm')::date;
  v_last date;
  v_streak integer;
  v_count integer;
begin
  if p_difficulty is null or p_difficulty not in ('E', 'C', 'A') then
    raise exception 'ogiltig nivå: %', p_difficulty;
  end if;

  select last_active_date, current_streak into v_last, v_streak
  from public.profiles where id = p_user_id
  for update;                                   -- låser raden så att två snabba svar inte krockar
  if not found then
    raise exception 'profil saknas för %', p_user_id;
  end if;

  v_streak := case
    when v_last is null then 1
    when v_last >= v_today then greatest(v_streak, 1)
    when v_last = v_today - 1 then v_streak + 1
    else 1
  end;

  update public.profiles
  set current_streak = v_streak, last_active_date = greatest(v_today, coalesce(v_last, v_today))
  where id = p_user_id;

  insert into public.user_progress as up (user_id, course_id, topic_id, difficulty, solved_count, updated_at)
  values (p_user_id, p_course_id, p_topic_id, p_difficulty, 1, now())
  on conflict (user_id, course_id, topic_id, difficulty)
  do update set solved_count = up.solved_count + 1, updated_at = now()
  returning solved_count into v_count;

  return json_build_object('current_streak', v_streak, 'last_active_date', v_today, 'solved_count', v_count);
end;
$$;

-- ---------- elevkod: kontrollera, räkna upp och ge pass i en transaktion ----------
create function public.redeem_student_code(p_user_id uuid, p_code text)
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

  -- now() + (valid_months || ' months')::interval. Har eleven redan ett längre pass behålls det.
  v_until := now() + (v_code.valid_months || ' months')::interval;
  if v_prof.has_premium and v_prof.premium_expires_at > v_until then
    v_until := v_prof.premium_expires_at;
  end if;

  update public.student_codes set used_count = used_count + 1 where code = v_norm;
  insert into public.code_redemptions (user_id, code) values (p_user_id, v_norm);
  update public.profiles
  set has_premium = true, premium_expires_at = v_until, unlocked_via_code = v_norm, renewal_reminder_sent = false
  where id = p_user_id;

  return json_build_object('ok', true, 'premium_expires_at', v_until, 'valid_months', v_code.valid_months);
end;
$$;

-- Funktionerna får bara anropas av servern (service_role), aldrig direkt från webbläsaren.
revoke execute on function public.record_progress(uuid, text, text, text) from public, anon, authenticated;
revoke execute on function public.redeem_student_code(uuid, text) from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
grant execute on function public.record_progress(uuid, text, text, text) to service_role;
grant execute on function public.redeem_student_code(uuid, text) to service_role;
