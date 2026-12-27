# Familienplaner

Statische Web-App (GitHub Pages) mit Supabase als Backend.

## Aufbau
- `index.html`, `app.js`, `style.css` – die App: Startseite mit Kacheln, Google Kalender (Anzeige + Eintragen), To-do, Stundenplan (inkl. Foto/PDF in Supabase Storage), Essensplan mit Rezeptsammlung, Gefriertruhe, Nummern
- `assets/`, `manifest.webmanifest`, `theme.js` – Icons, Home-Bildschirm-App und Dunkelmodus (aus der World4You-Version übernommen)
- `config.js` – lokale Konfiguration (leer); beim Deploy aus Repo-Variablen erzeugt
- `.github/workflows/deploy.yml` – deployt bei jedem Push auf `main` zu GitHub Pages
- `supabase/migrations/` – Datenbankschema (Mitglieder, Termine, E-Mail-Allowlist) mit Row Level Security. Namen und Adressen werden nur in Supabase gepflegt, nicht im Repo.

## Einrichtung
1. Repo → Settings → Pages → Source: **GitHub Actions**
2. Repo → Settings → Secrets and variables → Actions → **Variables**:
   - `SUPABASE_URL` (z. B. `https://xyz.supabase.co`)
   - `SUPABASE_ANON_KEY` (Anon bzw. Publishable Key, *nicht* der Service-Role-Key)
3. Push auf `main` oder Workflow manuell starten.

## Lokal testen
`python3 -m http.server` und http://localhost:8000 öffnen.

## Eigene Domain
`family.castellettodehipf.at`:
- DNS beim Domain-Anbieter: `CNAME` Eintrag `family` → `millencolin9.github.io`
- Repo → Settings → Pages → Custom domain: `family.castellettodehipf.at`, danach "Enforce HTTPS"
