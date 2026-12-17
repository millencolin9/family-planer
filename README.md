# Familienplaner

Statische Web-App (GitHub Pages) mit Supabase als Backend.

## Aufbau
- `index.html` – Testseite, prüft Hosting und Supabase-Verbindung
- `config.js` – lokale Konfiguration (leer); beim Deploy aus Repo-Variablen erzeugt
- `.github/workflows/deploy.yml` – deployt bei jedem Push auf `main` zu GitHub Pages
- `supabase/migrations/` – Datenbankschema (Familien, Mitglieder, Termine) mit Row Level Security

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
