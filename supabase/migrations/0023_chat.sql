-- Familien-Chat, nur Text. Nachrichten werden nach spätestens 60 Tagen gelöscht.
-- Die id vergibt das Handy: wird nach einem Funkloch nochmals gesendet, entsteht keine doppelte Nachricht.
create table if not exists public.chat_messages (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  member_id int default public.my_member_id() references public.members(id) on delete set null,
  body text not null check (length(body) <= 2000 and body ~ '\S'),
  created_at timestamptz not null default now()
);
create index if not exists chat_messages_created_idx on public.chat_messages (created_at desc);
alter table public.chat_messages enable row level security;
revoke all on public.chat_messages from anon, authenticated;
-- Absender und Zeit setzt immer der Server; ändern kann man Nachrichten nicht
grant select, delete on public.chat_messages to authenticated;
grant insert (id, body) on public.chat_messages to authenticated;
grant all on public.chat_messages to service_role;
drop policy if exists "family reads" on public.chat_messages;
create policy "family reads" on public.chat_messages for select to authenticated using (public.is_family());
drop policy if exists "family writes" on public.chat_messages;
create policy "family writes" on public.chat_messages for insert to authenticated with check (public.is_family() and user_id = auth.uid());
drop policy if exists "own or adults delete" on public.chat_messages;
create policy "own or adults delete" on public.chat_messages for delete to authenticated
  using (public.is_adult() or (public.is_family() and user_id = auth.uid()));

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'chat_messages') then
    alter publication supabase_realtime add table public.chat_messages;
  end if;
end $$;

-- Push an die anderen. Nicht beim Wiederherstellen einer Sicherung (dort ist niemand angemeldet),
-- und ein Fehler beim Push darf die Nachricht nie aufhalten.
create or replace function public.chat_push() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null then
    begin
      perform net.http_post(
        url := 'https://dwuenzezcxfrsuesavlf.supabase.co/functions/v1/push',
        headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron', (select v from public.push_config where k = 'cron')),
        body := jsonb_build_object('action', 'chat', 'id', new.id),
        timeout_milliseconds := 60000);
    exception when others then raise warning 'chat_push: %', sqlerrm;
    end;
  end if;
  return null;
end $$;
revoke all on function public.chat_push() from public, anon, authenticated;
drop trigger if exists chat_push on public.chat_messages;
create trigger chat_push after insert on public.chat_messages for each row execute function public.chat_push();

-- Läuft einmal am Tag, deshalb 59: so ist keine Nachricht je älter als 60 Tage
select cron.unschedule('familienplaner-chat') where exists (select 1 from cron.job where jobname = 'familienplaner-chat');
select cron.schedule('familienplaner-chat', '50 1 * * *', $job$delete from public.chat_messages where created_at < now() - interval '59 days'$job$);
