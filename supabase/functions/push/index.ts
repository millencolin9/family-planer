// Push-Benachrichtigungen für den Familienplaner.
// action "key": öffentlicher VAPID-Schlüssel (wird beim ersten Aufruf erzeugt und in push_config gespeichert)
// action "test": Testnachricht an die eigenen Geräte
// action "cron": stündlich von pg_cron; 7 Uhr Tagesüberblick, 18 Uhr offene Ämtchen für die Kinder (Zeit Wien)
// action "chat": vom Datenbank-Trigger bei jeder Chat-Nachricht; geht an alle außer dem Absender
import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2';

const ORIGINS = ['https://family.castellettodehipf.at', 'https://millencolin9.github.io'];
const APP = 'https://family.castellettodehipf.at/';
const cors = (origin: string | null) => ({
  'Access-Control-Allow-Origin': origin && ORIGINS.includes(origin) ? origin : ORIGINS[0],
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
});
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || (() => { try { return JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default; } catch { return undefined; } })();
const admin = createClient(Deno.env.get('SUPABASE_URL')!, serviceKey!, { auth: { persistSession: false } });

async function cfg(k: string) { const { data } = await admin.from('push_config').select('v').eq('k', k).maybeSingle(); return data?.v as string | undefined; }
async function vapid() {
  let pub = await cfg('vapid_public'), priv = await cfg('vapid_private');
  if (!pub || !priv) {
    const k = webpush.generateVAPIDKeys();
    await admin.from('push_config').upsert([{ k: 'vapid_public', v: k.publicKey }, { k: 'vapid_private', v: k.privateKey }]);
    pub = k.publicKey; priv = k.privateKey;
  }
  webpush.setVapidDetails('mailto:familienplaner@castellettodehipf.at', pub, priv);
  return pub;
}
async function sendTo(userId: string, msg: { title: string; body: string; url?: string; tag?: string }) {
  const { data: subs } = await admin.from('push_subs').select('*').eq('user_id', userId);
  let sent = 0;
  for (const s of subs || []) {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify({ url: APP, ...msg }), { TTL: 6 * 3600 });
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await admin.from('push_subs').delete().eq('id', s.id);
      else console.warn('push failed', code, (e as Error).message);
    }
  }
  return sent;
}

