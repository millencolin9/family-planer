// Familienplaner: zeigt Google Kalender an und trägt dort ein. Login über Supabase. Design und Hilfen aus der World4You-Version übernommen.
const { SUPABASE_URL, SUPABASE_ANON_KEY } = await import(`./config.js?t=${Date.now()}`);
const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');

/* ---------- Hilfen ---------- */
const $ = (s, r) => (r || document).querySelector(s);
const ICONS = {
  cart: '<path d="M3 4h2l2.4 11h10.2l2-8H6.2"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-4 3.4-6 7-6s6.2 2 7 6"/>',
};
function icon(n) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', '18'); s.setAttribute('height', '18');
  s.setAttribute('aria-hidden', 'true'); s.innerHTML = ICONS[n];
  return s;
}
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  (function add(list) { for (const c of list) { if (c == null || c === false) continue; Array.isArray(c) ? add(c) : el.append(c.nodeType ? c : document.createTextNode(c)); } })(kids);
  return el;
}
const lab = (text, input, cls) => h('label', { class: 'f ' + (cls || '') }, text, input);
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const addDays = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; };
const mondayOf = (d) => addDays(d, -((d.getDay() + 6) % 7));
function isoWeek(d) { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7)); return Math.ceil(((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7); }
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const fmtLong = new Intl.DateTimeFormat('de-AT', { weekday: 'long', day: 'numeric', month: 'long' });
const fmtShort = new Intl.DateTimeFormat('de-AT', { day: 'numeric', month: 'short' });

const main = $('#main'), statusEl = $('#status');
function setStatus(msg) { statusEl.textContent = msg || ''; statusEl.hidden = !msg; }
let toastTimer;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 4500); }

/* ---------- Supabase ---------- */
if (!SUPABASE_URL || !SUPABASE_ANON_KEY) { main.replaceChildren(h('p', { class: 'status', text: 'Supabase ist nicht konfiguriert.' })); throw new Error('config'); }
const sb = createClient(new URL(SUPABASE_URL).origin, SUPABASE_ANON_KEY);

let session = null, events = [], calendars = [], week = mondayOf(new Date());

