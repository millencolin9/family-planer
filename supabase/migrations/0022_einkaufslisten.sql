-- Mehrere Einkaufslisten. Die Kennung eines Artikels (shopping.key) bleibt eindeutig über alle Listen:
-- in der Liste 'einkauf' ist es der Name, in den anderen "<Liste>:<Name>".
create table if not exists public.shopping_lists (
  id text primary key check (id ~ '^[a-z0-9]{1,20}$'),
  name text not null check (length(name) between 1 and 30),
  created_at timestamptz not null default now()
);
insert into public.shopping_lists (id, name, created_at)
values ('aktionen', 'Aktionen', '2027-01-01 00:00+00'), ('dm', 'dm', '2027-01-01 00:01+00'), ('einkauf', 'Einkaufen', '2027-01-01 00:02+00'), ('sonstiges', 'Sonstiges', '2027-01-01 00:03+00')
on conflict (id) do nothing;

alter table public.shopping add column if not exists list text not null default 'einkauf' references public.shopping_lists(id) on delete cascade;
create index if not exists shopping_list_idx on public.shopping (list);
alter table public.shopping drop constraint if exists shopping_key_check;
alter table public.shopping add constraint shopping_key_check check (length(key) between 1 and 81);

-- Anlegen darf die ganze Familie, umbenennen und löschen nur die Eltern; die Liste 'einkauf' bleibt immer
alter table public.shopping_lists enable row level security;
revoke all on public.shopping_lists from anon;
grant select, insert, update, delete on public.shopping_lists to authenticated;
grant all on public.shopping_lists to service_role;
drop policy if exists "family reads" on public.shopping_lists;
create policy "family reads" on public.shopping_lists for select to authenticated using (public.is_family());
drop policy if exists "family adds" on public.shopping_lists;
create policy "family adds" on public.shopping_lists for insert to authenticated with check (public.is_family());
drop policy if exists "adults rename" on public.shopping_lists;
create policy "adults rename" on public.shopping_lists for update to authenticated using (public.is_adult()) with check (public.is_adult());
drop policy if exists "adults delete" on public.shopping_lists;
create policy "adults delete" on public.shopping_lists for delete to authenticated using (public.is_adult() and id <> 'einkauf');

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'shopping_lists') then
    alter publication supabase_realtime add table public.shopping_lists;
  end if;
end $$;
