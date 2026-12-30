-- Kinder dürfen Geburtstage eintragen; ändern und löschen bleibt bei den Eltern ("adults write").
drop policy if exists "family adds" on public.birthdays;
create policy "family adds" on public.birthdays for insert to authenticated with check (public.is_family());
