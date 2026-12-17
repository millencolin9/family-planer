-- HINWEIS: Seit der Umstellung auf Google Kalender nicht mehr genutzt (Tabellen existieren noch in Supabase).
-- Familienkalender. Zugriff nur für angemeldete Personen, deren Adresse in allowed_emails steht (siehe 0002).

create or replace function public.is_family()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from allowed_emails where email = lower(auth.jwt()->>'email'));
$$;
revoke execute on function public.is_family() from anon, public;
grant execute on function public.is_family() to authenticated;

create table if not exists public.members (
  id serial primary key,
  name text not null unique,
  color text,
  sort int not null default 0
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 200),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  all_day boolean not null default false,
  member_ids int[] not null default '{}',
  note text check (length(note) <= 500),
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create index if not exists events_range on public.events (starts_at, ends_at);

alter table public.members enable row level security;
alter table public.events enable row level security;

drop policy if exists "family reads members" on public.members;
create policy "family reads members" on public.members for select to authenticated using (public.is_family());
drop policy if exists "family manages events" on public.events;
create policy "family manages events" on public.events for all to authenticated
  using (public.is_family()) with check (public.is_family());

grant select on public.members to authenticated;
grant select, insert, update, delete on public.events to authenticated;
grant usage, select on sequence public.members_id_seq to authenticated;

-- Familienmitglieder (Namen nur in Supabase pflegen):
-- insert into public.members (name, sort) values ('Name', 1), ...;
