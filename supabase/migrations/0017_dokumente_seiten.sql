-- Dokumente mit mehreren Seiten (z. B. Vorder- und Rückseite): die erste Datei bleibt in path/mime/size, weitere stehen in more.
-- Bewusst ohne "not null", damit sich ältere Sicherungen ohne diese Spalte weiter einspielen lassen.
alter table public.documents add column if not exists more jsonb check (jsonb_typeof(more) = 'array');
