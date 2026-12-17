-- Push-Benachrichtigungen: Abos der Geräte, Server-Schlüssel, stündlicher Aufruf der Edge Function "push".
create table if not exists public.push_subs (
  id bigserial primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);
alter table public.push_subs enable row level security;
revoke all on public.push_subs from anon;
grant select, insert, update, delete on public.push_subs to authenticated;
grant usage, select on sequence public.push_subs_id_seq to authenticated;
drop policy if exists "own subs" on public.push_subs;
create policy "own subs" on public.push_subs for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid() and public.is_family());

-- Nur für den Server: VAPID-Schlüssel (erzeugt die Function selbst) und das Cron-Kennwort.
create table if not exists public.push_config (k text primary key, v text not null);
alter table public.push_config enable row level security;
revoke all on public.push_config from anon, authenticated;
insert into public.push_config (k, v) values ('cron', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''))
on conflict (k) do nothing;

create extension if not exists pg_net;
create extension if not exists pg_cron;
select cron.unschedule('familienplaner-push') where exists (select 1 from cron.job where jobname = 'familienplaner-push');
select cron.schedule('familienplaner-push', '0 * * * *', $job$
  select net.http_post(
    url := 'https://dwuenzezcxfrsuesavlf.supabase.co/functions/v1/push',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron', (select v from public.push_config where k = 'cron')),
    body := '{"action":"cron"}'::jsonb)
$job$);
select 'ok';
