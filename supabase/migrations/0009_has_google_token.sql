-- Zeigt der App, ob für den angemeldeten Nutzer ein Google-Refresh-Token gespeichert ist (ohne den Token selbst).
create or replace function public.has_google_token() returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from google_tokens where user_id = auth.uid());
$$;
revoke all on function public.has_google_token() from public, anon;
grant execute on function public.has_google_token() to authenticated;
