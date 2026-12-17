// Gibt ein frisches Google-Zugriffstoken für den angemeldeten Nutzer zurück.
// Der Refresh-Token liegt in public.google_tokens (nur für den Server lesbar).
// Secrets: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET (SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY sind automatisch da).
import { createClient } from 'npm:@supabase/supabase-js@2';

const ORIGINS = ['https://family.castellettodehipf.at', 'https://millencolin9.github.io'];
const cors = (origin: string | null) => ({
  'Access-Control-Allow-Origin': origin && ORIGINS.includes(origin) ? origin : ORIGINS[0],
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
});

Deno.serve(async (req) => {
  const headers = { ...cors(req.headers.get('origin')), 'Content-Type': 'application/json' };
  if (req.method === 'OPTIONS') return new Response('ok', { headers });
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });

  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || (() => { try { return JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default; } catch { return undefined; } })();
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, serviceKey!, { auth: { persistSession: false } });
  const jwt = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
  const { data: { user }, error } = await admin.auth.getUser(jwt);
  if (error || !user) return json({ error: 'not_signed_in' }, 401);

  const { data: allowed } = await admin.from('allowed_emails').select('email').eq('email', (user.email || '').toLowerCase()).maybeSingle();
  if (!allowed) return json({ error: 'not_allowed' }, 403);

  const { data: row } = await admin.from('google_tokens').select('refresh_token').eq('user_id', user.id).maybeSingle();
  if (!row?.refresh_token) return json({ error: 'no_refresh_token' }, 404);

  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: Deno.env.get('GOOGLE_CLIENT_ID')!,
      client_secret: Deno.env.get('GOOGLE_CLIENT_SECRET')!,
      refresh_token: row.refresh_token,
      grant_type: 'refresh_token',
    }),
  });
  const t = await r.json();
  if (!r.ok) {
    if (t.error === 'invalid_grant') await admin.from('google_tokens').delete().eq('user_id', user.id);
    return json({ error: t.error || 'google_error' }, 502);
  }
  return json({ access_token: t.access_token, expires_in: t.expires_in });
});
