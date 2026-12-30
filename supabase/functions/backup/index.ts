// Monatliche Sicherung in den Google Drive des Admins.
// action "status":     Stand für die App
// action "connect":    Refresh-Token mit Drive-Berechtigung prüfen, speichern und sofort einmal sichern
// action "run":        jetzt sichern
// action "disconnect": Verbindung löschen (vorhandene Sicherungen in Drive bleiben)
// action "cron":       täglich von pg_cron; sichert nur, wenn es in diesem Monat noch keine Sicherung gibt
// Die Berechtigung drive.file erlaubt nur Zugriff auf Dateien, die diese App selbst angelegt hat.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { strToU8, zipSync, type Zippable } from 'npm:fflate@0.8.2';
import { type Export, readme, restoreSql } from './restore.ts';

const ORIGINS = ['https://family.castellettodehipf.at', 'https://millencolin9.github.io'];
const APP = 'https://family.castellettodehipf.at/';
const SCOPE = 'https://www.googleapis.com/auth/drive.file';
const FOLDER = 'Familienplaner Sicherungen';
const MAX_FILES = 80 * 1024 * 1024; // mehr passt nicht sicher in den Speicher der Edge Function
const cors = (origin: string | null) => ({
  'Access-Control-Allow-Origin': origin && ORIGINS.includes(origin) ? origin : ORIGINS[0],
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
});
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || (() => { try { return JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default; } catch { return undefined; } })();
const admin = createClient(Deno.env.get('SUPABASE_URL')!, serviceKey!, { auth: { persistSession: false } });

type State = { user_id: string; refresh_token: string; folder_id: string | null; last_ok: string | null; last_file: string | null; last_url: string | null; last_size: number | null; last_error: string | null; last_error_at: string | null; notified_at: string | null };
async function getState() {
  const { data, error } = await admin.from('backup_state').select('*').maybeSingle();
  if (error) throw new Error('Datenbank: ' + error.message);
  return data as State | null;
}
async function setState(patch: Partial<State>) {
  const { error } = await admin.from('backup_state').update(patch).eq('id', true);
  if (error) throw new Error('Datenbank: ' + error.message);
}
const viennaDay = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Vienna', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
const sameMonth = (iso: string | null) => !!iso && viennaDay(new Date(iso)).slice(0, 7) === viennaDay().slice(0, 7);

/* ---------- Google ---------- */
async function accessToken(refresh_token: string) {
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: Deno.env.get('GOOGLE_CLIENT_ID')!, client_secret: Deno.env.get('GOOGLE_CLIENT_SECRET')!, refresh_token, grant_type: 'refresh_token' }),
  });
  const t = await r.json().catch(() => ({}));
  if (t.error === 'invalid_grant') throw new Error('Die Verbindung zu Google Drive ist abgelaufen. Bitte neu verbinden.');
  if (!r.ok) throw new Error('Google-Anmeldung: ' + (t.error_description || t.error || r.status));
  if (!String(t.scope || '').split(' ').includes(SCOPE)) throw new Error('Google Drive wurde nicht erlaubt. Bitte neu verbinden und das Häkchen bei Google Drive setzen.');
  return t.access_token as string;
}
async function drive(token: string, url: string, init: RequestInit = {}) {
  const r = await fetch(url, { ...init, headers: { Authorization: 'Bearer ' + token, ...(init.headers || {}) } });
  if (r.ok) return r;
  const j = await r.json().catch(() => ({}));
  const reason = j.error?.errors?.[0]?.reason;
  const err = new Error(reason === 'accessNotConfigured' ? 'Die Google Drive API ist im Google-Cloud-Projekt noch nicht eingeschaltet.'
    : reason === 'storageQuotaExceeded' ? 'Dein Google Drive ist voll.'
    : 'Google Drive: ' + (j.error?.message || 'HTTP ' + r.status)) as Error & { status?: number };
  err.status = r.status;
  throw err;
}
const API = 'https://www.googleapis.com/drive/v3/files';
async function folder(token: string, id: string | null) {
  if (id) {
    try {
      const f = await (await drive(token, `${API}/${id}?fields=id,trashed`)).json();
      if (!f.trashed) return id;
    } catch (e) { if ((e as { status?: number }).status !== 404) throw e; }
  }
  const f = await (await drive(token, API + '?fields=id', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: FOLDER, mimeType: 'application/vnd.google-apps.folder' }) })).json();
  await setState({ folder_id: f.id });
  return f.id as string;
}
async function upload(token: string, parent: string, name: string, bytes: Uint8Array<ArrayBuffer>) {
  const start = await drive(token, 'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,size,webViewLink', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': 'application/zip', 'X-Upload-Content-Length': String(bytes.length) },
    body: JSON.stringify({ name, parents: [parent], mimeType: 'application/zip' }),
  });
  const f = await (await drive(token, start.headers.get('location')!, { method: 'PUT', headers: { 'Content-Type': 'application/zip' }, body: bytes })).json();
  if (+f.size !== bytes.length) throw new Error('Google Drive hat die Datei unvollständig gespeichert.');
  return f as { id: string; webViewLink: string };
}

