-- Refresh-Token für die dauerhafte Google-Kalender-Verbindung.
-- Der Browser kann seinen Token nur über save_google_token() ablegen, aber nie lesen; lesen tut nur die Edge Function (service role).
create table if not exists public.google_tokens (
  user_id uuid primary key references auth.users(id) on delete cascade,
  refresh_token text not null,
  updated_at timestamptz not null default now()
);
alter table public.google_tokens enable row level security;
revoke all on public.google_tokens from anon, authenticated;

create or replace function public.save_google_token(token text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or not public.is_family() then raise exception 'not allowed'; end if;
  insert into google_tokens (user_id, refresh_token, updated_at) values (auth.uid(), token, now())
  on conflict (user_id) do update set refresh_token = excluded.refresh_token, updated_at = now();
end $$;
revoke execute on function public.save_google_token(text) from anon, public;
grant execute on function public.save_google_token(text) to authenticated;
