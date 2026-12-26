// Home Assistant für den Familienplaner.
// Der Token liegt in public.server_secrets (ha_token), die URL in settings.ha_url, die freigegebenen Geräte in settings.ha_entities (JSON-Liste).
// action "states": Zustand der freigegebenen Geräte; "all": alle Geräte zur Auswahl (nur Admin);
// action "toggle": Licht, Schalter, Ventilator oder Helfer umschalten; "run": Szene, Skript oder Taste auslösen (nur Erwachsene).
// Schlösser, Heizung und alles andere werden nur angezeigt.
import { createClient } from 'npm:@supabase/supabase-js@2';

const ORIGINS = ['https://family.castellettodehipf.at', 'https://millencolin9.github.io'];
const cors = (origin: string | null) => ({
  'Access-Control-Allow-Origin': origin && ORIGINS.includes(origin) ? origin : ORIGINS[0],
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
});
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || (() => { try { return JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default; } catch { return undefined; } })();
const admin = createClient(Deno.env.get('SUPABASE_URL')!, serviceKey!, { auth: { persistSession: false } });
const TOGGLE = ['light', 'switch', 'fan', 'input_boolean'];
const RUN = ['scene', 'script', 'button', 'input_button'];

Deno.serve(async (req) => {
  const headers = { ...cors(req.headers.get('origin')), 'Content-Type': 'application/json' };
  if (req.method === 'OPTIONS') return new Response('ok', { headers });
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });

  const jwt = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
  const { data: { user }, error } = await admin.auth.getUser(jwt);
  if (error || !user) return json({ error: 'not_signed_in' }, 401);
  const { data: me } = await admin.from('allowed_emails').select('role').eq('email', (user.email || '').toLowerCase()).maybeSingle();
  if (!me) return json({ error: 'not_allowed' }, 403);

  const body = await req.json().catch(() => ({}));
  const [{ data: st }, { data: tok }] = await Promise.all([
    admin.from('settings').select('k,v').in('k', ['ha_url', 'ha_entities', 'ha_adult_only']),
    admin.from('server_secrets').select('v').eq('k', 'ha_token').maybeSingle()]);
  const S = Object.fromEntries((st || []).map((r) => [r.k, r.v]));
  const base = (S.ha_url || '').replace(/\/+$/, '');
  if (!base || !tok?.v) return json({ error: 'not_configured' }, 409);
  let chosen: string[] = []; try { chosen = JSON.parse(S.ha_entities || '[]'); } catch { chosen = []; }
  let adultOnly: string[] = []; try { adultOnly = JSON.parse(S.ha_adult_only || '[]'); } catch { adultOnly = []; }

  const ha = async (path: string, init: RequestInit = {}) => {
    const r = await fetch(base + path, { ...init, headers: { Authorization: 'Bearer ' + tok.v, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error('ha_' + r.status);
    return r.json();
  };
  const slim = (s: any) => ({ id: s.entity_id, name: s.attributes?.friendly_name || s.entity_id, state: s.state, unit: s.attributes?.unit_of_measurement || '', cls: s.attributes?.device_class || '', cur: s.attributes?.current_temperature ?? null, target: s.attributes?.temperature ?? null, title: [s.attributes?.media_artist, s.attributes?.media_title].filter(Boolean).join(' – ') || null });

  try {
    if (body.action === 'all') {
      if (me.role !== 'admin') return json({ error: 'forbidden' }, 403);
      const all = await ha('/api/states');
      return json({ entities: all.map(slim).sort((a: any, b: any) => a.id.localeCompare(b.id)) });
    }
    if (body.action === 'lock') {
      const id = String(body.entity_id || '');
      if (!chosen.includes(id) || !id.startsWith('lock.')) return json({ error: 'not_shared' }, 403);
      if (me.role === 'kind') return json({ error: 'adults_only' }, 403);
      await ha(`/api/services/lock/${body.mode === 'unlock' ? 'unlock' : 'lock'}`, { method: 'POST', body: JSON.stringify({ entity_id: id }) });
      return json({ ok: true });
    }
    if (body.action === 'media') {
      const id = String(body.entity_id || '');
      if (!chosen.includes(id) || !id.startsWith('media_player.')) return json({ error: 'not_shared' }, 403);
      if (me.role === 'kind') return json({ error: 'adults_only' }, 403);
      await ha('/api/services/media_player/media_play_pause', { method: 'POST', body: JSON.stringify({ entity_id: id }) });
      return json({ ok: true });
    }
    if (body.action === 'toggle' || body.action === 'run') {
      const id = String(body.entity_id || ''), domain = id.split('.')[0];
      if (!chosen.includes(id)) return json({ error: 'not_shared' }, 403);
      if (body.action === 'toggle' && !TOGGLE.includes(domain)) return json({ error: 'read_only' }, 403);
      if (me.role === 'kind' && adultOnly.includes(id)) return json({ error: 'adults_only' }, 403);
      if (body.action === 'run' && (!RUN.includes(domain) || me.role === 'kind')) return json({ error: 'forbidden' }, 403);
      const service = body.action === 'toggle' ? 'toggle' : domain === 'scene' || domain === 'script' ? 'turn_on' : 'press';
      await ha(`/api/services/${domain}/${service}`, { method: 'POST', body: JSON.stringify({ entity_id: id }) });
      await new Promise((r) => setTimeout(r, 600));
    }
    const all = new Map((await ha('/api/states')).map((x: any) => [x.entity_id, x]));
    const states = chosen.map((id) => all.has(id) ? slim(all.get(id)) : { id, name: id, state: 'unavailable', unit: '', cls: '' });
    // Raum und Stockwerk aus Home Assistant, in der Reihenfolge der Stockwerke und Räume dort
    const tpl = '{% set ids = ' + JSON.stringify(chosen.filter((x) => /^[a-z_]+\.[a-z0-9_]+$/.test(x))) + ' %}{% set fl = floors() %}{% set out = namespace(d={}, f=none) %}{% for i in ids %}{% set a = area_id(i) %}{% set out.f = none %}'
      + '{% for x in fl %}{% if a and a in floor_areas(x) and out.f is none %}{% set out.f = x %}{% endif %}{% endfor %}{% set f = out.f %}'
      + "{% set out.d = dict(out.d, **{i: [area_name(a) if a else '', floor_name(f) if f else '', fl.index(f) if f else 99, floor_areas(f).index(a) if f else 99]}) %}{% endfor %}{{ out.d | tojson }}";
    let areas = {};
    try {
      const r = await fetch(base + '/api/template', { method: 'POST', headers: { Authorization: 'Bearer ' + tok.v, 'Content-Type': 'application/json' }, body: JSON.stringify({ template: tpl }), signal: AbortSignal.timeout(8000) });
      if (r.ok) areas = JSON.parse(await r.text());
    } catch { areas = {}; }
    return json({ states, areas, canRun: me.role !== 'kind', locked: me.role === 'kind' ? adultOnly : [] });
  } catch (e) {
    return json({ error: (e as Error).message || 'ha_error' }, 502);
  }
});
