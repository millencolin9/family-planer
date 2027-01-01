-- Kundenkarten: ganze Familie zeigt sie an der Kassa vor, Eltern ändern.
-- svg ist der fertige Strich- oder QR-Code zu code/format, damit Handys ihn auch ohne Empfang zeigen können.
create table if not exists public.cards (
  id bigserial primary key,
  name text not null check (length(name) between 1 and 40),
  code text not null check (length(code) between 1 and 500),
  format text not null check (length(format) between 1 and 20),
  svg text not null check (length(svg) between 1 and 200000),
  color text not null default '#475569' check (color ~ '^#[0-9a-f]{6}$'),
  member_id int references public.members(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.cards enable row level security;
revoke all on public.cards from anon;
grant select, insert, update, delete on public.cards to authenticated;
grant usage, select on sequence public.cards_id_seq to authenticated;
grant all on public.cards to service_role;
grant usage, select on sequence public.cards_id_seq to service_role;
drop policy if exists "family reads" on public.cards;
drop policy if exists "adults write" on public.cards;
create policy "family reads" on public.cards for select to authenticated using (public.is_family());
create policy "adults write" on public.cards for all to authenticated using (public.is_adult()) with check (public.is_adult());