/* ---------- Sicherung ---------- */
async function build(stamp: string) {
  const { data, error } = await admin.rpc('backup_export');
  if (error || !data?.tables?.length) throw new Error('Export: ' + (error?.message || 'keine Daten'));
  const ex = data as Export;
  const zip: Zippable = {}, missing: string[] = [];
  let total = 0;
  for (const f of ex.files) {
    const key = `${f.bucket}/${f.path}`;
    const { data: blob, error: e } = await admin.storage.from(f.bucket).download(f.path);
    if (e || !blob) { missing.push(key); continue; }
    if (total + blob.size > MAX_FILES) { missing.push(key); continue; }
    total += blob.size;
    zip['dateien/' + key] = [new Uint8Array(await blob.arrayBuffer()), { level: 0 }];
  }
  zip['LIESMICH.txt'] = strToU8(readme(stamp, missing));
  zip['daten.json'] = strToU8(JSON.stringify(ex, null, 1));
  zip['wiederherstellen.sql'] = strToU8(restoreSql(ex, stamp));
  return { bytes: zipSync(zip) as Uint8Array<ArrayBuffer>, missing };
}
async function run(st: State) {
  try {
    const token = await accessToken(st.refresh_token);
    const stamp = viennaDay();
    const { bytes, missing } = await build(stamp);
    const name = `Familienplaner-Sicherung-${stamp}.zip`;
    const f = await upload(token, await folder(token, st.folder_id), name, bytes);
    const warn = missing.length ? `${missing.length} Datei(en) fehlen in der Sicherung, siehe LIESMICH.txt.` : null;
    await setState({ last_ok: new Date().toISOString(), last_file: name, last_url: f.webViewLink, last_size: bytes.length, last_error: warn, last_error_at: warn ? new Date().toISOString() : null, notified_at: null });
  } catch (e) {
    await setState({ last_error: (e as Error).message, last_error_at: new Date().toISOString() });
    throw e;
  }
}
// Bei einer fehlgeschlagenen monatlichen Sicherung einmal im Monat aufs Handy melden
async function notify(st: State, why: string) {
  if (sameMonth(st.notified_at)) return;
  const { data: subs } = await admin.from('push_subs').select('endpoint,p256dh,auth').eq('user_id', st.user_id);
  const { data: keys } = await admin.from('push_config').select('k,v').in('k', ['vapid_public', 'vapid_private']);
  const k = Object.fromEntries((keys || []).map((x) => [x.k, x.v]));
  if (!subs?.length || !k.vapid_public || !k.vapid_private) return;
  const { default: webpush } = await import('npm:web-push@3.6.7');
  webpush.setVapidDetails('mailto:familienplaner@castellettodehipf.at', k.vapid_public, k.vapid_private);
  for (const s of subs) {
    await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
      JSON.stringify({ title: 'Sicherung fehlgeschlagen', body: why, url: APP + '#verwaltung', tag: 'sicherung' }), { TTL: 24 * 3600 })
      .catch((e: Error) => console.warn('push failed', e.message));
  }
  await setState({ notified_at: new Date().toISOString() });
}
async function view() {
  const st = await getState();
  if (!st) return { connected: false };
  const { last_ok, last_file, last_url, last_size, last_error, folder_id } = st;
  return { connected: true, last_ok, last_file, last_url, last_size, last_error, folder_url: folder_id && 'https://drive.google.com/drive/folders/' + folder_id };
}

Deno.serve(async (req) => {
  const headers = { ...cors(req.headers.get('origin')), 'Content-Type': 'application/json' };
  if (req.method === 'OPTIONS') return new Response('ok', { headers });
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
  const body = await req.json().catch(() => ({}));
  const action = body.action || 'status';

  try {
    if (action === 'cron') {
      const { data: c } = await admin.from('push_config').select('v').eq('k', 'cron').maybeSingle();
      if (!c?.v || req.headers.get('x-cron') !== c.v) return json({ error: 'forbidden' }, 403);
      const st = await getState();
      if (!st) return json({ skipped: 'not_connected' });
      if (sameMonth(st.last_ok)) return json({ skipped: 'done' });
      try { await run(st); } catch (e) { await notify(st, (e as Error).message); throw e; }
      return json({ ok: true });
    }

    const jwt = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
    const { data: { user }, error } = await admin.auth.getUser(jwt);
    if (error || !user) return json({ error: 'Deine Anmeldung ist abgelaufen. Bitte einmal abmelden und wieder anmelden.' }, 401);
    const { data: allowed } = await admin.from('allowed_emails').select('role').eq('email', (user.email || '').toLowerCase()).maybeSingle();
    if (allowed?.role !== 'admin') return json({ error: 'Nur der Admin kann die Sicherung verwalten.' }, 403);

    if (action === 'connect') {
      if (typeof body.refresh_token !== 'string' || !body.refresh_token) return json({ error: 'Google hat keinen dauerhaften Zugriff mitgeschickt.' }, 400);
      await accessToken(body.refresh_token);
      const { error: e } = await admin.from('backup_state').upsert({ id: true, user_id: user.id, refresh_token: body.refresh_token });
      if (e) throw new Error('Datenbank: ' + e.message);
    } else if (action === 'disconnect') {
      const { error: e } = await admin.from('backup_state').delete().eq('id', true);
      if (e) throw new Error('Datenbank: ' + e.message);
    } else if (action !== 'run' && action !== 'status') return json({ error: 'unknown_action' }, 400);

    if (action === 'connect' || action === 'run') {
      const st = await getState();
      if (!st) return json({ error: 'Google Drive ist noch nicht verbunden.' }, 400);
      await run(st);
    }
    return json(await view());
  } catch (e) {
    console.error('backup', action, (e as Error).message);
    return json({ error: (e as Error).message }, 502);
  }
});
