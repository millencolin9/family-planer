// Erzeugt aus dem Export ein SQL-Skript, das sich im SQL-Editor von Supabase ausführen lässt.
export type Export = { tables: { name: string; rows: unknown[] }[]; users: { id: string; email: string }[]; files: { bucket: string; path: string }[] };

export function restoreSql(data: Export, stamp: string) {
  const json = JSON.stringify({ tables: data.tables, users: data.users });
  let tag = 'daten'; while (json.includes('$' + tag + '$')) tag += 'x';
  let outer = 'wiederherstellen'; while (json.includes('$' + outer + '$')) outer += 'x';
  return `-- Familienplaner: Wiederherstellung der Sicherung vom ${stamp}
-- In Supabase unter "SQL Editor" einfügen und ausführen.
-- alles_ersetzen = false: fügt nur fehlende Einträge wieder ein, Vorhandenes bleibt unverändert.
-- alles_ersetzen = true:  leert die Tabellen zuerst und stellt genau den gesicherten Stand her.
do $${outer}$
declare
  alles_ersetzen boolean := false;
  d jsonb := $${tag}$${json}$${tag}$::jsonb;
  t jsonb; u record; c record; bedingung text;
begin
  -- Nach einem Umzug in ein neues Projekt haben dieselben Personen neue Nutzer-IDs: über die E-Mail-Adresse zuordnen.
  for u in select x->>'id' as alt, a.id::text as neu from jsonb_array_elements(d->'users') x join auth.users a on lower(a.email) = x->>'email' where a.id::text <> x->>'id' loop
    d := replace(d::text, u.alt, u.neu)::jsonb;
  end loop;
  if alles_ersetzen then
    for t in select e.value from jsonb_array_elements(d->'tables') with ordinality e order by e.ordinality desc loop
      execute format('delete from public.%I', t->>'name');
    end loop;
  end if;
  for t in select e.value from jsonb_array_elements(d->'tables') with ordinality e order by e.ordinality loop
    -- Zeilen von Personen, die sich noch nie angemeldet haben, auslassen
    select string_agg(format('(r.%1$I is null or exists (select 1 from auth.users a where a.id = r.%1$I))', s.attname), ' and ') into bedingung
      from pg_constraint k join pg_attribute s on s.attrelid = k.conrelid and s.attnum = k.conkey[1]
      where k.contype = 'f' and k.confrelid = 'auth.users'::regclass and k.conrelid = format('public.%I', t->>'name')::regclass;
    execute format('insert into public.%1$I select r.* from jsonb_populate_recordset(null::public.%1$I, $1) r where %2$s on conflict do nothing', t->>'name', coalesce(bedingung, 'true')) using t->'rows';
    -- Zähler für neue Einträge hinter die höchste vorhandene Nummer setzen
    for c in select s.attname, pg_get_serial_sequence(format('public.%I', t->>'name'), s.attname) as seq from pg_attribute s
      where s.attrelid = format('public.%I', t->>'name')::regclass and s.attnum > 0 and not s.attisdropped loop
      if c.seq is not null then
        execute format('select setval(%L, coalesce((select max(%I) from public.%I), 0) + 1, false)', c.seq, c.attname, t->>'name');
      end if;
    end loop;
  end loop;
end $${outer}$;
`;
}

export const readme = (stamp: string, missing: string[]) => `Sicherung des Familienplaners vom ${stamp}

wiederherstellen.sql  Alle Einträge der App. In Supabase im "SQL Editor" einfügen und ausführen.
                      Ohne Änderung werden nur fehlende Einträge wieder eingefügt.
                      Mit "alles_ersetzen boolean := true" wird genau dieser Stand hergestellt.
daten.json            Dieselben Einträge zum Nachlesen.
dateien/              Hochgeladene Dateien, je Ablage ein Ordner (dokumente, stundenplan).
                      In Supabase unter "Storage" in die gleichnamige Ablage hochladen.

In einem neuen Supabase-Projekt zuerst die Dateien aus supabase/migrations im GitHub-Projekt ausführen
(der Reihe nach, nur 0002 muss vor 0001 kommen),
dann das Skript mit "alles_ersetzen boolean := true" ausführen.
Nach der ersten Anmeldung aller Personen das Skript noch einmal mit "false" ausführen, dann kommen auch die persönlichen Einstellungen zurück.

Nicht enthalten sind die Zugangsschlüssel für Google, Home Assistant und Push. Diese Verbindungen richtest du in der App neu ein.
${missing.length ? '\nACHTUNG, diese Dateien fehlen in der Sicherung:\n' + missing.join('\n') + '\n' : ''}`;
