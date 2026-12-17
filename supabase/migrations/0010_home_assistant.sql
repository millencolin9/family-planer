-- Home Assistant: Token liegt nur auf dem Server. Der Admin speichert ihn über die App, lesen kann ihn nur die Edge Function "ha".
create table if not exists public.server_secrets (k text primary key, v text not null, updated_at timestamptz not null default now());
alter table public.server_secrets enable row level security;
revoke all on public.server_secrets from anon, authenticated;
grant all on public.server_secrets to service_role;

create or replace function public.set_server_secret(k text, v text) returns void
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  if set_server_secret.k not in ('ha_token') then raise exception 'unknown key'; end if;
  if coalesce(set_server_secret.v, '') = '' then delete from server_secrets where server_secrets.k = set_server_secret.k;
  else insert into server_secrets (k, v, updated_at) values (set_server_secret.k, set_server_secret.v, now())
    on conflict (k) do update set v = excluded.v, updated_at = now(); end if;
end $$;
create or replace function public.has_server_secret(k text) returns boolean
language sql security definer set search_path = public stable as $$
  select public.is_family() and exists (select 1 from server_secrets s where s.k = has_server_secret.k);
$$;
revoke all on function public.set_server_secret(text, text) from public, anon;
revoke all on function public.has_server_secret(text) from public, anon;
grant execute on function public.set_server_secret(text, text) to authenticated;
grant execute on function public.has_server_secret(text) to authenticated;
select 'ok';
