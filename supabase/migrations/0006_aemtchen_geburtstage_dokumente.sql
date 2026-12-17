-- Ämtchen mit Punkten, Geburtstage/Jahrestage, Dokumente-Ablage

create table if not exists public.chores (
  id bigserial primary key,
  title text not null check (length(title) between 1 and 80),
  member_id int not null references public.members(id) on delete cascade,
  points int not null default 1 check (points between 0 and 100),
  freq text not null default 'woche' check (freq in ('tag','woche')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.chore_done (
  id bigserial primary key,
  chore_id bigint not null references public.chores(id) on delete cascade,
  member_id int not null references public.members(id) on delete cascade,
  done_on date not null default current_date,
  points int not null,
  unique (chore_id, done_on)
);
create table if not exists public.birthdays (
  id bigserial primary key,
  name text not null check (length(name) between 1 and 60),
  day date not null,
  kind text not null default 'Geburtstag' check (kind in ('Geburtstag','Jahrestag')),
  year_known boolean not null default true,
  note text not null default '' check (length(note) <= 80)
);
create table if not exists public.documents (
  id bigserial primary key,
  title text not null check (length(title) between 1 and 80),
  category text not null default 'Sonstiges',
  path text not null,
  mime text not null,
  size int not null,
  valid_until date,
  uploaded_at timestamptz not null default now()
);

alter table public.chores enable row level security;
alter table public.chore_done enable row level security;
alter table public.birthdays enable row level security;
alter table public.documents enable row level security;
revoke all on public.chores, public.chore_done, public.birthdays, public.documents from anon;
grant select, insert, update, delete on public.chores, public.chore_done, public.birthdays, public.documents to authenticated;
grant usage, select on all sequences in schema public to authenticated;

drop policy if exists "family reads" on public.chores;
drop policy if exists "adults write" on public.chores;
create policy "family reads" on public.chores for select to authenticated using (public.is_family());
create policy "adults write" on public.chores for all to authenticated using (public.is_adult()) with check (public.is_adult());

drop policy if exists "family reads" on public.chore_done;
drop policy if exists "check own" on public.chore_done;
create policy "family reads" on public.chore_done for select to authenticated using (public.is_family());
create policy "check own" on public.chore_done for all to authenticated
  using (public.is_adult() or (public.is_family() and member_id = public.my_member_id() and done_on >= current_date - 1))
  with check (public.is_adult() or (public.is_family() and member_id = public.my_member_id() and done_on >= current_date - 1
    and points = (select c.points from public.chores c where c.id = chore_id and c.member_id = public.my_member_id())));

drop policy if exists "family reads" on public.birthdays;
drop policy if exists "adults write" on public.birthdays;
create policy "family reads" on public.birthdays for select to authenticated using (public.is_family());
create policy "adults write" on public.birthdays for all to authenticated using (public.is_adult()) with check (public.is_adult());

drop policy if exists "adults only" on public.documents;
create policy "adults only" on public.documents for all to authenticated using (public.is_adult()) with check (public.is_adult());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('dokumente', 'dokumente', false, 20971520, array['image/png','image/jpeg','image/webp','image/heic','application/pdf'])
on conflict (id) do nothing;
drop policy if exists "adults dokumente" on storage.objects;
create policy "adults dokumente" on storage.objects for all to authenticated
  using (bucket_id = 'dokumente' and public.is_adult()) with check (bucket_id = 'dokumente' and public.is_adult());
