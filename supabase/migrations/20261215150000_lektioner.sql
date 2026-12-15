-- Studycoach del 3: betalda privatlektioner.
-- Körs en gång i Supabase (SQL Editor) EFTER de två tidigare migreringarna.
--
-- Bokningen skapas av servern (status 'pending') innan eleven skickas till Stripe. Stripes webhook sätter 'paid'.
-- Gäster (utan konto) kan boka; då är user_id tom. Inloggade elever kan LÄSA sina egna bokningar, ingen kan skriva.

create table public.lesson_bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  customer_name text not null check (length(customer_name) between 2 and 120),
  customer_email text not null check (length(customer_email) between 5 and 254 and position('@' in customer_email) > 1),
  customer_phone text not null check (length(customer_phone) between 7 and 40),
  course_level text not null check (length(course_level) between 2 and 80),
  meeting_place text not null default 'digitalt' check (meeting_place in ('digitalt', 'goteborg')),
  package_type text not null check (package_type ~ '^[a-z0-9_]{1,30}$'),   -- t.ex. 'single', 'pack_6', 'pack_10'
  lessons_total integer not null check (lessons_total between 1 and 50),
  preferred_time text not null check (length(preferred_time) between 2 and 300),
  notes text check (notes is null or length(notes) <= 1000),
  amount_sek integer not null check (amount_sek > 0),
  stripe_session_id text unique,
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid')),
  paid_at timestamptz,
  customer_email_sent boolean not null default false,   -- bekräftelsen till kunden
  owner_email_sent boolean not null default false,      -- notisen till Simon
  created_at timestamptz not null default now()
);
create index lesson_bookings_user_idx on public.lesson_bookings (user_id);

alter table public.lesson_bookings enable row level security;
create policy "Elever ser sina egna lektionsbokningar" on public.lesson_bookings
  for select to authenticated using ((select auth.uid()) = user_id);
-- Extra lås utöver RLS: webbläsarens roller får aldrig skriva.
revoke insert, update, delete, truncate on public.lesson_bookings from anon, authenticated;