/* ---------- Google Kalender ---------- */
const GSCOPE = 'https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.readonly';
const TOKEN_KEY = 'fp-gtoken';
const getToken = () => { try { const t = JSON.parse(localStorage.getItem(TOKEN_KEY)); return t && t.exp > Date.now() ? t.token : null; } catch { return null; } };
const saveToken = (token) => localStorage.setItem(TOKEN_KEY, JSON.stringify({ token, exp: Date.now() + 55 * 60e3 }));
const shown = () => { try { return JSON.parse(localStorage.getItem('fp-cals')); } catch { return null; } };
class NeedGoogle extends Error {}
async function g(path, opts = {}) {
  const token = getToken();
  if (!token) throw new NeedGoogle();
  const r = await fetch('https://www.googleapis.com/calendar/v3' + path, { ...opts, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' } });
  if (r.status === 401) { localStorage.removeItem(TOKEN_KEY); throw new NeedGoogle(); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error?.message || 'Google meldet HTTP ' + r.status);
  return j;
}
async function loadCalendars() {
  const j = await g('/users/me/calendarList?minAccessRole=reader');
  calendars = j.items.map((c) => ({ id: c.id, name: c.summaryOverride || c.summary, color: c.backgroundColor, write: ['owner', 'writer'].includes(c.accessRole), primary: !!c.primary }))
    .sort((a, b) => (b.primary - a.primary) || a.name.localeCompare(b.name, 'de'));
}
function toEvent(e, cal) {
  const allDay = !!e.start.date;
  const start = allDay ? new Date(e.start.date + 'T00:00') : new Date(e.start.dateTime);
  const end = allDay ? new Date(e.end.date + 'T00:00') : new Date(e.end.dateTime);
  return { id: e.id, title: e.summary || '(ohne Titel)', start, end, allDay, cal, link: e.htmlLink, place: e.location, status: e.status };
}
async function loadEvents() {
  if (!calendars.length) await loadCalendars();
  const sel = shown(), from = addDays(week, 0), to = addDays(week, 7);
  const list = calendars.filter((c) => !sel || sel.includes(c.id));
  const parts = await Promise.all(list.map((c) => g(`/calendars/${encodeURIComponent(c.id)}/events?singleEvents=true&orderBy=startTime&maxResults=250&timeMin=${from.toISOString()}&timeMax=${to.toISOString()}`)
    .then((j) => j.items.map((e) => toEvent(e, c)), (err) => { if (err instanceof NeedGoogle) throw err; return []; })));
  events = parts.flat().filter((e) => e.status !== 'cancelled').sort((a, b) => a.start - b.start);
}
function eventsOn(day) {
  const a = day.getTime(), b = addDays(day, 1).getTime();
  return events.filter((e) => e.start.getTime() < b && e.end.getTime() > a);
}

/* ---------- Ansichten ---------- */
function chrome(title, back) {
  $('#top').hidden = false; $('#title').textContent = title;
  $('#date').textContent = fmtLong.format(new Date());
  const b = $('#back'); b.hidden = !back; b.replaceChildren(icon('back'), 'Start');
  const meta = session.user.user_metadata || {};
  $('#me').textContent = meta.full_name?.split(' ')[0] || session.user.email;
}
function tile({ key, label, route, href, ic, primary, badge }) {
  const inner = [icon(ic), h('span', { text: label })];
  const a = route ? h('a', { href: '#' + route }, inner) : h('a', { href, target: '_blank', rel: 'noopener' }, inner);
  return h('li', { class: 'tile t-' + key + (primary ? ' primary' : '') }, a, badge ? h('span', { class: 'badge', text: String(badge) }) : null);
}
function eventRow(e) {
  const time = e.allDay ? 'ganztägig' : `${hm(e.start)}–${hm(e.end)}`;
  return h('li', {},
    h('span', { class: 'dot', style: `background:${e.cal.color}` }),
    h('span', { class: 'time', text: time }),
    h('div', { class: 'grow-txt' }, h('strong', {}, h('a', { href: e.link, target: '_blank', rel: 'noopener', text: e.title })),
      h('span', { class: 'meta', text: e.cal.name + (e.place ? ' · ' + e.place : '') })));
}

async function viewStart() {
  chrome('Familienplaner', false);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  week = mondayOf(today); await loadEvents();
  const todays = eventsOn(today);
  main.replaceChildren(h('div', { class: 'stack' },
    h('ul', { class: 'tiles' },
      tile({ key: 'gnew', label: 'Kalender', route: 'kalender', ic: 'cal', primary: true, badge: todays.length || null }),
      tile({ key: 'bring', label: 'Bring! Einkauf', href: 'https://web.getbring.com/', ic: 'cart' }),
      tile({ key: 'gcal', label: 'Google Kalender', href: 'https://calendar.google.com/calendar/r', ic: 'cal' })),
    h('section', { class: 'card' },
      h('header', {}, h('h2', { text: 'Heute' }), h('a', { class: 'sub', href: '#kalender', text: 'Woche und neuer Termin' })),
      todays.length ? h('ul', { class: 'list' }, todays.map(eventRow)) : h('p', { class: 'empty', text: 'Heute steht nichts an.' }))));
}

async function viewCalendar() {
  chrome('Kalender', true);
  await loadEvents();
  const todayKey = ymd(new Date());
  const days = [...Array(7)].map((_, i) => addDays(week, i));
  const sel = shown();

  const title = h('input', { type: 'text', required: true, placeholder: 'z. B. Zahnarzt Paul', maxlength: 200 });
  const date = h('input', { type: 'date', required: true, value: todayKey >= ymd(week) && todayKey < ymd(addDays(week, 7)) ? todayKey : ymd(week) });
  const allDay = h('input', { type: 'checkbox' });
  const from = h('input', { type: 'time', value: '09:00' }), to = h('input', { type: 'time', value: '10:00' });
  allDay.addEventListener('change', () => { from.disabled = to.disabled = allDay.checked; });
  const place = h('input', { type: 'text', placeholder: 'optional', maxlength: 300 });
  const last = localStorage.getItem('fp-target');
  const target = h('select', { required: true }, calendars.filter((c) => c.write).map((c) => {
    const o = h('option', { value: c.id, text: c.name }); if (c.id === last) o.selected = true; return o;
  }));
  const form = h('form', { class: 'row' },
    lab('Termin', title, 'grow'), lab('Kalender', target, 'grow'), lab('Datum', date, 'w-date'), lab('Von', from, 'w-time'), lab('Bis', to, 'w-time'),
    h('label', { class: 'f check' }, allDay, 'ganztägig'), lab('Ort', place, 'grow'),
    h('button', { class: 'btn', type: 'submit' }, icon('plus'), 'In Google Kalender eintragen'));
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    let body;
    if (allDay.checked) body = { start: { date: date.value }, end: { date: ymd(addDays(new Date(date.value + 'T00:00'), 1)) } };
    else {
      const s = new Date(`${date.value}T${from.value}`), e = new Date(`${date.value}T${to.value}`);
      if (e <= s) { toast('"Bis" muss nach "Von" liegen.'); return; }
      body = { start: { dateTime: s.toISOString(), timeZone: tz }, end: { dateTime: e.toISOString(), timeZone: tz } };
    }
    body.summary = title.value.trim(); if (place.value.trim()) body.location = place.value.trim();
    try {
      await g(`/calendars/${encodeURIComponent(target.value)}/events`, { method: 'POST', body: JSON.stringify(body) });
      localStorage.setItem('fp-target', target.value);
      toast('Im Google Kalender eingetragen.'); render();
    } catch (err) { if (err instanceof NeedGoogle) return render(); toast('Eintragen fehlgeschlagen: ' + err.message); }
  });

  const calPick = h('div', { class: 'chips' }, calendars.map((c) => {
    const on = !sel || sel.includes(c.id);
    const b = h('button', { type: 'button', class: 'chip' + (on ? ' on' : ''), style: on ? `background:${c.color};color:#fff;border-color:transparent` : null, text: c.name });
    b.onclick = () => {
      const cur = shown() || calendars.map((x) => x.id);
      const next = cur.includes(c.id) ? cur.filter((x) => x !== c.id) : [...cur, c.id];
      localStorage.setItem('fp-cals', JSON.stringify(next)); render();
    };
    return b;
  }));

  const nav = (n) => () => { week = addDays(week, 7 * n); render(); };
  main.replaceChildren(h('div', { class: 'cols' },
    h('section', { class: 'card' },
      h('header', {}, h('h2', { text: 'Woche' }), h('a', { class: 'sub', href: 'https://calendar.google.com/calendar/r/week', target: '_blank', rel: 'noopener', text: 'In Google öffnen' })),
      h('div', { class: 'weekbar' },
        h('button', { class: 'iconbtn', type: 'button', 'aria-label': 'Vorige Woche', onclick: nav(-1) }, icon('back')),
        h('strong', { text: `KW ${isoWeek(week)} · ${fmtShort.format(week)} bis ${fmtShort.format(addDays(week, 6))}` }),
        h('button', { class: 'iconbtn', type: 'button', 'aria-label': 'Nächste Woche', onclick: nav(1) }, icon('next'))),
      h('div', { class: 'days' }, days.map((d) => {
        const list = eventsOn(d);
        return h('div', { class: 'day' + (ymd(d) === todayKey ? ' today' : '') },
          h('b', {}, WD[d.getDay()], h('small', { text: `${d.getDate()}.${d.getMonth() + 1}.` })),
          list.length ? h('ul', { class: 'list' }, list.map(eventRow)) : h('p', { class: 'empty', text: '–' }));
      })),
      h('div', { class: 'btns' }, h('button', { class: 'btn quiet small', type: 'button', onclick: () => { week = mondayOf(new Date()); render(); } }, 'Heute')),
      h('p', { class: 'grp', text: 'Angezeigte Kalender' }), calPick),
    h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Neuer Termin' })), form)));
}

function viewLogin(msg, reconnect) {
  $('#top').hidden = !reconnect;
  const btn = h('button', { class: 'btn', type: 'button' }, reconnect ? 'Google Kalender verbinden' : 'Mit Google anmelden');
  btn.onclick = async () => {
    const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname, scopes: GSCOPE } });
    if (error) setStatus('Login-Fehler: ' + error.message);
  };
  main.replaceChildren(h('section', { class: 'card login' },
    h('h1', { text: reconnect ? 'Google Kalender' : 'Familienplaner' }),
    h('p', { class: 'lead', text: reconnect ? 'Die Verbindung zu Google läuft nach einer Stunde ab. Einmal tippen, dann geht es weiter.' : 'Nur für unsere Familie.' }),
    msg ? h('p', { class: 'status', text: msg }) : null, btn));
}

