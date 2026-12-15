-- Studycoach: gräns för antal felaktiga elevkodsförsök (skydd mot att gissa koder).
-- Körs en gång i Supabase (SQL Editor) EFTER de tidigare migreringarna.
--
-- Högst 5 felaktiga försök per elev på 15 minuter. Därefter svarar funktionen 'for-manga-forsok' tills det
-- äldsta försöket är mer än 15 minuter gammalt. Lyckade inlösningar räknas inte.

create table public.code_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  attempted_at timestamptz not null default now()
);
create index code_attempts_user_time_idx on public.code_attempts (user_id, attempted_at);
alter table public.code_attempts enable row level security;
revoke all on public.code_attempts from anon, authenticated;   -- inga policys: bara servern

-- Den gamla funktionen gör själva inlösningen; den nya runt omkring räknar försöken.
alter function public.redeem_student_code(uuid, text) rename to redeem_student_code_inner;
revoke execute on function public.redeem_student_code_inner(uuid, text) from public, anon, authenticated, service_role;

create function public.redeem_student_code(p_user_id uuid, p_code text)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_fel integer;
  v_svar json;
begin
  -- lås elevens rad, så att två samtidiga försök räknas ett i taget
  perform 1 from public.profiles where id = p_user_id for update;
  if not found then
    return json_build_object('ok', false, 'fel', 'profil-saknas');
  end if;

  select count(*) into v_fel from public.code_attempts
  where user_id = p_user_id and attempted_at > now() - interval '15 minutes';
  if v_fel >= 5 then
    return json_build_object('ok', false, 'fel', 'for-manga-forsok');
  end if;

  v_svar := public.redeem_student_code_inner(p_user_id, p_code);
  if not coalesce((v_svar ->> 'ok')::boolean, false) then
    insert into public.code_attempts (user_id) values (p_user_id);
  end if;
  -- städa gamla försök så att tabellen inte växer
  delete from public.code_attempts where user_id = p_user_id and attempted_at < now() - interval '1 day';
  return v_svar;
end;
$$;

revoke execute on function public.redeem_student_code(uuid, text) from public, anon, authenticated;
grant execute on function public.redeem_student_code(uuid, text) to service_role;
