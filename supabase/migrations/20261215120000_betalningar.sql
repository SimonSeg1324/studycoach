-- Studycoach del 2: betalningar (Stripe).
-- Körs en gång i Supabase (SQL Editor) EFTER grund-migrationen.
--
-- payments = kvittolistan. Stripe-sessionens id är primärnyckel, så samma betalning kan aldrig ge pass två gånger,
-- även om Stripe skickar samma webhook flera gånger (det är tillåtet för Stripe att göra).

create table public.payments (
  stripe_session_id text primary key,
  user_id uuid references public.profiles (id) on delete set null,
  amount integer not null check (amount >= 0),      -- i ören, 14900 = 149 kr
  currency text not null,
  months integer not null check (months between 1 and 24),
  created_at timestamptz not null default now()
);
alter table public.payments enable row level security;
revoke all on public.payments from anon, authenticated;   -- inga policys: bara servern kommer åt tabellen

create function public.grant_premium(
  p_user_id uuid, p_session_id text, p_customer_id text, p_amount integer, p_currency text, p_months integer default 3)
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
  select * into v_prof from public.profiles where id = p_user_id for update;   -- samma lås som elevkoder
  if not found then
    return json_build_object('ok', false, 'fel', 'profil-saknas');
  end if;

  insert into public.payments (stripe_session_id, user_id, amount, currency, months)
  values (p_session_id, p_user_id, p_amount, p_currency, p_months)
  on conflict (stripe_session_id) do nothing;
  get diagnostics v_rader = row_count;
  if v_rader = 0 then   -- betalningen är redan registrerad: förläng inte en gång till
    return json_build_object('ok', true, 'dubblett', true, 'premium_expires_at', v_prof.premium_expires_at);
  end if;

  -- Fyller man på före utgång läggs 3 månader på slutdatumet, annars börjar de räknas från nu.
  v_until := greatest(coalesce(v_prof.premium_expires_at, now()), now()) + (p_months || ' months')::interval;
  update public.profiles
  set has_premium = true, premium_expires_at = v_until, renewal_reminder_sent = false,
      stripe_customer_id = coalesce(p_customer_id, stripe_customer_id)
  where id = p_user_id;

  return json_build_object('ok', true, 'dubblett', false, 'premium_expires_at', v_until);
end;
$$;

revoke execute on function public.grant_premium(uuid, text, text, integer, text, integer) from public, anon, authenticated;
grant execute on function public.grant_premium(uuid, text, text, integer, text, integer) to service_role;
