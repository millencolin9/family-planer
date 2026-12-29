-- Gefriertruhe: Fleischsorte je Eintrag (leer = keine Angabe)
do $$
begin
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'freezer' and column_name = 'meat') then return; end if;
  alter table public.freezer add column meat text not null default '' check (meat in ('', 'Huhn', 'Schwein', 'Rind', 'Kalb', 'Fisch', 'Reh'));
  -- Bestehende Einträge nur dort zuordnen, wo der Name eindeutig ist
  update public.freezer set meat = case
    when name ~* '\mreh' then 'Reh'
    when name ~* 'kalb' then 'Kalb'
    when name ~* '\mrind|beef' then 'Rind'
    when name ~* 'schwein' and name !~* 'wildschwein' then 'Schwein'
    when name ~* 'huhn|hühner|hendl|hähnchen|chicken' then 'Huhn'
    when name ~* 'fisch|lachs|forelle|saibling' then 'Fisch'
    else '' end;
end $$;
