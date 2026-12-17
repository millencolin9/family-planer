-- Nur freigegebene E-Mail-Adressen dürfen ein Konto anlegen (z. B. per Google-Login).
-- Danach in Supabase: Authentication → Hooks → "Before User Created" → Postgres-Funktion public.hook_before_user_created

create table if not exists public.allowed_emails (
  email text primary key check (email = lower(email)),
  note text,
  created_at timestamptz not null default now()
);

-- Niemand im Browser darf die Liste lesen oder ändern (RLS an, keine Policies).
alter table public.allowed_emails enable row level security;
revoke all on public.allowed_emails from anon, authenticated;

create or replace function public.hook_before_user_created(event jsonb)
returns jsonb
language plpgsql
as $$
declare
  user_email text := lower(event->'user'->>'email');
begin
  if user_email is not null and exists (select 1 from public.allowed_emails where email = user_email) then
    return '{}'::jsonb;
  end if;
  return jsonb_build_object('error', jsonb_build_object(
    'http_code', 403,
    'message', 'Diese E-Mail-Adresse ist für den Familienplaner nicht freigeschaltet.'
  ));
end;
$$;

grant usage on schema public to supabase_auth_admin;
grant execute on function public.hook_before_user_created(jsonb) to supabase_auth_admin;
revoke execute on function public.hook_before_user_created(jsonb) from authenticated, anon, public;
grant select on public.allowed_emails to supabase_auth_admin;
create policy "auth admin reads allowlist" on public.allowed_emails
  as permissive for select to supabase_auth_admin using (true);

-- Freigegebene Adressen (anpassen):
-- insert into public.allowed_emails (email, note) values
--   ('vorname@gmail.com', 'Papa'),
--   ('...', '...');