// Datum und Stunde in Wien
function vienna(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Vienna', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(d).map((x) => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, hour: +p.hour };
}
const addDay = (ymd: string, n: number) => { const d = new Date(ymd + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const mondayOf = (ymd: string) => { const d = new Date(ymd + 'T12:00:00Z'); return addDay(ymd, -((d.getUTCDay() + 6) % 7)); };

async function recipients() {
  const { data: subs } = await admin.from('push_subs').select('user_id');
  const ids = [...new Set((subs || []).map((s) => s.user_id as string))];
  const out: { id: string; role: string; member_id: number | null }[] = [];
  for (const id of ids) {
    const { data } = await admin.auth.admin.getUserById(id);
    const email = (data?.user?.email || '').toLowerCase();
    const { data: a } = await admin.from('allowed_emails').select('role,member_id').eq('email', email).maybeSingle();
    if (a) out.push({ id, role: a.role, member_id: a.member_id });
  }
  return out;
}

async function morning(today: string) {
  const [{ data: bdays }, { data: todos }, { data: meal }] = await Promise.all([
    admin.from('birthdays').select('name,day,kind,year_known'),
    admin.from('todos').select('title,member_id,due').eq('done', false).not('due', 'is', null).lte('due', today),
    admin.from('meals').select('text').eq('day', today).maybeSingle()]);
  // Geburtstage und Jahrestage nur am Tag selbst; der 29. Februar zählt in Nicht-Schaltjahren als 1. März (wie in der App)
  const year = +today.slice(0, 4), leap = new Date(Date.UTC(year, 1, 29)).getUTCMonth() === 1;
  const bdLines: string[] = [];
  for (const b of bdays || []) {
    const md = b.day.slice(5) === '02-29' && !leap ? '03-01' : b.day.slice(5);
    if (md !== today.slice(5)) continue;
    const age = b.year_known ? year - +b.day.slice(0, 4) : null;
    bdLines.push(`${b.name} heute${b.kind === 'Geburtstag' ? (age ? ` (wird ${age})` : ' Geburtstag') : (age ? ` (${age}. Jahrestag)` : ' Jahrestag')}`);
  }
  let n = 0;
  for (const r of await recipients()) {
    const mine = (todos || []).filter((t) => t.member_id == null || t.member_id === r.member_id || r.role !== 'kind');
    const lines = [...bdLines];
    if (mine.length) lines.push(`${mine.length} To-do${mine.length > 1 ? 's' : ''} fällig: ${mine.slice(0, 3).map((t) => t.title).join(', ')}${mine.length > 3 ? ' …' : ''}`);
    if (meal?.text) lines.push(`Essen: ${meal.text}`);
    if (!lines.length) continue;
    n += await sendTo(r.id, { title: 'Guten Morgen', body: lines.join('\n'), tag: 'morgen-' + today });
  }
  return n;
}
async function evening(today: string) {
  const mon = mondayOf(today);
  const [{ data: chores }, { data: done }] = await Promise.all([
    admin.from('chores').select('id,title,member_id,points,freq').eq('active', true),
    admin.from('chore_done').select('chore_id,done_on').gte('done_on', mon)]);
  let n = 0;
  for (const r of (await recipients()).filter((x) => x.role === 'kind' && x.member_id)) {
    const open = (chores || []).filter((c) => c.member_id === r.member_id && !(done || []).some((d) => d.chore_id === c.id && (c.freq === 'tag' ? d.done_on === today : true)))
      .filter((c) => c.freq === 'tag' || today >= addDay(mon, 4)); // Wochen-Ämtchen erst ab Freitag erinnern
    if (!open.length) continue;
    const pts = open.reduce((s, c) => s + c.points, 0);
    n += await sendTo(r.id, { title: 'Ämtchen noch offen', body: `${open.map((c) => c.title).join(', ')} (${pts} Punkte warten)`, url: APP + '#aemtchen', tag: 'aemtchen-' + today });
  }
  return n;
}

async function chat(id: string) {
  const { data: m } = await admin.from('chat_messages').select('user_id,body,members(name)').eq('id', id).maybeSingle();
  if (!m) return 0;
  const name = (m.members as unknown as { name: string } | null)?.name || 'Familie';
  const body = m.body.length > 160 ? m.body.slice(0, 159) + '…' : m.body;
  const to = (await recipients()).filter((r) => r.id !== m.user_id);
  const sent = await Promise.all(to.map((r) => sendTo(r.id, { title: name, body, url: APP + '#chat', tag: 'chat-' + id })));
  return sent.reduce((a, b) => a + b, 0);
}

Deno.serve(async (req) => {
  const headers = { ...cors(req.headers.get('origin')), 'Content-Type': 'application/json' };
  if (req.method === 'OPTIONS') return new Response('ok', { headers });
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
  const body = await req.json().catch(() => ({}));
  const action = body.action || 'key';

  if (action === 'cron' || action === 'chat') {
    const token = await cfg('cron');
    if (!token || req.headers.get('x-cron') !== token) return json({ error: 'forbidden' }, 403);
    await vapid();
    if (action === 'chat') return json({ sent: await chat(String(body.id)) });
    const { day, hour } = vienna();
    if (hour === 7) return json({ morning: await morning(day) });
    if (hour === 18) return json({ evening: await evening(day) });
    return json({ skipped: hour });
  }

  const jwt = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
  const { data: { user }, error } = await admin.auth.getUser(jwt);
  if (error || !user) return json({ error: 'not_signed_in' }, 401);
  const { data: allowed } = await admin.from('allowed_emails').select('email').eq('email', (user.email || '').toLowerCase()).maybeSingle();
  if (!allowed) return json({ error: 'not_allowed' }, 403);

  const publicKey = await vapid();
  if (action === 'key') return json({ publicKey });
  if (action === 'test') return json({ sent: await sendTo(user.id, { title: 'Familienplaner', body: 'Benachrichtigungen funktionieren auf diesem Gerät.', tag: 'test' }) });
  return json({ error: 'unknown_action' }, 400);
});
