-- Rollen (admin / eltern / kind), persönliche Einstellungen, eigene Links und App-Einstellungen (z. B. Wetter).

alter table public.allowed_emails add column if not exists role text not null default 'eltern' check (role in ('admin','eltern','kind'));
alter table public.allowed_emails add column if not exists member_id int references public.members(id) on delete set null;

create or replace function public.my_role()
returns text language sql stable security definer set search_path = public as $$
  select role from allowed_emails where email = lower(auth.jwt()->>'email');
$$;
create or replace function public.is_adult()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() in ('admin','eltern'), false);
$$;
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() = 'admin', false);
$$;
create or replace function public.my_member_id()
returns int language sql stable security definer set search_path = public as $$
  select member_id from allowed_emails where email = lower(auth.jwt()->>'email');
$$;
revoke execute on function public.my_role(), public.is_adult(), public.is_admin(), public.my_member_id() from anon, public;
grant execute on function public.my_role(), public.is_adult(), public.is_admin(), public.my_member_id() to authenticated;

create table if not exists public.settings (k text primary key, v text not null);
create table if not exists public.links (
  id bigserial primary key,
  label text not null check (length(label) between 1 and 40),
  url text not null check (url like 'https://%' and length(url) <= 300)
);
create table if not exists public.prefs (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  k text not null,
  v jsonb not null,
  primary key (user_id, k)
);
alter table public.settings enable row level security;
alter table public.links enable row level security;
alter table public.prefs enable row level security;
revoke all on public.settings, public.links, public.prefs from anon;
grant select, insert, update, delete on public.settings, public.links, public.prefs, public.allowed_emails, public.members to authenticated;

-- Familie & Zugänge: alle aus der Familie lesen, nur Admin ändert
drop policy if exists "family reads allowlist" on public.allowed_emails;
create policy "family reads allowlist" on public.allowed_emails for select to authenticated using (public.is_family());
drop policy if exists "admin manages allowlist" on public.allowed_emails;
create policy "admin manages allowlist" on public.allowed_emails for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin manages members" on public.members;
create policy "admin manages members" on public.members for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "family reads settings" on public.settings;
create policy "family reads settings" on public.settings for select to authenticated using (public.is_family());
drop policy if exists "admin writes settings" on public.settings;
create policy "admin writes settings" on public.settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "family reads links" on public.links;
create policy "family reads links" on public.links for select to authenticated using (public.is_family());
drop policy if exists "adults write links" on public.links;
create policy "adults write links" on public.links for all to authenticated using (public.is_adult()) with check (public.is_adult());

drop policy if exists "own prefs" on public.prefs;
create policy "own prefs" on public.prefs for all to authenticated using (user_id = auth.uid() and public.is_family()) with check (user_id = auth.uid() and public.is_family());

-- Kinder: keine Gefriertruhe, Essen/Nummern/Stundenplan nur ansehen, To-dos nur eigene und gemeinsame
drop policy if exists "family only" on public.freezer;
create policy "adults only" on public.freezer for all to authenticated using (public.is_adult()) with check (public.is_adult());
do $$
declare t text;
begin
  foreach t in array array['meals','contacts','tt_cells','tt_times','tt_files'] loop
    execute format('drop policy if exists "family only" on public.%I', t);
    execute format('drop policy if exists "family reads" on public.%I', t);
    execute format('drop policy if exists "adults write" on public.%I', t);
    execute format('create policy "family reads" on public.%I for select to authenticated using (public.is_family())', t);
    execute format('create policy "adults write" on public.%I for all to authenticated using (public.is_adult()) with check (public.is_adult())', t);
  end loop;
end $$;
drop policy if exists "family only" on public.todos;
drop policy if exists "todos access" on public.todos;
create policy "todos access" on public.todos for all to authenticated
  using (public.is_adult() or (public.is_family() and (member_id is null or member_id = public.my_member_id())))
  with check (public.is_adult() or (public.is_family() and (member_id is null or member_id = public.my_member_id())));
drop policy if exists "family stundenplan" on storage.objects;
drop policy if exists "family reads stundenplan" on storage.objects;
drop policy if exists "adults write stundenplan" on storage.objects;
create policy "family reads stundenplan" on storage.objects for select to authenticated using (bucket_id = 'stundenplan' and public.is_family());
create policy "adults write stundenplan" on storage.objects for all to authenticated
  using (bucket_id = 'stundenplan' and public.is_adult()) with check (bucket_id = 'stundenplan' and public.is_adult());

insert into public.settings (k, v) values ('wu_station', 'IGSSEN4') on conflict (k) do nothing;
