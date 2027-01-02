-- Hakentabelle der Eltern: day_items = was man abhaken kann, day_marks = an welchem Tag es bei wem zugetroffen ist.
-- Entfernte Punkte werden nur ausgeblendet (active = false), damit die Jahresauswertung vollständig bleibt.
create table if not exists public.day_items (
  id bigserial primary key,
  title text not null check (length(title) between 1 and 40),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index if not exists day_items_title on public.day_items (lower(title));
create table if not exists public.day_marks (
  item_id bigint not null references public.day_items(id),
  member_id int not null references public.members(id) on delete cascade,
  day date not null,
  primary key (member_id, day, item_id)
);
alter table public.day_items enable row level security;
alter table public.day_marks enable row level security;
revoke all on public.day_items, public.day_marks from anon;
grant select, insert, update, delete on public.day_items, public.day_marks to authenticated;
grant all on public.day_items, public.day_marks to service_role;
grant usage, select on sequence public.day_items_id_seq to authenticated, service_role;

drop policy if exists "adults only" on public.day_items;
create policy "adults only" on public.day_items for all to authenticated using (public.is_adult()) with check (public.is_adult());
drop policy if exists "adults only" on public.day_marks;
create policy "adults only" on public.day_marks for all to authenticated using (public.is_adult()) with check (public.is_adult());
