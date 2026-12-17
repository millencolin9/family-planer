-- Bereiche aus der World4You-Version: To-do, Essensplan, Gefriertruhe, Nummern, Stundenplan.
-- Zugriff nur für freigeschaltete Familienmitglieder (public.is_family(), siehe 0001/0002).

alter table public.members add column if not exists is_kid boolean not null default false;

create table if not exists public.todos (
  id bigserial primary key,
  title text not null check (length(title) between 1 and 120),
  member_id int references public.members(id) on delete set null,
  due date,
  done boolean not null default false,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create table if not exists public.meals (
  day date primary key,
  text text not null check (length(text) <= 120)
);
create table if not exists public.freezer (
  id bigserial primary key,
  name text not null check (length(name) between 1 and 80),
  qty int not null default 1 check (qty between 0 and 99),
  place text not null default '' check (length(place) <= 40),
  added date not null default current_date
);
create table if not exists public.contacts (
  id bigserial primary key,
  name text not null check (length(name) between 1 and 60),
  phone text not null check (length(phone) between 1 and 30),
  grp text not null default 'Sonstiges',
  note text not null default '' check (length(note) <= 80)
);
create table if not exists public.tt_cells (
  member_id int not null references public.members(id) on delete cascade,
  d int not null check (d between 0 and 4),
  p int not null check (p between 1 and 10),
  subject text not null check (length(subject) <= 30),
  primary key (member_id, d, p)
);
create table if not exists public.tt_times (
  member_id int not null references public.members(id) on delete cascade,
  p int not null check (p between 1 and 10),
  label text not null check (length(label) <= 20),
  primary key (member_id, p)
);
create table if not exists public.tt_files (
  member_id int primary key references public.members(id) on delete cascade,
  path text not null,
  mime text not null,
  orig text not null,
  uploaded_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['todos','meals','freezer','contacts','tt_cells','tt_times','tt_files'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('drop policy if exists "family only" on public.%I', t);
    execute format('create policy "family only" on public.%I for all to authenticated using (public.is_family()) with check (public.is_family())', t);
  end loop;
end $$;
grant usage, select on all sequences in schema public to authenticated;

-- Stundenplan-Dateien: privater Speicher, nur für die Familie
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('stundenplan', 'stundenplan', false, 10485760, array['image/png','image/jpeg','image/webp','application/pdf'])
on conflict (id) do nothing;
drop policy if exists "family stundenplan" on storage.objects;
create policy "family stundenplan" on storage.objects for all to authenticated
  using (bucket_id = 'stundenplan' and public.is_family())
  with check (bucket_id = 'stundenplan' and public.is_family());

-- Kinder markieren (nur in Supabase ausführen):
-- update public.members set is_kid = true where name in ('...');