/* ---------- Ablauf ---------- */
let rendering = false;
async function render() {
  if (rendering) return; rendering = true;
  try {
    if (!session) return viewLogin(loginError);
    setStatus('');
    if (location.hash === '#kalender') await viewCalendar(); else await viewStart();
  } catch (err) {
    if (err instanceof NeedGoogle) { chrome('Familienplaner', false); return viewLogin(null, true); }
    setStatus('Fehler: ' + (err.message || err));
  } finally { rendering = false; }
}

const params = new URLSearchParams(location.search + '&' + location.hash.slice(1));
const loginError = params.get('error_description') ? 'Login abgelehnt: ' + params.get('error_description') : null;
if (params.get('error_description')) history.replaceState(null, '', location.pathname);

$('#logout').onclick = () => { localStorage.removeItem(TOKEN_KEY); sb.auth.signOut(); };
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && session) render(); });
sb.auth.onAuthStateChange((_e, s) => {
  if (s?.provider_token) saveToken(s.provider_token);
  const changed = (s?.user?.id) !== (session?.user?.id); session = s;
  if (changed) { if (location.hash.includes('access_token')) history.replaceState(null, '', location.pathname); render(); }
});
session = (await sb.auth.getSession()).data.session;
if (session?.provider_token && !getToken()) saveToken(session.provider_token);
if (location.hash.includes('access_token')) history.replaceState(null, '', location.pathname);
render();
