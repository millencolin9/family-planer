-- Gemeinsame Einkaufsliste. Der Schlüssel ist der Name in Kleinbuchstaben, damit zwei Handys denselben
-- Artikel auch ohne Empfang eintragen können, ohne dass er doppelt auf der Liste steht.
-- open = noch zu kaufen; abgehakte Artikel bleiben als "Zuletzt gekauft" stehen.
create table if not exists public.shopping (
  key text primary key check (length(key) between 1 and 60),
  name text not null check (length(name) between 1 and 60),
  note text not null default '' check (length(note) <= 60),
  dept text not null default 'Sonstiges' check (length(dept) <= 30),
  open boolean not null default true,
  bought_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.shopping enable row level security;
revoke all on public.shopping from anon;
grant select, insert, update, delete on public.shopping to authenticated;
grant all on public.shopping to service_role;
drop policy if exists "family only" on public.shopping;
create policy "family only" on public.shopping for all to authenticated using (public.is_family()) with check (public.is_family());

-- Änderungen sofort an die anderen Geräte melden
do $$
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'shopping') then
    alter publication supabase_realtime add table public.shopping;
  end if;
end $$;
