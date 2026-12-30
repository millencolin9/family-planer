-- Tägliche Sicherung auf Google Drive: Zustand, Export und täglicher Aufruf der Edge Function "backup".
-- keep = wie viele Tagessicherungen in Drive bleiben. Die erste Sicherung jedes Monats bleibt zusätzlich immer erhalten.
create table if not exists public.backup_state (
  id boolean primary key default true check (id),
  user_id uuid not null references auth.users(id) on delete cascade,
  refresh_token text not null,
  folder_id text,
  keep int not null default 14 check (keep between 1 and 365),
  last_ok timestamptz,
  last_file text,
  last_url text,
  last_size int,
  last_error text,
  last_error_at timestamptz,
  notified_at timestamptz
);
alter table public.backup_state enable row level security;
revoke all on public.backup_state from anon, authenticated;
grant all on public.backup_state to service_role;

-- Alle Tabellen in public als JSON, Eltern-Tabellen zuerst. Neue Tabellen sind automatisch dabei.
-- Nicht enthalten: Zugangsschlüssel (Google, Home Assistant, Push) und die Geräte-Adressen für Push.
create or replace function public.backup_export() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare t text; r jsonb; tabs jsonb := '[]';
begin
  for t in
    with recursive tab as (
      select c.oid, c.relname from pg_catalog.pg_class c
      where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'
        and c.relname not in ('google_tokens', 'server_secrets', 'push_config', 'push_subs', 'backup_state')
    ), lvl as (
      select oid, 0 as d from tab
      union
      select k.conrelid, l.d + 1 from lvl l
      join pg_catalog.pg_constraint k on k.contype = 'f' and k.confrelid = l.oid and k.conrelid <> l.oid
      where l.d < 20
    )
    select tab.relname from tab join lvl using (oid) group by tab.relname order by max(lvl.d), tab.relname
  loop
    execute format('select coalesce(jsonb_agg(to_jsonb(x)), ''[]'') from public.%I x', t) into r;
    tabs := tabs || jsonb_build_object('name', t, 'rows', r);
  end loop;
  return jsonb_build_object(
    'tables', tabs,
    'users', (select coalesce(jsonb_agg(jsonb_build_object('id', u.id, 'email', lower(u.email))), '[]') from auth.users u),
    'files', (select coalesce(jsonb_agg(jsonb_build_object('bucket', o.bucket_id, 'path', o.name) order by o.bucket_id, o.name), '[]') from storage.objects o));
end $$;
revoke all on function public.backup_export() from public, anon, authenticated;
grant execute on function public.backup_export() to service_role;

create extension if not exists pg_net;
create extension if not exists pg_cron;
select cron.unschedule('familienplaner-sicherung') where exists (select 1 from cron.job where jobname = 'familienplaner-sicherung');
select cron.schedule('familienplaner-sicherung', '20 2 * * *', $job$
  select net.http_post(
    url := 'https://dwuenzezcxfrsuesavlf.supabase.co/functions/v1/backup',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron', (select v from public.push_config where k = 'cron')),
    body := '{"action":"cron"}'::jsonb,
    timeout_milliseconds := 120000)
$job$);
