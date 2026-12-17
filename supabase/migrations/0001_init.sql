-- Grundgerüst für den Familienplaner (noch nicht angewendet).
-- Im Supabase Dashboard unter SQL Editor ausführen, wenn es losgehen soll.

create table if not exists public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.family_members (
  family_id uuid not null references public.families(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'member' check (role in ('admin', 'member')),
  primary key (family_id, user_id)
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  title text not null,
  starts_at timestamptz not null,
  ends_at timestamptz,
  created_by uuid references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now()
);

alter table public.families enable row level security;
alter table public.family_members enable row level security;
alter table public.events enable row level security;

create or replace function public.is_family_member(fid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from family_members where family_id = fid and user_id = auth.uid());
$$;

create policy "members read family" on public.families
  for select using (public.is_family_member(id));
create policy "members read members" on public.family_members
  for select using (public.is_family_member(family_id));
create policy "members manage events" on public.events
  for all using (public.is_family_member(family_id)) with check (public.is_family_member(family_id));
