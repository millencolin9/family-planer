# Familienplaner

Statische Web-App (GitHub Pages) mit Supabase als Backend.

## Aufbau
- `index.html`, `app.js`, `style.css` – die App: Startseite mit Kacheln, Google Kalender (Anzeige + Eintragen), To-do, Chat (nur Text, To-dos direkt eintragen, Nachrichten werden nach 60 Tagen gelöscht), Stundenplan (inkl. Foto/PDF in Supabase Storage), Essensplan mit Rezeptsammlung, Gefriertruhe, Einkaufslisten wie Aktionen, dm, Einkaufen (auch ohne Empfang), Nummern, Kundenkarten (Strich- und QR-Codes, auch ohne Empfang), Dokumente (Fotos und PDFs, auch mehrere Seiten pro Eintrag)
- `assets/`, `manifest.webmanifest`, `theme.js` – Icons, Home-Bildschirm-App und Dunkelmodus (aus der World4You-Version übernommen)
- `config.js` – lokale Konfiguration (leer); beim Deploy aus Repo-Variablen erzeugt
- `.github/workflows/deploy.yml` – deployt bei jedem Push auf `main` zu GitHub Pages
- `.github/workflows/supabase-ping.yml` – fragt täglich die Datenbank an, damit Supabase das Gratis-Projekt nicht pausiert (Läufe: Repo → Actions → Supabase-Ping)
- `supabase/migrations/` – Datenbankschema (Mitglieder, Termine, E-Mail-Allowlist) mit Row Level Security. Namen und Adressen werden nur in Supabase gepflegt, nicht im Repo.
- Hakentabelle: Die Eltern haken im Kalender pro Tag eigene Punkte ab, unter `#haken` gibt es die Jahresauswertung (Tabellen `day_items` und `day_marks`)

## Einrichtung
1. Repo → Settings → Pages → Source: **GitHub Actions**
2. Repo → Settings → Secrets and variables → Actions → **Variables**:
   - `SUPABASE_URL` (z. B. `https://xyz.supabase.co`)
   - `SUPABASE_ANON_KEY` (Anon bzw. Publishable Key, *nicht* der Service-Role-Key)
3. Push auf `main` oder Workflow manuell starten.

## Sicherung
Die Edge Function `supabase/functions/backup` legt jeden Tag ein ZIP in den Google Drive des Admins (Ordner "Familienplaner"): alle Einträge, hochgeladene Dateien und ein fertiges Skript `wiederherstellen.sql`. Zugangsschlüssel sind nicht enthalten.
- Einmalig: im Google-Cloud-Projekt die [Google Drive API](https://console.cloud.google.com/apis/library/drive.googleapis.com) einschalten, dann in der App unter Familienverwaltung → Sicherung auf "Google Drive verbinden" tippen.
- `pg_cron` ruft die Function täglich auf. Es bleiben die letzten Tage (in der App einstellbar, Vorgabe 14); der Rest kommt in den Drive-Papierkorb. Fehler meldet sie per Push.
- Wiederherstellen: siehe `LIESMICH.txt` im ZIP.

## Lokal testen
`python3 -m http.server` und http://localhost:8000 öffnen.

## Eigene Domain
`family.castellettodehipf.at`:
- DNS beim Domain-Anbieter: `CNAME` Eintrag `family` → `millencolin9.github.io`
- Repo → Settings → Pages → Custom domain: `family.castellettodehipf.at`, danach "Enforce HTTPS"
