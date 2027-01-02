// Familienplaner: zeigt Google Kalender an und trägt dort ein. Login über Supabase. Design und Hilfen aus der World4You-Version übernommen.
const { SUPABASE_URL, SUPABASE_ANON_KEY } = await import(`./config.js?t=${Date.now()}`);
const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');

/* ---------- Hilfen ---------- */
const $ = (s, r) => (r || document).querySelector(s);
const ICONS = {
  cart: '<path d="M3 4h2l2.4 11h10.2l2-8H6.2"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
  basket: '<path d="M4 10h16l-1.6 9H5.6zM8 10l3-6M16 10l-3-6M9.5 13.5v2.5M14.5 13.5v2.5"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  card: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M7 9.5v5M10 9.5v5M12.5 9.5v5M15 9.5v5M17.5 9.5v5"/>',
  camera: '<path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13" r="3.2"/>',
  chat: '<path d="M4 5.5h16v11H11l-4.5 3.5v-3.5H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  send: '<path d="M4 12l16-7.5-5 15.5-3.5-6.5zM11.5 13.5L20 4.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>',
  grid: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M9 9.5v10M15 9.5v10"/>',
  food: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 21V3c-2.5 1.5-3.5 4.5-3.5 8H17"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z"/><path d="M4 19a2 2 0 0 1 2-2h13M9 7h6"/>',
  can: '<ellipse cx="12" cy="5.5" rx="6" ry="2.5"/><path d="M6 5.5v13c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-13M6 10c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5"/>',
  snow: '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"/>',
  phone: '<path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  edit: '<path d="M5 19l1-4 9.5-9.5 3 3L9 18z"/>',
  copy: '<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
  upload: '<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 19h14"/>',
  gear: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>',
  cloud: '<path d="M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 8.5 4.8 4.8 0 0 1 17.5 18z"/>',
  rain: '<path d="M7 14a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 4.5 4.8 4.8 0 0 1 17.5 14zM8 17l-1 3M12 17l-1 3M16 17l-1 3"/>',
  flake: '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/>',
  bolt: '<path d="M7 14a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 4.5 4.8 4.8 0 0 1 17.5 14zM12 13l-2 4h3l-1 4"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.5"/>',
  eyeoff: '<path d="M3 3l18 18M10 6a9 9 0 0 1 2-.5C18 5.5 21.5 12 21.5 12a14 14 0 0 1-3 3.6M6.4 7.4A14 14 0 0 0 2.5 12S6 18.5 12 18.5a9 9 0 0 0 3.2-.6"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
  cake: '<path d="M4 20h16v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2zM4 15.5c2 1.3 3.5 1.3 5.3 0 1.8 1.3 3.6 1.3 5.4 0 1.8 1.3 3.3 1.3 5.3 0M12 11V7.5M12 3.5c-1 1.2-1 2.4 0 3 1-.6 1-1.8 0-3z"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.5 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  doc: '<path d="M6.5 3.5h7l4 4v13h-11zM13.5 3.5v4h4M9 12.5h6M9 16h6"/>',
  power: '<path d="M12 3v8M7 6.3a7 7 0 1 0 10 0"/>',
  flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .3 2 1.2 3 2.2 3.3C11 9 11.5 6 12 3z"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  home: '<path d="M4 11l8-6.5 8 6.5M6 9.5V20h12V9.5M10 20v-5h4v5"/>',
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
const DAYS = [['Mo', 'Montag'], ['Di', 'Dienstag'], ['Mi', 'Mittwoch'], ['Do', 'Donnerstag'], ['Fr', 'Freitag'], ['Sa', 'Samstag'], ['So', 'Sonntag']];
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
let refreshing = null;
async function refreshToken() {
  refreshing ||= sb.functions.invoke('google-token', { method: 'POST' }).then(({ data, error }) => {
    refreshing = null;
    if (error || !data?.access_token) return null;
    localStorage.setItem(TOKEN_KEY, JSON.stringify({ token: data.access_token, exp: Date.now() + (data.expires_in - 120) * 1000 }));
    return data.access_token;
  });
  return refreshing;
}
async function g(path, opts = {}, retried = false) {
  const token = getToken() || await refreshToken();
  if (!token) throw new NeedGoogle();
  const r = await fetch('https://www.googleapis.com/calendar/v3' + path, { ...opts, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' } });
  if (r.status === 401) { localStorage.removeItem(TOKEN_KEY); if (!retried) return g(path, opts, true); throw new NeedGoogle(); }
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
  return { id: e.id, title: e.summary || '(ohne Titel)', start, end, allDay, cal, link: e.htmlLink, place: e.location, status: e.status, type: e.eventType };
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
// back: true = zurück zum Start, oder [Ziel, Beschriftung] für Unterseiten wie ['essen', 'Essen']
function chrome(title, back) {
  $('#top').hidden = false; $('#title').textContent = title;
  $('#date').textContent = fmtLong.format(new Date());
  const [to, text] = Array.isArray(back) ? back : ['start', 'Start'];
  const b = $('#back'); b.hidden = !back; b.href = '#' + to; b.replaceChildren(icon('back'), text);
  const meta = session?.user.user_metadata || {};
  $('#me').textContent = (me?.member_id && memberName(me.member_id)) || meta.full_name?.split(' ')[0] || session?.user.email || 'offline';
}
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
// Auf dem iPhone die installierte Bring!-App öffnen: zuerst das App-Kürzel, sonst über den App Store (dort "Öffnen").
function openBring(ev) {
  if (!IOS) return;
  ev.preventDefault();
  let left = false;
  const onHide = () => { left = true; };
  document.addEventListener('visibilitychange', onHide, { once: true });
  location.href = 'bring://';
  setTimeout(() => { document.removeEventListener('visibilitychange', onHide); if (!left && !document.hidden) location.href = 'itms-apps://apps.apple.com/app/id580669177'; }, 1200);
}
function tile({ key, cls, label, route, href, ic, primary, badge }) {
  const inner = [icon(ic), h('span', { text: label })];
  const a = route ? h('a', { href: '#' + route }, inner) : h('a', { href, target: '_blank', rel: 'noopener', onclick: key === 'bring' ? openBring : null }, inner);
  return h('li', { 'data-key': key, class: 'tile t-' + (cls || key) + (primary ? ' primary' : '') }, a, badge ? h('span', { class: 'badge', text: String(badge) }) : null);
}
function eventRow(e) {
  const time = e.allDay ? 'ganztägig' : `${hm(e.start)}–${hm(e.end)}`;
  return h('li', {},
    h('span', { class: 'dot', style: `background:${e.cal.color}` }),
    h('span', { class: 'time', text: time }),
    h('div', { class: 'grow-txt' }, h('strong', {}, h('a', { href: e.link, target: '_blank', rel: 'noopener', text: e.title })),
      h('span', { class: 'meta', text: e.cal.name + (e.place ? ' · ' + e.place : '') })));
}

async function q(promise) { const { data, error } = await promise; if (error) throw error; return data; }
let members = [], me = null, settings = {}, prefs = {}, links = [];
async function loadBase(force) {
  if (me && !force) return;
  const email = session.user.email.toLowerCase();
  const [m, acc, st, pf, ln] = await Promise.all([
    q(sb.from('members').select('id,name,is_kid,sort').order('sort')),
    q(sb.from('allowed_emails').select('email,role,member_id').eq('email', email).maybeSingle()),
    q(sb.from('settings').select('k,v')), q(sb.from('prefs').select('k,v')), q(sb.from('links').select('*').order('id'))]);
  members = m; me = acc || { role: 'kind', member_id: null }; links = ln;
  settings = Object.fromEntries(st.map((r) => [r.k, r.v])); prefs = Object.fromEntries(pf.map((r) => [r.k, r.v]));
}
const adult = () => me && me.role !== 'kind';
const admin = () => me && me.role === 'admin';
async function setPref(k, v) { prefs[k] = v; await save(sb.from('prefs').upsert({ user_id: session.user.id, k, v })); }
const memberName = (id) => members.find((m) => m.id === id)?.name || '';

const GREET = ['Hallo {n}!', 'Servus {n}!', 'Grüß dich, {n}!', 'Hi {n}!', 'Schön, dass du da bist, {n}!', 'Griaß di, {n}!', 'Hey {n}, alles klar?', 'Willkommen daheim, {n}!',
  'Hallöchen {n}!', 'Seas {n}!', 'Na, {n}, wie geht’s?', 'Schön, dich zu sehen, {n}!', 'Ahoi {n}!', 'Hallo {n}, was steht an?', 'Grüß Gott, {n}!', 'Hey {n}!'];
function greeting() {
  const n = (me?.member_id && memberName(me.member_id)) || session.user.user_metadata?.full_name?.split(' ')[0] || '';
  if (!n) return 'Familienplaner';
  const d = new Date(), hr = d.getHours(), wd = d.getDay();
  const doy = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5);
  if (bdToday.includes(n)) return `Alles Gute zum Geburtstag, ${n}!`;
  if (hr >= 5 && hr < 10 && doy % 3 === 0) return `Guten Morgen, ${n}!`;
  if (hr >= 18 && doy % 3 === 1) return `Guten Abend, ${n}!`;
  if (wd === 1 && hr < 12) return `Guten Start in die Woche, ${n}!`;
  if (wd === 5 && hr >= 12) return `Fast Wochenende, ${n}!`;
  return GREET[(doy + (me?.member_id || 0) * 5) % GREET.length].replace('{n}', n);
}
let bdToday = [];
async function viewStart() {
  chrome(greeting(), false);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const [openTodos, meal, bdays, unread] = await Promise.all([
    q(sb.from('todos').select('id', { count: 'exact', head: false }).eq('done', false)),
    q(sb.from('meals').select('text').eq('day', ymd(today)).maybeSingle()),
    loadBirthdays().catch(() => []),
    chatUnread().catch(() => 0),
  ]);
  const soon = upcoming(bdays, 14);
  bdToday = soon.filter((x) => x.o.inDays === 0 && x.b.kind === 'Geburtstag').map((x) => x.b.name.split(' ')[0]);
  $('#title').textContent = greeting();
  let todayBox;
  try {
    week = mondayOf(today); await loadEvents();
    const todays = withoutDoubleBirthdays(eventsOn(today), soon.filter((x) => x.o.inDays === 0).map((x) => x.b));
    todayBox = todays.length ? h('ul', { class: 'list' }, todays.map(eventRow)) : h('p', { class: 'empty', text: 'Heute steht nichts im Kalender.' });
  } catch (err) {
    if (!(err instanceof NeedGoogle)) throw err;
    todayBox = h('div', { class: 'btns' }, h('button', { class: 'btn quiet small', type: 'button', onclick: () => connectGoogle() }, icon('cal'), 'Google Kalender verbinden'));
  }
  await sorting;
  const tiles = h('ul', { class: 'tiles' }, orderedTiles(openTodos.length, soon.length, 'tiles', unread).filter((t) => !t.hidden).map((t) => t.key === 'wetter' ? weatherTile() : t.key === 'haus' ? haTile() : tile(t)));
  sortable(tiles, 'tiles');
  main.replaceChildren(h('div', { class: 'stack' },
    tiles,
    h('section', { class: 'card' },
      h('header', {}, h('h2', { text: 'Heute' }), h('a', { class: 'sub', href: '#kalender', text: 'Woche und neuer Termin' })),
      todayBox,
      h('p', { class: 'sub' }, icon('food'), ' Essen: ', h('strong', { text: meal?.text || 'noch offen' }))),
    soon.length ? h('section', { class: 'card' },
      h('header', {}, h('h2', { text: 'Demnächst' }), h('a', { class: 'sub', href: '#geburtstage', text: 'Alle Geburtstage' })),
      h('ul', { class: 'list' }, soon.map((x) => bdRow(x)))) : null));
}

/* ---------- Kacheln ---------- */
function allTiles(openCount, soonCount, unread) {
  const t = [
    { key: 'gnew', label: 'Kalender', route: 'kalender', ic: 'cal' },
    { key: 'todo', label: 'To-do', route: 'todo', ic: 'check', badge: openCount || null },
    { key: 'chat', label: 'Chat', route: 'chat', ic: 'chat', badge: unread || null },
    { key: 'stundenplan', label: 'Stundenplan', route: 'stundenplan', ic: 'grid' },
    { key: 'essen', label: 'Essen', route: 'essen', ic: 'food' },
    { key: 'karten', label: 'Kundenkarten', route: 'karten', ic: 'card' },
    { key: 'nummern', label: 'Nummern', route: 'nummern', ic: 'phone' },
    { key: 'aemtchen', label: 'Ämtchen', route: 'aemtchen', ic: 'star' },
    { key: 'geburtstage', label: 'Geburtstage', route: 'geburtstage', ic: 'cake', badge: soonCount || null },
    adult() ? { key: 'dokumente', label: 'Dokumente', route: 'dokumente', ic: 'doc' } : null,
    { key: 'wetter', label: 'Wetter', ic: 'sun' },
    settings.ha_url ? { key: 'haus', label: 'Zuhause', route: 'haus', ic: 'home' } : null,
    { key: 'gcal', label: 'Google Kalender', href: 'https://calendar.google.com/calendar/r', ic: 'cal' },
    ...links.map((l) => ({ key: 'link-' + l.id, cls: 'link', label: l.label, href: l.url, ic: 'link' })),
    { key: 'verwaltung', label: adult() ? 'Familienverwaltung' : 'Einstellungen', route: 'verwaltung', ic: 'gear' },
  ].filter(Boolean);
  return t;
}
// Unterkacheln der Seite Essen
function essenTiles() {
  return [
    { key: 'plan', cls: 'essen', label: 'Essensplan', route: 'essensplan', ic: 'food' },
    { key: 'rezepte', label: 'Rezepte', route: 'rezepte', ic: 'book' },
    adult() ? { key: 'haushalt', label: 'Gefriertruhe', route: 'truhe', ic: 'snow' } : null,
    adult() ? { key: 'vorrat', label: 'Vorräte', route: 'vorrat', ic: 'can' } : null,
    { key: 'einkauf', label: 'Einkaufsliste', route: 'einkauf', ic: 'basket', badge: shopRows().filter((r) => r.open).length || null },
    { key: 'karten', label: 'Kundenkarten', route: 'karten', ic: 'card' },
    { key: 'bring', label: 'Bring! Einkauf', href: 'https://web.getbring.com/', ic: 'cart' },
  ].filter(Boolean);
}
// Reihenfolge, Namen und Ausblenden je Person: prefs.tiles für den Start, prefs.essenTiles für Essen
function orderedTiles(openCount, soonCount, pref = 'tiles', unread = 0) {
  const t = pref === 'tiles' ? allTiles(openCount, soonCount, unread) : essenTiles(), order = prefs[pref]?.order || [], hidden = prefs[pref]?.hidden || [];
  const pos = (k) => { const i = order.indexOf(k); return i < 0 ? 1000 + t.findIndex((x) => x.key === k) : i; };
  const names = prefs[pref]?.names || {};
  return t.sort((a, b) => pos(a.key) - pos(b.key)).map((x) => ({ ...x, orig: x.label, label: names[x.key] || x.label, hidden: x.key !== 'verwaltung' && hidden.includes(x.key) }));
}
// Kachel länger halten und verschieben. Beim Ziehen werden alle nur optisch verschoben, umsortiert wird erst beim Loslassen.
let sorting = null; // läuft, solange gezogen wird; die Ansichten warten darauf, statt die Kacheln unter dem Finger auszutauschen
function sortable(ul, pref) {
  const HOLD = 400, SLOP = 8, EDGE = 80;
  let press = null, drag = null, lastDrop = 0, touch = false;
  const release = () => { clearTimeout(press?.timer); press = null; };
  const unlisten = () => { for (const [t, f] of [['pointermove', move], ['pointerup', up], ['pointercancel', up]]) window.removeEventListener(t, f); };
  const shift = (el, from, to) => { el.style.transform = from === to ? '' : `translate(${to.x - from.x}px, ${to.y - from.y}px)`; };
  function lift() {
    const { li, id, x, y } = press; press = null;
    if (!ul.isConnected) return unlisten();
    const items = [...ul.children];
    const slots = items.map((el) => { const b = el.getBoundingClientRect(); return { x: b.left, y: b.top + scrollY, cx: b.left + b.width / 2, cy: b.top + scrollY + b.height / 2 }; });
    const from = items.indexOf(li);
    drag = { li, id, items, slots, from, to: from, x, y, x0: x, y0: y + scrollY, order: items };
    sorting = new Promise((ok) => { drag.done = ok; });
    ul.classList.add('sorting'); li.classList.add('lifted');
    navigator.vibrate?.(15);
    follow(); requestAnimationFrame(edge);
  }
  function follow() {
    const { li, items, slots, from } = drag, dx = drag.x - drag.x0, dy = drag.y + scrollY - drag.y0;
    li.style.transform = `translate(${dx}px, ${dy}px) scale(1.06)`;
    const dist = (s) => Math.hypot(s.cx - slots[from].cx - dx, s.cy - slots[from].cy - dy);
    const to = slots.reduce((best, s, i) => (dist(s) < dist(slots[best]) ? i : best), drag.to);
    if (to === drag.to) return;
    drag.to = to;
    drag.order = items.filter((el) => el !== li); drag.order.splice(to, 0, li);
    drag.order.forEach((el, i) => { if (el !== li) shift(el, slots[items.indexOf(el)], slots[i]); });
  }
  // Am oberen und unteren Rand mitscrollen, aber nur so weit, wie es Kacheln gibt
  function edge() {
    if (!drag || drag.dropped) return;
    const box = ul.getBoundingClientRect(), low = innerHeight - EDGE;
    const over = drag.y < EDGE && box.top < EDGE ? drag.y - EDGE : drag.y > low && box.bottom > low ? drag.y - low : 0;
    if (over) { window.scrollBy(0, Math.max(-12, Math.min(12, over / 5))); follow(); }
    requestAnimationFrame(edge);
  }
  function move(e) {
    if (press && e.pointerId === press.id) {
      if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > SLOP) { release(); unlisten(); }
    } else if (drag && e.pointerId === drag.id) { drag.x = e.clientX; drag.y = e.clientY; follow(); }
  }
  function up(e) {
    if (press) { if (e.pointerId === press.id) { release(); unlisten(); } return; }
    if (!drag || e.pointerId !== drag.id) return;
    unlisten();
    const d = drag; d.dropped = true; lastDrop = Date.now();
    if (e.type === 'pointercancel') { d.to = d.from; d.order = d.items; d.items.forEach((el) => { el.style.transform = ''; }); }
    d.li.classList.replace('lifted', 'landing');
    shift(d.li, d.slots[d.from], d.slots[d.to]);
    setTimeout(() => {
      ul.classList.remove('sorting'); d.li.classList.remove('landing');
      d.items.forEach((el) => { el.style.transform = ''; });
      if (d.to !== d.from) {
        ul.append(...d.order);
        // Ausgeblendete Kacheln behalten ihren Platz in der Reihenfolge
        const keys = d.order.map((el) => el.dataset.key), shownKeys = new Set(keys);
        const order = orderedTiles(0, 0, pref).map((t) => (shownKeys.has(t.key) ? keys.shift() : t.key));
        setPref(pref, { ...prefs[pref], order });
      }
      drag = null; sorting = null; d.done();
    }, 180);
  }
  ul.addEventListener('pointerdown', (e) => {
    touch = e.pointerType !== 'mouse';
    if (press) { release(); unlisten(); return; } // zweiter Finger: zoomen, nicht ziehen
    const li = e.target.closest('.tile');
    if (drag || !li || e.button) return;
    press = { li, id: e.pointerId, x: e.clientX, y: e.clientY, timer: setTimeout(lift, HOLD) };
    for (const [t, f] of [['pointermove', move], ['pointerup', up], ['pointercancel', up]]) window.addEventListener(t, f);
  });
  // Solange gezogen wird, darf die Seite nicht mit dem Finger scrollen
  ul.addEventListener('touchmove', (e) => { if (drag && e.cancelable) e.preventDefault(); }, { passive: false });
  // Link-Vorschau und Link-Ziehen des Browsers kämen dem Halten in die Quere; der Rechtsklick mit der Maus bleibt
  ul.addEventListener('contextmenu', (e) => { if (touch) e.preventDefault(); });
  ul.addEventListener('dragstart', (e) => e.preventDefault());
  // Loslassen nach dem Ziehen soll die Kachel nicht öffnen
  ul.addEventListener('click', (e) => { if (drag || Date.now() - lastDrop < 400) { e.preventDefault(); e.stopPropagation(); } }, true);
  return ul;
}

/* ---------- Wetter ---------- */
const WX_ICON = (c) => c === 0 || c === 1 ? 'sun' : c <= 3 || c === 45 || c === 48 ? 'cloud' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'flake' : c >= 95 ? 'bolt' : 'rain';
const WX_TEXT = (c) => c === 0 ? 'klar' : c === 1 ? 'heiter' : c === 2 ? 'wolkig' : c === 3 ? 'bedeckt' : c === 45 || c === 48 ? 'Nebel' : c >= 95 ? 'Gewitter' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'Schnee' : 'Regen';
let W = null, wAt = 0, wLoading = false;
async function loadWeather() {
  if (wLoading || (W && Date.now() - wAt < 10 * 60e3)) return;
  wLoading = true;
  try {
    const station = (settings.wu_station || 'IGSSEN4').replace(/[^A-Za-z0-9]/g, ''), key = settings.wu_key;
    let cur = null, lat = 46.991, lon = 15.492;
    if (key) {
      const r = await fetch(`https://api.weather.com/v2/pws/observations/current?stationId=${station}&format=json&units=m&numericPrecision=decimal&apiKey=${encodeURIComponent(key)}`);
      if (r.ok) {
        const o = (await r.json()).observations?.[0];
        if (o?.metric) { cur = { temp: o.metric.temp, hum: o.humidity, wind: o.metric.windSpeed, rain: o.metric.precipTotal, source: 'station' }; lat = o.lat ?? lat; lon = o.lon ?? lon; }
      }
    }
    const f = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Europe%2FVienna&forecast_days=2`)).json();
    if (!cur) cur = { temp: f.current.temperature_2m, hum: f.current.relative_humidity_2m, wind: f.current.wind_speed_10m, source: 'forecast' };
    cur.code = f.current.weather_code;
    const d = f.daily, day = (i) => ({ code: d.weather_code[i], tmin: Math.round(d.temperature_2m_min[i]), tmax: Math.round(d.temperature_2m_max[i]), pop: d.precipitation_probability_max?.[i] });
    W = { station, link: 'https://www.wunderground.com/dashboard/pws/' + station, current: cur, today: day(0), tomorrow: day(1) };
  } catch { if (!W) W = { error: true }; }
  wAt = Date.now(); wLoading = false;
  if (!location.hash || location.hash === '#start') { document.querySelector('.tile.t-wetter')?.replaceChildren(...weatherTile().childNodes); }
}
function weatherTile() {
  loadWeather();
  const href = W?.link || 'https://www.wunderground.com/dashboard/pws/' + (settings.wu_station || 'IGSSEN4');
  let big, sub;
  if (!W) { big = '...'; sub = 'lädt'; }
  else if (W.error) { big = '–'; sub = 'nicht erreichbar'; }
  else {
    big = String(Math.round(W.current.temp)).replace('-', '−') + '°';
    sub = 'Morgen ' + W.tomorrow.tmin + ' bis ' + W.tomorrow.tmax + '°' + (W.tomorrow.pop != null ? ', ' + W.tomorrow.pop + ' % Regen' : ', ' + WX_TEXT(W.tomorrow.code));
  }
  const a = h('a', { href, target: '_blank', rel: 'noopener', title: W?.current?.source === 'station' ? 'Deine Wetterstation ' + W.station : 'Vorhersage (Open-Meteo)' },
    h('span', { class: 'wx-top' }, icon(W?.current ? WX_ICON(W.current.code) : 'cloud'), h('strong', { class: 'wx-now', text: big })), h('span', { class: 'wx-sub', text: sub }));
  return h('li', { class: 'tile wx t-wetter', 'data-key': 'wetter' }, a);
}

/* ---------- Verwaltung ---------- */
async function googleCard() {
  const { data: ok } = await sb.rpc('has_google_token');
  return h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Google Kalender' }), h('p', { class: 'sub', text: 'Deine Verbindung' })),
    h('p', { class: 'note', text: ok ? 'Dauerhaft verbunden. Du musst dich nicht neu anmelden.' : 'Noch nicht dauerhaft verbunden. Nach etwa einer Stunde fragt die App sonst wieder nach Google.' }),
    ok ? null : h('div', { class: 'btns' }, h('button', { class: 'btn small', type: 'button', onclick: () => connectGoogle() }, icon('cal'), 'Jetzt dauerhaft verbinden')));
}

/* ---------- Sicherung auf Google Drive ---------- */
const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file', DRIVE_KEY = 'fp-drive-verbinden';
async function backupFn(action, extra) {
  const { data, error } = await sb.functions.invoke('backup', { method: 'POST', body: { action, ...extra } });
  if (error) throw new Error(await error.context?.json?.().then((j) => j.error).catch(() => null) || 'Die Sicherung ist gerade nicht erreichbar.');
  return data;
}
async function connectDrive() {
  localStorage.setItem(DRIVE_KEY, String(Date.now()));
  await connectGoogle({ scopes: GSCOPE + ' ' + DRIVE_SCOPE, login_hint: session.user.email });
}
// Nach der Rückkehr von Google: Zugriff an den Server geben, der sofort die erste Sicherung macht.
async function finishDrive(token) {
  const started = +localStorage.getItem(DRIVE_KEY); localStorage.removeItem(DRIVE_KEY);
  if (!started || Date.now() - started > 15 * 60e3) return;
  toast('Erste Sicherung läuft …');
  try { await backupFn('connect', { refresh_token: token }); toast('Google Drive ist verbunden, die erste Sicherung liegt dort.'); }
  catch (err) { toast('Sicherung: ' + err.message); }
  if (location.hash === '#verwaltung') render(); else location.hash = '#verwaltung';
}
function keepSelect(keep) {
  const sel = h('select', {}, [...new Set([7, 14, 30, 60, keep])].sort((a, b) => a - b).map((n) => { const o = h('option', { value: String(n), text: n + ' Tage' }); if (n === keep) o.selected = true; return o; }));
  sel.onchange = async () => { try { await backupFn('keep', { keep: +sel.value }); toast('Gespeichert. Aufgeräumt wird bei der nächsten Sicherung.'); } catch (err) { toast(err.message); render(); } };
  return sel;
}
async function backupCard() {
  const card = h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Sicherung' }), h('p', { class: 'sub', text: 'Täglich auf Google Drive' })));
  let st; try { st = await backupFn('status'); } catch (err) { card.append(h('p', { class: 'note', text: err.message })); return card; }
  const run = (fn, ok) => async (e) => { e.target.disabled = true; try { await fn(); toast(ok); } catch (err) { toast(err.message); } render(); };
  if (!st.connected) {
    card.append(h('p', { class: 'note', text: 'Noch nicht eingerichtet. Danach sichert die App jede Nacht. Sie sieht in deinem Drive nur die Dateien, die sie selbst anlegt.' }),
      h('div', { class: 'btns' }, h('button', { class: 'btn small', type: 'button', text: 'Google Drive verbinden', onclick: connectDrive })));
    return card;
  }
  if (st.last_error) card.append(h('p', { class: 'status', text: st.last_error }));
  card.append(h('p', { class: 'note' }, st.last_ok
    ? ['Letzte Sicherung: ' + new Intl.DateTimeFormat('de-AT', { dateStyle: 'long', timeStyle: 'short' }).format(new Date(st.last_ok)) + ' (' + Math.max(1, Math.round(st.last_size / 1024)).toLocaleString('de-AT') + ' KB). ',
      h('a', { href: st.folder_url || st.last_url, target: '_blank', rel: 'noopener', text: 'In Google Drive öffnen' })]
    : 'Es gibt noch keine Sicherung.'),
  lab('So viele Tage aufheben', keepSelect(st.keep)),
  h('p', { class: 'note', text: 'Ältere Sicherungen kommen in den Papierkorb von Google Drive.' }),
  h('div', { class: 'btns' },
    h('button', { class: 'btn quiet small', type: 'button', text: 'Jetzt sichern', onclick: run(() => backupFn('run'), 'Sicherung liegt in Google Drive.') }),
    st.last_error ? h('button', { class: 'btn quiet small', type: 'button', text: 'Neu verbinden', onclick: connectDrive }) : null,
    h('button', { class: 'btn quiet small', type: 'button', text: 'Trennen', onclick: (e) => { if (confirm('Keine Sicherungen mehr machen? Vorhandene Sicherungen in Google Drive bleiben.')) run(() => backupFn('disconnect'), 'Sicherung ausgeschaltet.')(e); } })));
  return card;
}

/* ---------- Benachrichtigungen ---------- */
const b64u = (s) => { const p = '='.repeat((4 - s.length % 4) % 4); const r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, (c) => c.charCodeAt(0)); };
const swReady = 'serviceWorker' in navigator
  ? Promise.race([navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready), new Promise((r) => setTimeout(r, 4000, null))]).catch(() => null)
  : Promise.resolve(null);
async function pushFn(action) {
  const { data, error } = await sb.functions.invoke('push', { method: 'POST', body: { action } });
  if (error) {
    const st = error.context?.status, why = await error.context?.json?.().then((j) => j.error).catch(() => null);
    if (st === 401) throw new Error('Deine Anmeldung ist abgelaufen. Bitte einmal abmelden und wieder anmelden.');
    throw new Error('Server-Fehler ' + (st || '') + (why ? ' (' + why + ')' : ''));
  }
  return data;
}
async function pushOn() {
  const reg = await swReady; if (!reg) throw new Error('Dieser Browser kann keine Benachrichtigungen.');
  if (await Notification.requestPermission() !== 'granted') throw new Error('Benachrichtigungen wurden nicht erlaubt. Das kannst du in den Einstellungen des Geräts ändern.');
  const { publicKey } = await pushFn('key');
  const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(publicKey) });
  const j = sub.toJSON();
  const { error } = await sb.from('push_subs').upsert({ endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }, { onConflict: 'endpoint' });
  if (error) throw error;
}
async function pushOff() {
  const reg = await swReady; const sub = reg && await reg.pushManager.getSubscription();
  if (!sub) return;
  await sb.from('push_subs').delete().eq('endpoint', sub.endpoint);
  await sub.unsubscribe();
}
async function pushCard() {
  const card = h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Benachrichtigungen' }), h('p', { class: 'sub', text: 'Gilt für dieses Gerät' })));
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (!('PushManager' in window) || !('Notification' in window)) {
    card.append(h('p', { class: 'note', text: IOS && !standalone
      ? 'Auf dem iPhone gehen Benachrichtigungen nur aus der App am Home-Bildschirm: in Safari auf Teilen tippen, dann "Zum Home-Bildschirm". Öffne den Familienplaner danach von dort und schalte sie hier ein.'
      : 'Dieser Browser kann keine Benachrichtigungen.' }));
    return card;
  }
  const reg = await swReady; const sub = reg && await reg.pushManager.getSubscription();
  const run = (fn, ok) => async (e) => { e.target.disabled = true; try { await fn(); if (ok) toast(ok); } catch (err) { toast(err.message || String(err)); } render(); };
  card.append(h('p', { class: 'note', text: adult()
    ? 'Um 7 Uhr kommt ein kurzer Überblick: Geburtstage, fällige To-dos und das Essen. Nur wenn etwas ansteht. Dazu kommt jede neue Nachricht im Chat.'
    : 'Um 7 Uhr kommt ein Überblick, um 18 Uhr eine Erinnerung an offene Ämtchen. Dazu kommt jede neue Nachricht im Chat.' }),
  h('div', { class: 'btns' }, sub
    ? [h('button', { class: 'btn quiet small', type: 'button', text: 'Test senden', onclick: run(async () => { const r = await pushFn('test'); if (!r.sent) throw new Error('Kein Gerät erreicht. Schalte die Benachrichtigungen aus und wieder ein.'); }, 'Test gesendet.') }),
      h('button', { class: 'btn quiet small', type: 'button', text: 'Ausschalten', onclick: run(pushOff, 'Benachrichtigungen aus.') })]
    : h('button', { class: 'btn small', type: 'button', text: 'Benachrichtigungen einschalten', onclick: run(pushOn, 'Benachrichtigungen an.') })));
  return card;
}

async function viewVerwaltung() {
  chrome(adult() ? 'Familienverwaltung' : 'Einstellungen', true);
  const cards = [themeCard(), await googleCard(), await pushCard(), tilesCard(), tilesCard('essenTiles')];
  if (admin()) cards.push(await familyCard(), weatherCard(), await haCard(), await backupCard());
  if (adult()) cards.push(linksCard());
  main.replaceChildren(h('div', { class: 'cols' }, cards));
}
function themeCard() {
  const cur = localStorage.getItem('fp-theme') || 'auto';
  const chips = h('div', { class: 'chips' }, [['auto', 'Automatisch'], ['light', 'Hell'], ['dark', 'Dunkel']].map(([k, t]) => h('button', { class: 'chip' + (cur === k ? ' on' : ''), type: 'button', text: t, onclick: () => {
    if (k === 'auto') { localStorage.removeItem('fp-theme'); document.documentElement.removeAttribute('data-theme'); } else { localStorage.setItem('fp-theme', k); document.documentElement.setAttribute('data-theme', k); }
    render();
  } })));
  return h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Darstellung' }), h('p', { class: 'sub', text: 'Gilt nur für dieses Gerät' })), chips,
    h('p', { class: 'note', text: 'Automatisch folgt der Einstellung deines Geräts.' }));
}
function tilesCard(pref = 'tiles') {
  const list = orderedTiles(0, 0, pref), hidden = new Set(prefs[pref]?.hidden || []), names = { ...(prefs[pref]?.names || {}) };
  const persist = (order) => setPref(pref, { order, hidden: [...hidden], names }).then(render);
  const rename = (t, li) => {
    const inp = h('input', { type: 'text', maxlength: 30, value: t.label, 'aria-label': 'Neuer Name für ' + t.label });
    const done = (ok) => {
      const v = inp.value.trim();
      if (ok && v && v !== t.orig) names[t.key] = v; else if (ok) delete names[t.key];
      if (ok) persist(list.map((x) => x.key)); else render();
    };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); done(true); } if (e.key === 'Escape') done(false); });
    inp.addEventListener('blur', () => done(true), { once: true });
    li.querySelector('.grow-txt').replaceChildren(inp); inp.focus(); inp.select();
  };
  const ul = h('ul', { class: 'list' }, list.map((t, i) => {
    const li = h('li', {},
      icon(t.ic), h('div', { class: 'grow-txt' }, h('strong', { text: t.label }), t.hidden ? h('span', { class: 'meta', text: 'ausgeblendet' }) : names[t.key] ? h('span', { class: 'meta', text: 'statt ' + t.orig }) : null),
      h('button', { class: 'iconbtn', type: 'button', 'aria-label': t.label + ' umbenennen', onclick: () => rename(t, li) }, icon('edit')),
      h('button', { class: 'iconbtn', type: 'button', 'aria-label': t.label + ' nach oben', disabled: i === 0, onclick: () => { const o = list.map((x) => x.key); [o[i - 1], o[i]] = [o[i], o[i - 1]]; persist(o); } }, icon('up')),
      h('button', { class: 'iconbtn', type: 'button', 'aria-label': t.label + ' nach unten', disabled: i === list.length - 1, onclick: () => { const o = list.map((x) => x.key); [o[i + 1], o[i]] = [o[i], o[i + 1]]; persist(o); } }, icon('down')),
      t.key === 'verwaltung' ? h('span', { class: 'iconbtn' }) : h('button', { class: 'iconbtn', type: 'button', 'aria-label': t.label + (t.hidden ? ' einblenden' : ' ausblenden'), onclick: () => { hidden.has(t.key) ? hidden.delete(t.key) : hidden.add(t.key); persist(list.map((x) => x.key)); } }, icon(t.hidden ? 'eyeoff' : 'eye')));
    return li;
  }));
  const [title, sub] = pref === 'tiles' ? ['Ansicht ändern', 'Kacheln umbenennen, anordnen und ausblenden, nur für dich'] : ['Kacheln unter Essen', 'Umbenennen, anordnen und ausblenden, nur für dich'];
  return h('section', { class: 'card' }, h('header', {}, h('h2', { text: title }), h('p', { class: 'sub', text: sub })), ul,
    h('p', { class: 'note', text: `Schneller geht es direkt ${pref === 'tiles' ? 'am Start' : 'auf der Seite Essen'}: Kachel länger halten und an die neue Stelle ziehen.` }));
}
const ROLES = { admin: 'Admin', eltern: 'Eltern', kind: 'Kind' };
async function familyCard() {
  const accs = await q(sb.from('allowed_emails').select('email,role,member_id').order('email'));
  const ul = h('ul', { class: 'list' }, accs.map((a) => {
    const role = h('select', { 'aria-label': 'Rolle von ' + a.email, disabled: a.email === session.user.email.toLowerCase() }, Object.entries(ROLES).map(([k, t]) => { const o = h('option', { value: k, text: t }); if (k === a.role) o.selected = true; return o; }));
    role.onchange = () => act(sb.from('allowed_emails').update({ role: role.value }).eq('email', a.email), 'Rolle geändert.').then(() => loadBase(true));
    const who = h('select', { 'aria-label': 'Person von ' + a.email }, h('option', { value: '', text: '–' }), members.map((m) => { const o = h('option', { value: String(m.id), text: m.name }); if (m.id === a.member_id) o.selected = true; return o; }));
    who.onchange = () => act(sb.from('allowed_emails').update({ member_id: who.value ? +who.value : null }).eq('email', a.email));
    return h('li', { class: 'acc' }, h('div', { class: 'grow-txt' }, h('strong', { text: memberName(a.member_id) || a.email }), h('span', { class: 'meta', text: a.email })),
      h('div', { class: 'w-date' }, who), h('div', { class: 'w-date' }, role),
      a.email === session.user.email.toLowerCase() ? h('span', { class: 'iconbtn' }) : h('button', { class: 'iconbtn del', type: 'button', 'aria-label': a.email + ' entfernen', onclick: () => {
        if (confirm(`${a.email} den Zugang entziehen?`)) act(sb.from('allowed_emails').delete().eq('email', a.email), 'Zugang entfernt.');
      } }, icon('x')));
  }));
  const name = h('input', { type: 'text', maxlength: 40, required: true, placeholder: 'z. B. Oma' });
  const email = h('input', { type: 'email', maxlength: 190, required: true, placeholder: 'name@gmail.com', autocomplete: 'off' });
  const role = h('select', {}, h('option', { value: 'eltern', text: 'Eltern' }), h('option', { value: 'kind', text: 'Kind' }));
  const form = h('form', { class: 'row' }, lab('Name', name, 'grow'), lab('Google-Adresse', email, 'grow'), lab('Rolle', role, 'w-date'), h('button', { class: 'btn', type: 'submit', text: 'Freischalten' }));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const n = name.value.trim(), mail = email.value.trim().toLowerCase();
    let m = members.find((x) => x.name.toLowerCase() === n.toLowerCase());
    if (!m) {
      const { data, error } = await sb.from('members').insert({ name: n, is_kid: role.value === 'kind', sort: members.length + 1 }).select().single();
      if (error) { toast('Das hat nicht geklappt: ' + error.message); return; }
      m = data;
    }
    if (await act(sb.from('allowed_emails').insert({ email: mail, role: role.value, member_id: m.id }), n + ' ist freigeschaltet.')) await loadBase(true);
  });
  return h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Familie und Zugänge' }), h('p', { class: 'sub', text: 'Nur diese Google-Adressen kommen hinein' })), ul, form,
    h('p', { class: 'note', text: 'Admin: alles inklusive dieser Seite. Eltern: alles außer Familie und Wetter-Einstellungen. Kinder: keine Gefriertruhe und Hakentabelle, Essen, Nummern und Stundenplan nur ansehen, To-dos nur eigene und gemeinsame. Das prüft die Datenbank, nicht nur die Oberfläche.' }));
}
function weatherCard() {
  const station = h('input', { type: 'text', maxlength: 20, value: settings.wu_station || 'IGSSEN4' });
  const key = h('input', { type: 'password', maxlength: 64, autocomplete: 'off', placeholder: settings.wu_key ? 'gespeichert, zum Ändern neu eingeben' : 'API-Schlüssel von Wunderground' });
  const form = h('form', { class: 'row' }, lab('Station', station, 'w-date'), lab('API-Schlüssel', key, 'grow'), h('button', { class: 'btn', type: 'submit', text: 'Speichern' }));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const rows = [{ k: 'wu_station', v: station.value.trim().replace(/[^A-Za-z0-9]/g, '') }];
    if (key.value.trim()) rows.push({ k: 'wu_key', v: key.value.trim() });
    W = null; wAt = 0;
    if (await act(sb.from('settings').upsert(rows), 'Wetter-Einstellungen gespeichert.')) await loadBase(true);
  });
  return h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Wetter' }), h('p', { class: 'sub', text: settings.wu_key ? 'Station verbunden' : 'Ohne Schlüssel: Vorhersage von Open-Meteo' })), form,
    h('p', { class: 'note' }, 'Den Schlüssel findest du auf wunderground.com unter ', h('a', { href: 'https://www.wunderground.com/member/api-keys', target: '_blank', rel: 'noopener', text: 'Mitglied → API Keys' }), '. Er ist für Stationsbesitzer kostenlos. Die Vorhersage für morgen kommt immer von Open-Meteo.'),
    settings.wu_key ? h('div', {}, h('button', { class: 'btn quiet small', type: 'button', text: 'Schlüssel entfernen', onclick: async () => { W = null; wAt = 0; if (await act(sb.from('settings').delete().eq('k', 'wu_key'), 'Schlüssel entfernt.')) await loadBase(true); } })) : null);
}
function linksCard() {
  const ul = h('ul', { class: 'list' }, links.length ? links.map((l) => h('li', {}, h('div', { class: 'grow-txt' }, h('strong', { text: l.label }), h('span', { class: 'meta', text: l.url })),
    h('button', { class: 'iconbtn del', type: 'button', 'aria-label': l.label + ' entfernen', onclick: async () => { if (await act(sb.from('links').delete().eq('id', l.id))) await loadBase(true); } }, icon('x')))) : h('li', {}, h('p', { class: 'empty', text: 'Keine eigenen Links.' })));
  const label = h('input', { type: 'text', maxlength: 40, required: true, placeholder: 'z. B. Schule' });
  const url = h('input', { type: 'url', required: true, placeholder: 'https://...' });
  const form = h('form', { class: 'row' }, lab('Name', label, 'grow'), lab('Adresse', url, 'grow'), h('button', { class: 'btn', type: 'submit', text: 'Speichern' }));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!url.value.trim().startsWith('https://')) { toast('Die Adresse muss mit https:// beginnen.'); return; }
    if (await act(sb.from('links').insert({ label: label.value.trim(), url: url.value.trim() }))) await loadBase(true);
  });
  return h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Eigene Links' }), h('p', { class: 'sub', text: 'Erscheinen als Kacheln für alle' })), ul, form);
}

/* ---------- To-do ---------- */
let todoFilter = 0;
// Kinder können Aufgaben nur für sich selbst oder für alle eintragen
const todoWho = () => h('select', {}, h('option', { value: '', text: 'Alle' }), members.filter((m) => adult() || m.id === me.member_id).map((m) => h('option', { value: String(m.id), text: m.name })));
async function viewTodo() {
  chrome('To-do', true);
  const todos = await q(sb.from('todos').select('*').order('done').order('due', { nullsFirst: false }).order('id'));
  const title = h('input', { type: 'text', maxlength: 120, required: true, placeholder: 'z. B. Zimmer aufräumen' });
  const who = todoWho();
  const due = h('input', { type: 'date' });
  const form = h('form', { class: 'row' }, lab('Aufgabe', title, 'grow'), lab('Wer', who, 'grow'), lab('Bis', due, 'w-date'), h('button', { class: 'btn', type: 'submit', text: 'Hinzufügen' }));
  form.addEventListener('submit', (e) => { e.preventDefault(); act(sb.from('todos').insert({ title: title.value.trim(), member_id: who.value ? +who.value : null, due: due.value || null })); });
  const chips = h('div', { class: 'chips' },
    h('button', { class: 'chip' + (!todoFilter ? ' on' : ''), type: 'button', text: 'Alle', onclick: () => { todoFilter = 0; render(); } }),
    members.map((m) => h('button', { class: 'chip' + (todoFilter === m.id ? ' on' : ''), type: 'button', text: m.name, onclick: () => { todoFilter = m.id; render(); } })));
  const vis = todos.filter((t) => !todoFilter || t.member_id === todoFilter);
  const t0 = ymd(new Date());
  const ul = h('ul', { class: 'list' }, vis.length ? vis.map((t) => {
    const cb = h('input', { type: 'checkbox', 'aria-label': t.title + (t.done ? ' wieder öffnen' : ' abhaken') });
    cb.checked = t.done; cb.onchange = () => act(sb.from('todos').update({ done: cb.checked }).eq('id', t.id));
    let chip = null;
    if (t.due && !t.done) { const late = t.due < t0; chip = h('span', { class: 'chip' + (late ? ' warn' : ''), text: t.due === t0 ? 'heute' : (late ? 'überfällig ' : '') + fmtShort.format(new Date(t.due + 'T00:00')) }); }
    return h('li', { class: t.done ? 'done' : '' }, cb,
      h('div', { class: 'grow-txt' }, h('strong', { text: t.title }), h('span', { class: 'meta', text: t.member_id ? memberName(t.member_id) : 'für alle' })),
      chip, h('button', { class: 'iconbtn del', type: 'button', 'aria-label': t.title + ' löschen', onclick: () => act(sb.from('todos').delete().eq('id', t.id)) }, icon('x')));
  }) : h('li', {}, h('p', { class: 'empty', text: todos.length ? 'Hier ist nichts offen.' : 'Noch keine Aufgaben. Trage oben die erste ein.' })));
  const open = todos.filter((t) => !t.done).length;
  main.replaceChildren(h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'To-do' }), h('p', { class: 'sub', text: open + ' offen' })),
    form, chips, ul,
    todos.some((t) => t.done) ? h('div', {}, h('button', { class: 'btn quiet small', type: 'button', text: 'Erledigte entfernen', onclick: () => act(sb.from('todos').delete().eq('done', true)) })) : null));
}

/* ---------- Essen ---------- */
let mealWeek = 0;
async function viewEssen() {
  chrome('Essen', true);
  const meal = await q(sb.from('meals').select('text').eq('day', ymd(new Date())).maybeSingle());
  await sorting;
  const tiles = orderedTiles(0, 0, 'essenTiles').filter((t) => !t.hidden);
  main.replaceChildren(h('div', { class: 'stack' },
    tiles.length ? sortable(h('ul', { class: 'tiles' }, tiles.map(tile)), 'essenTiles') : h('p', { class: 'empty', text: 'Alle Kacheln sind ausgeblendet. Einblenden kannst du sie in der Verwaltung unter "Kacheln unter Essen".' }),
    h('section', { class: 'card' }, h('p', { class: 'sub' }, icon('food'), ' Heute: ', h('strong', { text: meal?.text || 'noch offen' })))));
}
const TO_ESSEN = ['essen', 'Essen'];
async function viewEssensplan() {
  chrome('Essensplan', TO_ESSEN);
  const mon = addDays(mondayOf(new Date()), mealWeek * 7);
  const [rows, recipes] = await Promise.all([
    q(sb.from('meals').select('*').gte('day', ymd(mon)).lte('day', ymd(addDays(mon, 6)))),
    q(sb.from('recipes').select('id,name').order('name'))]);
  const recipeFor = (text) => recipes.find((x) => x.name.toLowerCase() === text.trim().toLowerCase());
  const M = Object.fromEntries(rows.map((r) => [r.day, r.text]));
  const todayKey = ymd(new Date());
  const list = h('div', { class: 'meals' }, DAYS.map((d, i) => {
    const day = addDays(mon, i), key = ymd(day), t = M[key] || '';
    const inp = adult() ? h('input', { type: 'text', maxlength: 120, value: t, list: 'rezeptnamen', placeholder: 'noch offen', 'aria-label': 'Essen am ' + d[1] }) : h('span', { class: 'meal-text', text: t || 'noch offen' });
    inp.onchange = () => { const v = inp.value.trim(); act(v ? sb.from('meals').upsert({ day: key, text: v }) : sb.from('meals').delete().eq('day', key), 'Gespeichert.'); };
    const link = t ? h('a', { class: 'iconbtn', target: '_blank', rel: 'noopener', title: 'In Google Kalender eintragen', 'aria-label': 'In Google Kalender eintragen',
      href: 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Essen: ' + t) + '&dates=' + key.replace(/-/g, '') + '/' + ymd(addDays(day, 1)).replace(/-/g, '') }, icon('cal')) : h('span');
    return h('div', { class: 'meal' + (key === todayKey ? ' today' : '') }, h('b', {}, d[0], h('small', { text: `${day.getDate()}.${day.getMonth() + 1}.` })), inp, h('div', { class: 'meal-act' },
      recipeFor(t) && h('button', { class: 'iconbtn', type: 'button', title: 'Rezept ansehen', 'aria-label': 'Rezept ansehen: ' + t, onclick: () => showRecipe(recipeFor(t).id) }, icon('food')), link));
  }));
  const nav = (n) => () => { mealWeek += n; render(); };
  main.replaceChildren(h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Essensplan' }), h('p', { class: 'sub', text: adult() ? 'Gemeinsam für alle' : 'Nur ansehen' })),
    h('div', { class: 'weekbar' },
      h('button', { class: 'iconbtn', type: 'button', 'aria-label': 'Vorige Woche', onclick: nav(-1) }, icon('back')),
      h('strong', { text: `KW ${isoWeek(mon)} · ${fmtShort.format(mon)} bis ${fmtShort.format(addDays(mon, 6))}` }),
      h('button', { class: 'iconbtn', type: 'button', 'aria-label': 'Nächste Woche', onclick: nav(1) }, icon('next')),
      mealWeek ? h('button', { class: 'btn quiet small', type: 'button', text: 'Diese Woche', onclick: () => { mealWeek = 0; render(); } }) : null),
    list, h('p', { class: 'note', text: 'Das Kalender-Symbol öffnet Google Kalender mit einem fertigen Ganztags-Termin.' }),
    h('datalist', { id: 'rezeptnamen' }, recipes.map((x) => h('option', { value: x.name })))));
}
async function viewRezepte() {
  chrome('Rezepte', TO_ESSEN);
  const recipes = await q(sb.from('recipes').select('*').order('name'));
  main.replaceChildren(recipeCard(recipes));
  if (rcJump) { rcJump = false; $('.recipe.open')?.scrollIntoView({ block: 'start' }); }
}

/* ---------- Rezepte ---------- */
const RC_CATS = ['Fleisch', 'Wild', 'Huhn', 'Fisch', 'Vegetarisch', 'Suppe', 'Pies', 'Brot', 'Süßes', 'Sonstiges'];
let rcSearch = '', rcCat = '', rcOpen = null, rcJump = false;
const rcLines = (text) => text.split('\n').map((x) => x.trim()).filter(Boolean);
function showRecipe(id) {
  rcOpen = id; rcSearch = ''; rcCat = ''; rcJump = true;
  if (location.hash === '#rezepte') render(); else location.hash = '#rezepte';
}
function recipeForm(rec, okText, onSave, onCancel) {
  const name = h('input', { type: 'text', maxlength: 80, required: true, value: rec?.name, placeholder: 'z. B. Omas Apfelstrudel' });
  const cat = h('select', {}, RC_CATS.map((c) => h('option', { value: c, text: c, selected: c === (rec?.category || 'Fleisch') })));
  const serv = h('input', { type: 'number', min: 1, max: 50, required: true, value: rec?.servings || 4, inputmode: 'numeric' });
  const ing = h('textarea', { rows: 6, maxlength: 4000, placeholder: 'Eine Zutat pro Zeile', text: rec?.ingredients });
  const steps = h('textarea', { rows: 6, maxlength: 8000, placeholder: 'Ein Schritt pro Zeile', text: rec?.steps });
  const btn = h('button', { class: 'btn', type: 'submit', text: okText });
  const f = h('form', { class: 'row', 'aria-label': rec ? rec.name + ' bearbeiten' : 'Neues Rezept' }, lab('Name', name, 'full'), lab('Art', cat, 'grow'), lab('Portionen', serv, 'w-qty'), lab('Zutaten', ing, 'full'), lab('Zubereitung', steps, 'full'),
    h('div', { class: 'btns' }, btn, h('button', { class: 'btn quiet', type: 'button', text: 'Abbrechen', onclick: onCancel })));
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!name.value.trim()) { toast('Bitte einen Namen eintragen.'); return; }
    btn.disabled = true;
    try { await onSave({ name: name.value.trim(), category: cat.value, servings: Math.min(50, Math.max(1, parseInt(serv.value, 10) || 4)), ingredients: ing.value.trim(), steps: steps.value.trim() }); } finally { btn.disabled = false; }
  });
  return f;
}
async function planRecipe(rec, day) {
  if (!day) { toast('Bitte einen Tag wählen.'); return; }
  const { data, error } = await sb.from('meals').select('text').eq('day', day).maybeSingle();
  if (error) { toast('Das hat nicht geklappt: ' + error.message); return; }
  const when = fmtLong.format(new Date(day + 'T00:00'));
  if (data?.text && data.text !== rec.name && !confirm(`Am ${when} steht schon "${data.text}". Ersetzen?`)) return;
  await act(sb.from('meals').upsert({ day, text: rec.name }), `${rec.name} ist für ${when} eingeplant.`);
}
function recipeCard(recipes) {
  const box = h('div', {});
  const search = h('input', { type: 'search', value: rcSearch, placeholder: 'Rezept oder Zutat suchen', 'aria-label': 'Rezept oder Zutat suchen' });
  const chips = h('div', { class: 'chips' });
  const ul = h('ul', { class: 'list' });
  const detail = (rec) => {
    const day = h('input', { type: 'date', required: true, value: ymd(new Date()) });
    const ing = rcLines(rec.ingredients), all = rcLines(rec.steps);
    // Eine Zeile "Quelle: …" ist kein Schritt und steht darunter
    const isSource = (x) => x.startsWith('Quelle:'), steps = all.filter((x) => !isSource(x)), source = all.filter(isSource);
    return h('div', { class: 'recipe-body' },
      h('p', { class: 'grp', text: `Zutaten für ${rec.servings} ${rec.servings === 1 ? 'Portion' : 'Portionen'}` }),
      ing.length ? h('ul', {}, ing.map((x) => h('li', { text: x }))) : h('p', { class: 'empty', text: 'Keine Zutaten eingetragen.' }),
      h('p', { class: 'grp', text: 'Zubereitung' }),
      steps.length ? h('ol', {}, steps.map((x) => h('li', { text: x }))) : h('p', { class: 'empty', text: 'Keine Zubereitung eingetragen.' }),
      source.map((x) => h('p', { class: 'meta', text: x })),
      adult() && h('form', { class: 'row', onsubmit: (e) => { e.preventDefault(); planRecipe(rec, day.value); } }, lab('Tag', day, 'w-date'), h('button', { class: 'btn', type: 'submit', text: 'Einplanen' })),
      adult() && h('div', { class: 'btns' },
        h('button', { class: 'btn quiet small', type: 'button', onclick: () => box.replaceChildren(recipeForm(rec, 'Speichern', (v) => act(sb.from('recipes').update(v).eq('id', rec.id), 'Rezept gespeichert.'), render)) }, icon('edit'), 'Bearbeiten'),
        h('button', { class: 'btn quiet small', type: 'button', text: 'Löschen', onclick: () => { if (confirm(`Rezept "${rec.name}" wirklich löschen?`)) act(sb.from('recipes').delete().eq('id', rec.id), 'Rezept gelöscht.'); } })));
  };
  function fill() {
    rcSearch = search.value; const s = rcSearch.trim().toLowerCase();
    const cats = RC_CATS.filter((c) => recipes.some((x) => x.category === c));
    if (!cats.includes(rcCat)) rcCat = '';
    chips.replaceChildren(...['', ...cats].map((c) => h('button', { class: 'chip' + (c === rcCat ? ' on' : ''), type: 'button', 'aria-pressed': String(c === rcCat), text: c || 'Alle', onclick: () => { rcCat = c; fill(); } })));
    const vis = recipes.filter((x) => (!rcCat || x.category === rcCat) && (!s || (x.name + '\n' + x.ingredients).toLowerCase().includes(s)));
    ul.replaceChildren(...(vis.length ? vis.map((x) => {
      const open = x.id === rcOpen;
      return h('li', { class: 'recipe' + (open ? ' open' : '') },
        h('button', { class: 'recipe-head', type: 'button', 'aria-expanded': String(open), onclick: () => { rcOpen = open ? null : x.id; fill(); } },
          h('strong', { text: x.name }), h('span', { class: 'meta', text: x.category }), icon(open ? 'up' : 'down')),
        open && detail(x));
    }) : [h('li', {}, h('p', { class: 'empty', text: recipes.length ? 'Nichts gefunden.' : 'Noch keine Rezepte.' }))]));
  }
  search.addEventListener('input', fill); fill();
  box.append(search, chips, ul); box.className = 'stack';
  const add = () => box.replaceChildren(recipeForm(null, 'Hinzufügen', async (v) => {
    const { data, error } = await sb.from('recipes').insert(v).select('id').single();
    if (error) { toast('Das hat nicht geklappt: ' + error.message); return; }
    toast('Rezept hinzugefügt.'); showRecipe(data.id);
  }, render));
  return h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Rezepte' }), h('p', { class: 'sub', text: `${recipes.length} in der Sammlung` })),
    adult() && h('div', { class: 'btns' }, h('button', { class: 'btn small', type: 'button', onclick: add }, icon('plus'), 'Neues Rezept')), box);
}

/* ---------- Gefriertruhe ---------- */
// Such- und Filterzustand je Liste
const fzState = { truhe: { search: '', type: '', meat: '' }, vorrat: { search: '', type: '', meat: '' } };
const FZ_UNITS = ['Stk', 'Pkg', 'kg'];
// Vorauswahl mit ihren Sorten. Steht nur die Vorauswahl in der Datenbank, ist die Sorte "andere" bzw. gibt es keine.
const FZ_KINDS = { Brot: [], Fisch: [], Fleisch: ['Huhn', 'Schwein', 'Rind', 'Kalb', 'Reh'], Kartoffelprodukte: [], Vegetarisch: ['Obst', 'Gemüse'] };
// Einheiten ausgeschrieben, z. B. "1 Glas", "3 Gläser"; Pkg heißt bei den Konserven "Packung"
const UNIT_WORDS = { Dose: ['Dose', 'Dosen'], Glas: ['Glas', 'Gläser'], Pkg: ['Packung', 'Packungen'] };
const unitText = (n, u, long) => (UNIT_WORDS[u] && (long || u !== 'Pkg') ? UNIT_WORDS[u][Number(n) === 1 ? 0 : 1] : u);
const fzGroup = (v, K = FZ_KINDS) => Object.keys(K).find((g) => g === v || K[g].includes(v)) || '';
// Vorschlag beim Eintippen des Namens, der erste Treffer zählt
const FZ_GUESS = [
  ['Huhn', /huhn|hühner|hendl|hähnchen|chicken/], ['Schwein', /(?<!wild)schwein/], ['Rind', /(?<!\p{L})rind|beef/u], ['Kalb', /kalb/], ['Reh', /(?<!\p{L})reh/u], ['Fisch', /fisch|lachs|forelle|saibling/],
  ['Fleisch', /fleisch|faschiert|wurst|würst|krainer|leberkäs|leberknödel|speck|schinken/], ['Kartoffelprodukte', /pommes|kroketten|wedges|rösti|kartoffel|erdäpfel/],
  ['Obst', /ribisel|beeren|zwetschk|apfelspalten|marille(?!nknödel)|kirschen|weichsel|rhabarber/], ['Gemüse', /gemüse|fisolen|erbsen|spinat|brokkoli|karotten|zucchini|kohlsprossen|karfiol/],
  ['Brot', /(?<!\p{L})brot|brot(?!\p{L})|semmeln?(?!\p{L})|weckerl|baguette|gebäck/u],
];
const FZ_SORTS = {
  alt: ['Älteste zuerst', (a, b) => a.added.localeCompare(b.added) || a.id - b.id],
  neu: ['Neueste zuerst', (a, b) => b.added.localeCompare(a.added) || b.id - a.id],
  az: ['Alphabetisch (A–Z)', (a, b) => a.name.localeCompare(b.name, 'de') || a.id - b.id],
};
// Tierarten, damit z. B. zu Reh kein Schweinsbraten vorgeschlagen wird. Wild steht vorn, weil "Wildschwein" auch "schwein" enthält.
const FZ_ANIMALS = [
  ['wild', /(?<!\p{L})(reh|hirsch|wild|gams|hase|fasan)/u], ['schwein', /schwein/], ['kalb', /kalb/], ['rind', /(?<!\p{L})rind|beef|tafelspitz/u],
  ['huhn', /huhn|hühner|hendl|hähnchen|chicken|(?<!\p{L})pute/u], ['ente', /(?<!\p{L})(ente|gans)/u], ['lamm', /lamm/], ['fisch', /fisch|lachs|forelle|saibling/],
];
// Suppe als Zutat zählt nicht als Tierart des Gerichts
const animalsIn = (text) => { const t = text.toLowerCase().replace(/(rind|hühner)suppe/g, ''); return FZ_ANIMALS.filter(([, re]) => re.test(t)).map(([k]) => k); };
// Die eingetragene Fleischsorte zählt vor dem Namen
// Konserven: dieselbe Liste wie die Truhe, eigene Vorauswahl und Einheiten
const VR_KINDS = { Nudeln: [], Reis: [], Polenta: [], Konserven: ['Obst', 'Bohnen', 'Mais', 'Tomaten', 'Fertigessen'] };
const VR_GUESS = [
  ['Polenta', /polenta|maisgrieß/], ['Nudeln', /nudel|spaghetti|penne|fusilli|makkaroni|maccheroni|spiralen|hörnchen|farfalle|tagliatelle|lasagne|spätzle/],
  ['Reis', /(^|[^\p{L}])reis|reis($|[^\p{L}])|basmati|risotto/u], ['Tomaten', /tomat|paradeis|passata|pelati|polpa/], ['Fertigessen', /suppe|gulasch|ravioli|eintopf|chili|fertig|sugo|sauce|soße/],
  ['Bohnen', /bohnen|kidney|kichererbsen|linsen/], ['Mais', /mais/], ['Obst', /pfirsich|ananas|mandarin|birne|kompott|obst|marille|kirsch|fruchtcocktail/],
];
const STORES = {
  truhe: { title: 'Gefriertruhe', kinds: FZ_KINDS, guess: FZ_GUESS, units: FZ_UNITS, search: 'In der Truhe suchen', date: 'Eingefroren', dateWord: 'eingefroren', ideas: true,
    empty: 'Die Truhe ist leer. Trage oben ein, was du einfrierst.', placeholder: 'z. B. Bolognese' },
  vorrat: { title: 'Vorräte', kinds: VR_KINDS, guess: VR_GUESS, units: ['Dose', 'Glas', 'Pkg', 'kg'], longUnits: true, search: 'In den Vorräten suchen', date: '', dateWord: '', ideas: false,
    empty: 'Noch nichts eingetragen. Trage oben ein, was im Vorrat steht.', placeholder: 'z. B. Spaghetti' },
};
const isAnimal = (v) => v === 'Fisch' || FZ_KINDS.Fleisch.includes(v);
const fzAnimal = (it) => (isAnimal(it.meat) ? (it.meat === 'Reh' ? 'wild' : it.meat.toLowerCase()) : it.meat && it.meat !== 'Fleisch' ? undefined : animalsIn(it.name)[0]);
const sameAnimal = (it, kinds) => { const a = fzAnimal(it); return !a || !kinds.length || kinds.includes(a); };
// Text für die Stichwörter unten: "Gulasch" mit Sorte Reh wird zu "rehgulasch"
const fzText = (it) => (isAnimal(it.meat) && !animalsIn(it.name).length ? it.meat + it.name : it.name).toLowerCase();
// Essensvorschläge: Gericht, Stichwörter, die zu einem Truheninhalt passen, und falls nötig die erlaubten Tierarten
const FZ_DISHES = [
  ['Spaghetti Bolognese', /faschiert|hackfleisch|bolognese|ragu/], ['Lasagne', /faschiert|hackfleisch|lasagne/], ['Fleischlaberl mit Erdäpfelpüree', /faschiert|hackfleisch|laberl|laibchen/],
  ['Gulasch mit Nockerl', /gulasch|rindfleisch|rindsschulter|wadschinken/, ['rind', 'schwein', 'wild']], ['Rindsuppe mit Frittaten', /suppenfleisch|rindsuppe|frittaten|tafelspitz/],
  ['Wiener Schnitzel mit Erdäpfelsalat', /schnitzel|kalb|schwein/, ['schwein', 'kalb', 'huhn']], ['Schweinsbraten mit Knödel', /schweinsbraten|schopf|karree/, ['schwein']],
  ['Backhendl mit Salat', /hendl|huhn|hühner|hähnchen|chicken|pute/], ['Hühnercurry mit Reis', /hendl|huhn|hühner|hähnchen|chicken|pute/],
  ['Rehbraten mit Rotkraut', /(?<!\p{L})(reh|hirsch|wild)(?!\p{L}*(schopf|ragout|gulasch|faschiert|wurst|würst|schwein))/u], ['Rehragout mit Preiselbeeren', /(?<!\p{L})(reh|hirsch|wild)(?!\p{L}*(faschiert|wurst|würst|schwein|rücken|filet))/u],
  ['Lachs mit Ofengemüse', /lachs|forelle|saibling/], ['Fischstäbchen mit Erdäpfelpüree', /fischstäbchen|fisch/],
  ['Ćevapčići mit Ajvar und Reis', /cevap|ćevap/], ['Burger', /burger|patties/], ['Leberkässemmel', /leberkäs/], ['Würstel mit Senf und Gebäck', /würst|frankfurter|käsekrainer/],
  ['Pizza', /pizza/], ['Pommes mit Schnitzel', /pommes|wedges/],
  ['Cremespinat mit Spiegelei und Erdäpfeln', /spinat/], ['Risi-Bisi', /erbsen/], ['Gemüsesuppe', /gemüse|karotte|brokkoli|bohnen|suppengrün/],
  ['Kaiserschmarrn mit Beerenröster', /beere|himbeer|erdbeer|heidelbeer|ribisel/], ['Marillenknödel', /marille|knödel/], ['Germknödel', /germknödel/],
  ['Jause mit frischem Gebäck', /brot|semmel|gebäck|weckerl|baguette/],
];
const fzQty = (n) => (Math.round(Number(n) * 10) / 10).toLocaleString('de-AT');
// Eingabe auf eine Nachkommastelle, höchstens 999; leer, ungültig oder negativ ergibt 0
const fzNum = (v) => Math.min(999, Math.max(0, Math.round(Number(String(v).replace(',', '.')) * 10) / 10 || 0));
async function viewTruhe(store = 'truhe') {
  const cfg = STORES[store], K = cfg.kinds, st = fzState[store], grp = (v) => fzGroup(v, K), U = cfg.units;
  chrome(cfg.title, TO_ESSEN);
  const today = ymd(new Date());
  const [items, planned, recipes] = await Promise.all([
    q(sb.from('freezer').select('*').eq('store', store).order('added').order('id')),
    q(sb.from('meals').select('text').eq('day', today).maybeSingle()),
    q(sb.from('recipes').select('id,name,ingredients').order('name'))]);
  const name = h('input', { type: 'text', maxlength: 80, required: true, placeholder: cfg.placeholder });
  const qty = h('input', { type: 'number', min: 0.1, max: 999, step: 'any', value: 1, inputmode: 'decimal' });
  const unit = h('select', {}, U.map((u) => h('option', { value: u, text: unitText(1, u, cfg.longUnits) })));
  const date = h('input', { type: 'date', value: ymd(new Date()) });
  // Erst die Vorauswahl, dann bei Fleisch und Vegetarisch die Sorte
  function kindPicker(cur) {
    const group = h('select', {}, h('option', { value: '', text: 'keine' }), Object.keys(K).map((g) => h('option', { value: g, text: g })));
    const kind = h('select', {});
    const kindLab = lab('Sorte', kind, 'w-meat');
    const set = (v) => {
      const g = grp(v);
      group.value = g; kindLab.hidden = !K[g]?.length;
      kind.replaceChildren(...(g ? [...K[g], g] : []).map((k) => h('option', { value: k, text: k === g ? 'andere' : k, selected: k === v })));
    };
    group.addEventListener('change', () => set(group.value));
    set(cur || '');
    return { labels: [lab('Vorauswahl', group, 'w-meat'), kindLab], set, get value() { return group.value && kind.value; }, onchange: (fn) => [group, kind].forEach((x) => x.addEventListener('change', fn)) };
  }
  const meat = kindPicker('');
  let meatChosen = false;
  meat.onchange(() => { meatChosen = true; });
  name.addEventListener('input', () => { if (!meatChosen) meat.set(cfg.guess.find(([, re]) => re.test(name.value.toLowerCase()))?.[0] || ''); });
  const form = h('form', { class: 'row' }, lab('Was', name, 'grow'), meat.labels, lab('Menge', qty, 'w-qty'), lab('Einheit', unit, 'w-unit'), cfg.date && lab(cfg.date, date, 'w-date'), h('button', { class: 'btn', type: 'submit', text: 'Hinzufügen' }));
  form.addEventListener('submit', (e) => { e.preventDefault(); act(sb.from('freezer').insert({ store, name: name.value.trim(), meat: meat.value, qty: fzNum(qty.value) || 1, unit: unit.value, added: date.value || ymd(new Date()) })); });
  const search = h('input', { type: 'search', value: st.search, placeholder: cfg.search, 'aria-label': cfg.search });
  let sort = 'alt';
  try { const v = localStorage.getItem(`fp-${store}-sort`); if (Object.hasOwn(FZ_SORTS, v)) sort = v; } catch {}
  const order = h('select', { 'aria-label': 'Sortieren' }, Object.entries(FZ_SORTS).map(([k, [text]]) => h('option', { value: k, text, selected: k === sort })));
  order.addEventListener('change', () => { sort = order.value; try { localStorage.setItem(`fp-${store}-sort`, sort); } catch {} fill(); });
  const chips = h('div', { class: 'chips' });
  const kinds = h('div', { class: 'chips' });
  const ul = h('ul', { class: 'list' });
  const ideas = h('div', {});
  const step = (it) => (it.unit === 'kg' ? 0.5 : 1);
  const setQty = (it, qty) => { const n = Math.round(qty * 10) / 10; return n <= 0 ? sb.from('freezer').delete().eq('id', it.id) : sb.from('freezer').update({ qty: Math.min(999, n) }).eq('id', it.id); };
  const adjust = (it, delta) => act(setQty(it, Number(it.qty) + delta));
  // Zeile durch ein kleines Formular ersetzen; "Abbrechen" oder Escape stellt sie wieder her
  function inline(li, label, fields, okText, onOk) {
    const old = [...li.childNodes];
    const close = () => li.replaceChildren(...old);
    const f = h('form', { class: 'row grow', 'aria-label': label }, fields,
      h('div', { class: 'btns' }, h('button', { class: 'btn small', type: 'submit', text: okText }), h('button', { class: 'btn quiet small', type: 'button', text: 'Abbrechen', onclick: close })));
    f.addEventListener('submit', async (e) => { e.preventDefault(); const b = $('button[type="submit"]', f); b.disabled = true; try { await onOk(); } finally { b.disabled = false; } });
    f.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    li.replaceChildren(f); $('input', f).focus();
  }
  function edit(it, li) {
    const n = h('input', { type: 'text', maxlength: 80, required: true, value: it.name });
    const k = kindPicker(it.meat);
    const m = h('input', { type: 'number', min: 0.1, max: 999, step: 'any', required: true, value: Number(it.qty), inputmode: 'decimal' });
    const u = h('select', {}, U.map((x) => h('option', { value: x, text: unitText(1, x, cfg.longUnits), selected: x === (it.unit || U[0]) })));
    const d = h('input', { type: 'date', required: true, value: it.added });
    inline(li, it.name + ' bearbeiten', [lab('Was', n, 'grow'), ...k.labels, lab('Menge', m, 'w-qty'), lab('Einheit', u, 'w-unit'), cfg.date && lab(cfg.date, d, 'w-date')].filter(Boolean), 'Speichern', async () => {
      const name = n.value.trim(); if (!name) { toast('Bitte einen Namen eintragen.'); return; }
      await act(sb.from('freezer').update({ name, meat: k.value, qty: fzNum(m.value) || 0.1, unit: u.value, added: d.value }).eq('id', it.id), 'Gespeichert.');
    });
  }
  // "Heute essen": Gericht in den Essensplan, Menge aus der Truhe nehmen
  function eatToday(dish, it, li) {
    const have = Number(it.qty), un = it.unit || 'Stk';
    const m = h('input', { type: 'number', min: 0, max: have, step: 'any', required: true, value: Math.min(have, step(it)), inputmode: 'decimal' });
    const hint = `${dish}: ${fzQty(have)} ${un} ${it.name} in der Truhe.` + (planned?.text && planned.text !== dish ? ` Ersetzt heute "${planned.text}".` : '');
    inline(li, dish + ' heute essen', [h('p', { class: 'note full', text: hint }), lab(`Herausnehmen (${un})`, m, 'w-take')], 'Heute essen', async () => {
      const take = Math.min(have, fzNum(m.value)), left = Math.round((have - take) * 10) / 10;
      const { error } = await sb.from('meals').upsert({ day: today, text: dish.slice(0, 120) });
      if (error) { toast('Das hat nicht geklappt: ' + error.message); return; }
      const msg = `${dish} steht für heute im Essensplan.`;
      if (!take) { toast(msg); render(); return; }
      const res = await setQty(it, left);
      toast(res.error ? `${msg} Die Menge in der Truhe wurde aber nicht geändert: ${res.error.message}` : `${msg} ${left > 0 ? `Noch ${fzQty(left)} ${un} ${it.name} in der Truhe.` : `${it.name} ist damit aufgebraucht.`}`);
      render();
    });
  }
  const months = (it) => Math.floor((Date.now() - new Date(it.added + 'T00:00').getTime()) / 864e5 / 30.4);
  function suggest(vis) {
    const out = [];
    for (const [dish, re, kinds] of FZ_DISHES) {
      const hit = vis.find((it) => re.test(fzText(it)) && sameAnimal(it, kinds || animalsIn(dish)));
      if (hit && !out.some((o) => o.dish === dish)) out.push({ dish, it: hit });
    }
    // Rezepte aus der Sammlung, in denen etwas aus der Truhe vorkommt
    for (const rec of recipes) {
      // Brot backt man nicht aus der Truhe, sonst käme zu eingefrorenem Brot jedes Brotrezept
      if (rec.category === 'Brot' || out.some((o) => o.dish === rec.name)) continue;
      const text = (rec.name + '\n' + rec.ingredients).toLowerCase(), kinds = animalsIn(text);
      const hit = vis.find((it) => sameAnimal(it, kinds) && it.name.toLowerCase().split(/[^\p{L}]+/u).some((w) => w.length >= 4 && text.includes(w)));
      if (hit) out.push({ dish: rec.name, it: hit });
    }
    // Was schon länger drin ist und zu keinem Gericht passt: aufbrauchen
    for (const it of vis) if (months(it) >= 3 && !out.some((o) => o.it === it)) out.push({ dish: it.name + ' aufbrauchen', it });
    out.sort((a, b) => a.it.added.localeCompare(b.it.added));
    const recipeId = (dish) => recipes.find((x) => x.name === dish)?.id;
    ideas.replaceChildren(...(out.length ? [h('h3', { class: 'sub-head', text: 'Was kochen wir damit?' }), h('ul', { class: 'list' }, out.slice(0, 5).map(({ dish, it }) => { const li = h('li', {},
      h('div', { class: 'grow-txt' }, h('strong', { text: dish }), h('span', { class: 'meta', text: `mit ${it.name}` + (months(it) >= 1 ? `, seit ${months(it)} Mon. in der Truhe` : '') })),
      recipeId(dish) && h('button', { class: 'iconbtn', type: 'button', title: 'Rezept ansehen', 'aria-label': 'Rezept ansehen: ' + dish, onclick: () => showRecipe(recipeId(dish)) }, icon('food')),
      h('button', { class: 'btn quiet small', type: 'button', text: 'Heute essen', onclick: () => eatToday(dish, it, li) })); return li; }))] : []));
  }
  function fill() {
    st.search = search.value; const s = st.search.trim().toLowerCase();
    const types = Object.keys(K).filter((g) => items.some((it) => grp(it.meat) === g));
    if (!types.includes(st.type)) st.type = '';
    const meats = st.type ? [...K[st.type], st.type].filter((m) => items.some((it) => it.meat === m)) : [];
    if (!meats.includes(st.meat)) st.meat = '';
    const chip = (text, on, onclick) => h('button', { class: 'chip' + (on ? ' on' : ''), type: 'button', 'aria-pressed': String(on), text, onclick });
    chips.replaceChildren(...(types.length ? ['', ...types] : []).map((g) => chip(g || 'Alle', g === st.type, () => { st.type = g; st.meat = ''; fill(); })));
    kinds.hidden = meats.length < 2;
    kinds.replaceChildren(...['', ...meats].map((m) => chip(m ? (m === st.type ? 'andere' : m) : 'Alle Sorten', m === st.meat, () => { st.meat = m; fill(); })));
    const vis = items.filter((it) => (!st.type || grp(it.meat) === st.type) && (!st.meat || it.meat === st.meat) && (!s || `${it.name} ${it.meat || ''} ${grp(it.meat)}`.toLowerCase().includes(s)));
    ul.replaceChildren(...(vis.length ? [...vis].sort(FZ_SORTS[sort][1]).map((it) => {
      const m = months(it);
      const meta = [it.meat, it.place, cfg.dateWord && cfg.dateWord + ' ' + new Date(it.added + 'T00:00').toLocaleDateString('de-AT', { month: 'short', year: 'numeric' })].filter(Boolean).join(' · ');
      const li = h('li', { class: 'fz' }, h('div', { class: 'grow-txt' }, h('strong', { text: it.name }), h('span', { class: 'meta', text: meta })),
        cfg.ideas && h('span', { class: 'chip' + (m >= 6 ? ' warn' : ''), text: m < 1 ? 'frisch' : m + ' Mon.' }),
        h('div', { class: 'stepper' },
          h('button', { type: 'button', 'aria-label': 'Weniger', onclick: () => adjust(it, -step(it)) }, icon('minus')),
          h('output', { text: `${fzQty(it.qty)} ${unitText(it.qty, it.unit || U[0], cfg.longUnits)}` }),
          h('button', { type: 'button', 'aria-label': 'Mehr', onclick: () => adjust(it, step(it)) }, icon('plus'))),
        h('button', { class: 'iconbtn', type: 'button', 'aria-label': it.name + ' bearbeiten', onclick: () => edit(it, li) }, icon('edit')),
        h('button', { class: 'iconbtn del', type: 'button', 'aria-label': it.name + ' ganz entfernen', onclick: () => act(sb.from('freezer').delete().eq('id', it.id)) }, icon('x')));
      return li;
    }) : [h('li', {}, h('p', { class: 'empty', text: items.length ? 'Nichts gefunden.' : cfg.empty }))]));
    if (cfg.ideas) suggest(vis);
  }
  search.addEventListener('input', fill); fill();
  main.replaceChildren(h('section', { class: 'card' }, h('header', {}, h('h2', { text: cfg.title }), h('p', { class: 'sub', text: items.length ? `${items.length} ${items.length === 1 ? 'Eintrag' : 'Einträge'}` : '' })),
    form, h('div', { class: 'fz-tools' }, search, order), chips, kinds, ul, ideas));
}

/* ---------- Einkaufsliste ---------- */
// Katalog je Abteilung, in der Reihenfolge eines Rundgangs durchs Geschäft: "Symbol Name"
const SHOP_DEPTS = {
  'Obst und Gemüse': ['🥬', '🍎 Äpfel,🍌 Bananen,🍐 Birnen,🍊 Orangen,🍊 Mandarinen,🍋 Zitronen,🍇 Weintrauben,🍓 Erdbeeren,🫐 Heidelbeeren,🥝 Kiwi,🥔 Erdäpfel,🧅 Zwiebeln,🧄 Knoblauch,🥕 Karotten,🍅 Tomaten,🥒 Gurke,🫑 Paprika,🥬 Salat,🥦 Brokkoli,🥒 Zucchini,🍄 Champignons,🥑 Avocado,🌿 Petersilie,🌿 Schnittlauch,🥬 Lauch,🫚 Ingwer'],
  'Brot und Gebäck': ['🍞', '🍞 Brot,🥖 Semmeln,🥖 Baguette,🥐 Kipferl,🍞 Toastbrot,🫓 Wraps,🥨 Brezen'],
  'Fleisch und Fisch': ['🥩', '🥩 Faschiertes,🍗 Hühnerfilet,🥩 Schnitzel,🥩 Rindfleisch,🥩 Schweinefleisch,🥓 Speck,🥓 Schinken,🌭 Würstel,🥓 Wurst,🌭 Leberkäse,🐟 Lachs,🐟 Fisch'],
  Kühlregal: ['🥛', '🥛 Milch,🧈 Butter,🥚 Eier,🧀 Käse,🧀 Mozzarella,🧀 Parmesan,🧀 Feta,🧀 Frischkäse,#becher Joghurt,#skyr Skyr,🥛 Topfen,🥛 Schlagobers,🥛 Sauerrahm,🥛 Crème fraîche,🧈 Margarine,🥟 Blätterteig,🥟 Germ'],
  Tiefkühl: ['🧊', '🥦 TK Gemüse,🥦 Tiefkühlgemüse,🍕 Pizza,🍟 Pommes,🐟 Fischstäbchen,🥬 Spinat,🟢 Erbsen,🍨 Eis,🧊 Eiswürfel'],
  Vorrat: ['🥫', '🍝 Nudeln,🍝 Spaghetti,🍚 Reis,🌽 Polenta,🌾 Mehl,🧂 Salz,🧂 Pfeffer,🍬 Zucker,🍬 Staubzucker,🧁 Backpulver,🧁 Vanillezucker,🫒 Olivenöl,🌻 Öl,🧴 Essig,🍅 Passata,🍅 Tomatenmark,🍅 Ketchup,🥫 Mayonnaise,🌭 Senf,🌽 Mais,🫘 Bohnen,🫘 Linsen,🐟 Thunfisch,🥥 Kokosmilch,🥣 Müsli,🥣 Haferflocken,🥣 Cornflakes,🍯 Honig,🍓 Marmelade,🍫 Nutella,🍲 Suppenwürfel,🍞 Brösel'],
  'Süßes und Snacks': ['🍫', '🍫 Schokolade,🍪 Kekse,🍬 Gummibärli,🥔 Chips,🥨 Soletti,🥜 Nüsse,🍿 Popcorn,🍫 Müsliriegel'],
  Getränke: ['🥤', '💧 Mineralwasser,🧃 Apfelsaft,🧃 Orangensaft,🧃 Sirup,🥤 Cola,🥤 Limonade,🍺 Bier,🍷 Wein,🥂 Sekt,☕ Kaffee,🍵 Tee,🍫 Kakao'],
  Drogerie: ['🧴', '🧻 Klopapier,🤧 Taschentücher,🪥 Zahnpasta,🪥 Zahnbürsten,🧴 Shampoo,🧴 Duschgel,🧼 Seife,🧴 Deo,🧴 Creme,🪒 Rasierer,⚪ Wattepads,🩹 Pflaster'],
  Haushalt: ['🧽', '🧻 Küchenrolle,🧺 Waschmittel,🧺 Weichspüler,🧽 Geschirrspülmittel,🧽 Geschirrspültabs,🧽 Schwämme,🧹 Putzmittel,🗑️ Müllsäcke,🥡 Alufolie,🥡 Backpapier,🥡 Frischhaltefolie,🔋 Batterien,🕯️ Kerzen'],
  Sonstiges: ['🛒', ''],
};
const shopKey = (name) => name.trim().replace(/\s+/g, ' ').toLowerCase();
const SHOP_CATALOG = Object.entries(SHOP_DEPTS).flatMap(([dept, [, items]]) => items.split(',').filter(Boolean).map((x) => {
  const i = x.indexOf(' '), name = x.slice(i + 1);
  return { key: shopKey(name), name, dept, sym: x.slice(0, i) };
}));
// Abteilung und Symbol aus dem Namen: erst genau, dann am Wortende ("Vollmilch"), dann irgendwo; das längste Wort gewinnt
const shopFinds = new Map();
function shopFind(name) {
  const key = shopKey(name);
  if (!shopFinds.has(key)) {
    const words = key.split(/[^\p{L}]+/u).filter(Boolean);
    const best = (test) => SHOP_CATALOG.filter(test).sort((a, b) => b.key.length - a.key.length)[0];
    shopFinds.set(key, SHOP_CATALOG.find((c) => c.key === key) || best((c) => words.includes(c.key))
      || best((c) => c.key.length > 3 && words.some((w) => w.endsWith(c.key))) || best((c) => c.key.length > 3 && key.includes(c.key)) || null);
  }
  return shopFinds.get(key);
}

// Die Liste liegt auch am Gerät. Änderungen landen zuerst in "pend" und gehen hinaus, sobald Empfang da ist.
const SHOP_STORE = 'fp-einkauf';
let shop = null, shopChannel = null, shopPoll = null, shopBusy = null, shopAgain = false, shopOffline = false;
try { shop = JSON.parse(localStorage.getItem(SHOP_STORE)); } catch {}
const shopSave = () => { try { localStorage.setItem(SHOP_STORE, JSON.stringify(shop)); } catch {} };
function shopForget() { shop = null; localStorage.removeItem(SHOP_STORE); }
const shopPending = () => Object.keys(shop?.pend || {}).length;
// Serverstand mit den noch nicht gesendeten Änderungen darüber
function shopRows() {
  const rows = { ...shop?.rows };
  for (const [key, p] of Object.entries(shop?.pend || {})) { if (p.del) delete rows[key]; else rows[key] = { note: '', dept: 'Sonstiges', open: true, ...rows[key], ...p }; }
  return Object.values(rows);
}
// Mehrere Listen: shopList ist die gerade offene, gemerkt je Gerät
const SHOP_MAIN = { id: 'einkauf', name: 'Einkaufen' };
let shopList = SHOP_MAIN.id;
try { shopList = localStorage.getItem('fp-einkauf-liste') || shopList; } catch {}
const shopLists = () => (shop?.lists?.length ? shop.lists : [SHOP_MAIN]);
const shopListOf = (r) => r.list || SHOP_MAIN.id;
const shopHere = () => shopRows().filter((r) => shopListOf(r) === shopList);
const shopId = (name, list = shopList) => (list === SHOP_MAIN.id ? '' : list + ':') + shopKey(name);
function shopOpenList(id) {
  shopList = id; try { localStorage.setItem('fp-einkauf-liste', id); } catch {}
  shopDraw();
}
const shopRow = (key) => shopRows().find((r) => r.key === key);
function shopChange(key, change) {
  shop ||= { rows: {}, pend: {} };
  const old = shop.pend[key];
  // Immer ein neues Objekt: daran erkennt shopSend, ob sich beim Senden noch etwas geändert hat
  shop.pend[key] = change ? { ...(old?.del ? {} : old), key, name: shopRow(key)?.name, list: shopList, ...change } : { del: true };
  shopSave(); shopDraw(); shopSync();
}
function shopAdd(name, note) {
  name = name.trim().replace(/\s+/g, ' ').slice(0, 60);
  if (!name) return;
  const key = shopId(name), known = shopRow(key) || shopTwin(name);
  shopChange(key, { name: known?.name || name, dept: known?.dept || shopFind(name)?.dept || 'Sonstiges', sym: known?.sym || null, open: true, note: note || (shopRow(key)?.open ? known.note : '') });
}
const shopToggle = (r) => shopChange(r.key, r.open ? { open: false, bought_at: new Date().toISOString() } : { open: true, note: '' });

async function shopSend() {
  for (const [key, p] of Object.entries(shop.pend)) {
    const t = sb.from('shopping');
    const { error } = await (p.del ? t.delete().eq('key', key) : t.upsert(p)).abortSignal(AbortSignal.timeout(15e3));
    if (error && !error.code?.startsWith('23')) throw error;
    if (!shop) return;
    if (error) toast(`"${p.name}" konnte nicht gespeichert werden: ${error.message}`);
    else if (p.del) delete shop.rows[key];
    else shop.rows[key] = { note: '', dept: 'Sonstiges', open: true, ...shop.rows[key], ...p };
    if (shop.pend[key] === p) delete shop.pend[key];
    shopSave();
  }
}
// Erst senden, dann holen; nie zwei Läufe gleichzeitig, damit kein alter Stand einen neuen überschreibt
function shopSync() {
  if (!session) return;
  if (shopBusy) { shopAgain = true; return; }
  shopBusy = (async () => {
    try {
      if (shop) await shopSend();
      const [rows, lists] = await Promise.all([
        q(sb.from('shopping').select('key,list,name,note,dept,sym,open,bought_at').abortSignal(AbortSignal.timeout(15e3))),
        q(sb.from('shopping_lists').select('id,name').order('created_at').abortSignal(AbortSignal.timeout(15e3)))]);
      if (!session) return;
      shop = { lists, pend: shop?.pend || {}, rows: Object.fromEntries(rows.map((r) => [r.key, r])) };
      shopOffline = false; shopSave();
    } catch (err) {
      shopOffline = isOffline(err);
      if (!shopOffline) { console.warn('Einkaufsliste', err); setStatus('Einkaufsliste: ' + (err.message || err)); }
    } finally { shopBusy = null; }
    shopDraw();
    if (shopAgain) { shopAgain = false; if (!shopOffline) shopSync(); }
  })();
}
function shopLive(on) {
  if (!on) { if (shopChannel) sb.removeChannel(shopChannel); clearInterval(shopPoll); shopChannel = shopPoll = null; return; }
  if (shopPoll || !session) return;
  shopChannel = sb.channel('einkauf').on('postgres_changes', { event: '*', schema: 'public', table: 'shopping' }, () => shopSync())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'shopping_lists' }, () => shopSync()).subscribe();
  // Falls die Live-Verbindung abreißt, und um nach einem Funkloch nachzureichen
  shopPoll = setInterval(() => { if (!document.hidden) shopSync(); }, 20e3);
}

let shopUi = null;
function viewEinkauf() {
  chrome('Einkaufsliste', TO_ESSEN);
  if (!shopUi?.card.isConnected) {
    const name = h('input', { type: 'text', maxlength: 60, required: true, autocomplete: 'off', placeholder: 'z. B. Milch', enterkeyhint: 'done' });
    const note = h('input', { type: 'text', maxlength: 60, autocomplete: 'off', placeholder: 'z. B. 2 l', enterkeyhint: 'done' });
    const form = h('form', { class: 'row' }, lab('Was', name, 'grow'), lab('Menge oder Notiz', note, 'w-date'), h('button', { class: 'btn', type: 'submit', text: 'Hinzufügen' }));
    const ui = shopUi = { name, note, title: h('h2', {}), count: h('p', { class: 'sub' }), lists: h('div', { class: 'chips shop-lists' }), sugg: h('div', { class: 'chips' }), list: h('div', { class: 'stack' }) };
    const add = (text) => { shopAdd(text, note.value.trim()); name.value = note.value = ''; shopSuggest(); name.focus(); };
    form.addEventListener('submit', (e) => { e.preventDefault(); add(name.value); });
    name.addEventListener('input', shopSuggest);
    ui.add = add;
    ui.card = h('section', { class: 'card' }, ui.lists, h('header', {}, ui.title, ui.count), form, ui.sugg, ui.list);
    main.replaceChildren(ui.card);
  }
  shopDraw(); shopLive(true); shopSync();
}
function shopSuggest() {
  const s = shopKey(shopUi.name.value), open = new Set(shopHere().filter((r) => r.open).map((r) => shopKey(r.name)));
  const all = new Map([...SHOP_CATALOG, ...shopRows()].map((x) => [shopKey(x.name), x.name]));
  const hits = s ? [...all].filter(([k]) => k.includes(s) && !open.has(k)).sort(([a], [b]) => (b.startsWith(s) - a.startsWith(s)) || a.localeCompare(b, 'de')).slice(0, 6) : [];
  shopUi.sugg.hidden = !hits.length;
  shopUi.sugg.replaceChildren(...hits.map(([, n]) => h('button', { class: 'chip', type: 'button', onclick: () => shopUi.add(n) }, shopSymEl(shopSym(n), 'chip-sym'), ' ' + n)));
}
// Ein eigenes Symbol gewinnt, sonst das aus dem Katalog, sonst das der Abteilung
const shopSym = (name, dept, sym) => sym || shopFind(name)?.sym || SHOP_DEPTS[dept]?.[0] || SHOP_DEPTS.Sonstiges[0];
// Derselbe Artikel auf einer anderen Liste: von dort Symbol und Abteilung übernehmen
const shopTwin = (name) => shopRows().filter((r) => shopKey(r.name) === shopKey(name)).sort((a, b) => !!b.sym - !!a.sym)[0];
// Eigene Zeichnungen für das, wofür es kein Emoji gibt; gespeichert als "#name"
const shopCup = (band, mark) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M14 19h36l-5 37a3 3 0 0 1-3 2.6H22a3 3 0 0 1-3-2.6z" fill="#fff" stroke="#8c979e" stroke-width="2.5" stroke-linejoin="round"/><path d="M15.6 30h32.8l-2.1 16H17.7z" fill="${band}"/>${mark}<rect x="9" y="11" width="46" height="9" rx="3" fill="#cfd6dc" stroke="#8c979e" stroke-width="2.5"/></svg>`);
const SHOP_ART = {
  '#becher': shopCup('#f48fb1', '<path d="M32 44c-5-3-7-6-6-8.5 1-2.2 4-2.2 6 0 2-2.2 5-2.2 6 0 1 2.5-1 5.5-6 8.5z" fill="#e53950"/><path d="M30 33.5c1-1.5 3-1.5 4 0" stroke="#3c8c3c" stroke-width="2" fill="none" stroke-linecap="round"/>'),
  '#skyr': shopCup('#5b9bd5', '<path d="M19 41c4-3 8-3 13 0s9 3 13 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>'),
};
// Symbol als Element: Emoji als Text, eigene Zeichnung als Bild
const shopSymEl = (s, cls = 'shop-sym') => SHOP_ART[s] ? h('span', { class: cls + ' art', 'aria-hidden': 'true' }, h('img', { src: SHOP_ART[s], alt: '' })) : h('span', { class: cls, 'aria-hidden': 'true', text: s });
const SHOP_SYMS = '#becher #skyr 🥛 🥣 🧀 🧈 🥚 🍶 🫙 🥫 🥦 🥬 🥕 🍅 🥒 🍎 🍌 🍞 🥩 🍗 🐟 🥓 🍝 🍚 🧊 🍕 🍨 🍫 🍪 🥤 🧃 ☕ 🍺 🍷 🧴 🧻 🧽 🧼 👶 🐶 🐱 💊 🌸 🔋'.split(' ');
function shopTile(r) {
  return h('li', { class: 'shop-item' + (r.open ? '' : ' bought') },
    h('button', { class: 'shop-tap', type: 'button', 'aria-label': r.name + (r.open ? ' abhaken' : ' wieder auf die Liste'), onclick: () => shopToggle(r) },
      shopSymEl(shopSym(r.name, r.dept, r.sym)), h('strong', { text: r.name }), r.open && r.note ? h('span', { class: 'meta', text: r.note }) : null),
    h('button', { class: 'shop-edit', type: 'button', 'aria-label': r.name + ' bearbeiten', onclick: () => shopEdit(r) }, icon('edit')));
}
let shopCatalogOpen = false;
function shopDraw() {
  if (!shopUi?.card.isConnected) return;
  const lists = shopLists();
  if (!lists.some((l) => l.id === shopList)) shopList = SHOP_MAIN.id;
  const rows = shopHere(), open = rows.filter((r) => r.open), n = shopPending(), everywhere = shopRows().filter((r) => r.open);
  const list = lists.find((l) => l.id === shopList) || SHOP_MAIN;
  shopUi.title.textContent = list.name;
  shopUi.lists.replaceChildren(...lists.map((l) => {
    const c = everywhere.filter((r) => shopListOf(r) === l.id).length, on = l.id === list.id;
    return h('button', { class: 'chip' + (on ? ' on' : ''), type: 'button', 'aria-pressed': String(on), text: l.name + (c ? ` (${c})` : ''), onclick: () => shopOpenList(l.id) });
  }), h('button', { class: 'iconbtn', type: 'button', title: 'Neue Liste', 'aria-label': 'Neue Liste', onclick: () => shopListEdit(null) }, icon('plus')),
  ...(adult() ? [h('button', { class: 'iconbtn', type: 'button', title: 'Liste bearbeiten', 'aria-label': `Liste ${list.name} bearbeiten`, onclick: () => shopListEdit(list) }, icon('edit'))] : []));
  shopUi.count.textContent = (shop ? `${open.length} offen` : '') + (shopOffline || !session ? ' · kein Empfang' + (n ? `, ${n} ${n === 1 ? 'Änderung wird' : 'Änderungen werden'} nachgereicht` : '') : '');
  const byName = (a, b) => a.name.localeCompare(b.name, 'de');
  const grid = (list) => h('ul', { class: 'shop-grid' }, list.map(shopTile));
  const depts = Object.keys(SHOP_DEPTS), known = (d) => (depts.includes(d) ? d : 'Sonstiges');
  const recent = rows.filter((r) => !r.open).sort((a, b) => (b.bought_at || '').localeCompare(a.bought_at || '')).slice(0, 24);
  const catalog = h('details', { class: 'shop-cat', open: shopCatalogOpen }, h('summary', { text: 'Aus dem Katalog wählen' }),
    depts.filter((d) => SHOP_DEPTS[d][1]).map((d) => [h('p', { class: 'grp', text: d }), h('div', { class: 'chips' }, SHOP_CATALOG.filter((c) => c.dept === d).map((c) => {
      const on = open.some((r) => shopKey(r.name) === c.key);
      return h('button', { class: 'chip' + (on ? ' on' : ''), type: 'button', 'aria-pressed': String(on), onclick: () => (on ? shopToggle(shopRow(shopId(c.name))) : shopAdd(c.name)) }, shopSymEl(c.sym, 'chip-sym'), ' ' + c.name);
    }))]));
  catalog.addEventListener('toggle', () => { shopCatalogOpen = catalog.open; });
  shopUi.list.replaceChildren(...[
    !shop ? h('p', { class: 'empty', text: 'Lädt ...' }) : !open.length ? h('p', { class: 'empty', text: 'Die Liste ist leer. Trage oben ein, was ihr braucht.' }) : null,
    open.length ? h('div', { class: 'shop-depts' }, depts.map((d) => { const list = open.filter((r) => known(r.dept) === d).sort(byName); return list.length ? h('div', {}, h('p', { class: 'grp', text: d }), grid(list)) : null; })) : null,
    recent.length ? h('div', {}, h('p', { class: 'grp', text: 'Zuletzt gekauft' }), grid(recent)) : null,
    shop && catalog].filter(Boolean));
  shopSuggest();
}
function shopDialog(label, form) {
  const dlg = h('dialog', { class: 'card shop-dlg', 'aria-label': label }, form);
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg); dlg.showModal();
  return dlg;
}
function shopEdit(r) {
  const note = h('input', { type: 'text', maxlength: 60, value: r.note, placeholder: 'z. B. 2 l' });
  const dept = h('select', {}, Object.keys(SHOP_DEPTS).map((d) => h('option', { value: d, text: d, selected: d === r.dept })));
  const from = shopListOf(r), list = h('select', {}, shopLists().map((l) => h('option', { value: l.id, text: l.name, selected: l.id === from })));
  // Symbol: antippen oder ein eigenes Emoji eintippen; leer heißt wieder automatisch
  // choice ist das gewählte Symbol; eine eigene Zeichnung steht nicht im Textfeld
  let choice = r.sym || '';
  const auto = shopSym(r.name, r.dept), sym = h('input', { type: 'text', class: 'shop-sym-in', maxlength: 16, value: SHOP_ART[choice] ? '' : choice, placeholder: SHOP_ART[auto] ? '' : auto, 'aria-label': 'Eigenes Symbol' });
  const pick = h('div', { class: 'shop-syms' }, SHOP_SYMS.map((x) => h('button', { type: 'button', class: 'shop-sym-btn', 'data-sym': x, 'aria-label': 'Symbol ' + (SHOP_ART[x] ? x.slice(1) : x),
    onclick: () => { choice = x; sym.value = SHOP_ART[x] ? '' : x; mark(); } }, SHOP_ART[x] ? h('img', { src: SHOP_ART[x], alt: '' }) : x)));
  const mark = () => pick.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.sym === (choice || auto)));
  sym.addEventListener('input', () => { choice = sym.value.trim(); mark(); }); mark();
  const form = h('form', { class: 'row' }, h('h2', { class: 'full', text: r.name }), r.open && lab('Menge oder Notiz', note, 'full'), lab('Abteilung', dept, 'full'),
    h('label', { class: 'f full' }, 'Symbol', h('div', { class: 'shop-sym-row' }, sym,
      h('button', { class: 'btn quiet', type: 'button', text: 'Automatisch', onclick: () => { choice = sym.value = ''; mark(); } })), pick), shopLists().length > 1 && lab('Liste', list, 'full'),
    h('div', { class: 'btns' }, h('button', { class: 'btn', type: 'submit', text: 'Speichern' }), h('button', { class: 'btn quiet', type: 'button', text: 'Abbrechen', onclick: () => dlg.close() }),
      h('button', { class: 'btn quiet', type: 'button', text: 'Löschen', onclick: () => { dlg.close(); shopChange(r.key, null); } })));
  form.addEventListener('submit', (e) => {
    e.preventDefault(); dlg.close();
    const own = choice.trim() || null;
    const change = { list: list.value, dept: dept.value, sym: own, ...(r.open ? { note: note.value.trim() } : {}) };
    if (list.value === from) { shopChange(r.key, change); return; }
    // Verschieben: in der neuen Liste eintragen, in der alten löschen
    shopChange(shopId(r.name, list.value), { ...change, name: r.name, open: r.open, bought_at: r.bought_at || null });
    shopChange(r.key, null);
    toast(`${r.name} ist jetzt auf der Liste "${shopLists().find((l) => l.id === list.value)?.name}".`);
  });
  const dlg = shopDialog(r.name + ' bearbeiten', form);
}
// Listen anlegen, umbenennen und löschen geht nur mit Empfang
function shopListEdit(l) {
  const name = h('input', { type: 'text', maxlength: 30, required: true, value: l?.name, placeholder: 'z. B. Baumarkt' });
  const run = async (promise, done) => {
    const { error } = await promise;
    if (error) { toast(isOffline(error) ? 'Dafür braucht es Empfang.' : 'Das hat nicht geklappt: ' + error.message); return; }
    dlg.close(); done(); shopSave(); shopDraw(); shopSync();
  };
  let sure = false;
  const del = h('button', { class: 'btn quiet', type: 'button', text: 'Liste löschen', onclick: () => {
    const n = shopRows().filter((r) => r.open && shopListOf(r) === l.id).length;
    if (!sure) { sure = true; del.textContent = n ? `Wirklich löschen? Noch ${n} offen` : 'Wirklich löschen?'; return; }
    run(sb.from('shopping_lists').delete().eq('id', l.id), () => {
      shop.lists = shopLists().filter((x) => x.id !== l.id);
      for (const r of shopRows()) if (shopListOf(r) === l.id) { delete shop.rows[r.key]; delete shop.pend[r.key]; }
      shopOpenList(SHOP_MAIN.id);
    });
  } });
  const form = h('form', { class: 'row' }, h('h2', { class: 'full', text: l ? 'Liste bearbeiten' : 'Neue Liste' }), lab('Name', name, 'full'),
    h('div', { class: 'btns' }, h('button', { class: 'btn', type: 'submit', text: l ? 'Speichern' : 'Anlegen' }), h('button', { class: 'btn quiet', type: 'button', text: 'Abbrechen', onclick: () => dlg.close() }), l && l.id !== SHOP_MAIN.id && del));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = name.value.trim(); if (!text) return;
    if (shopLists().some((x) => x.id !== l?.id && x.name.toLowerCase() === text.toLowerCase())) { toast(`Die Liste "${text}" gibt es schon.`); return; }
    if (l) run(sb.from('shopping_lists').update({ name: text }).eq('id', l.id), () => { shop.lists = shopLists().map((x) => (x.id === l.id ? { ...x, name: text } : x)); });
    else {
      const id = crypto.randomUUID().slice(0, 8);
      run(sb.from('shopping_lists').insert({ id, name: text }), () => { shop ||= { rows: {}, pend: {} }; shop.lists = [...shopLists(), { id, name: text }]; shopOpenList(id); });
    }
  });
  const dlg = shopDialog(l ? 'Liste bearbeiten' : 'Neue Liste', form);
}

/* ---------- Chat ---------- */
// Nur Text; der Server löscht Nachrichten nach 60 Tagen. chatOut sind eigene Nachrichten, die noch nicht angekommen sind.
const CHAT_PAGE = 50, CHAT_MAX = 2000;
let chatRows = null, chatMore = false, chatOut = [], chatUi = null, chatChannel = null, chatPoll = null, chatBusy = null, chatAgain = false, chatSending = false, chatReadAt = null;
function chatForget() { chatRows = null; chatOut = []; chatUi = null; chatReadAt = null; chatMore = false; }
const chatQuery = () => sb.from('chat_messages').select('id,user_id,member_id,body,created_at').order('created_at', { ascending: false }).limit(CHAT_PAGE).abortSignal(AbortSignal.timeout(15e3));
// Bis wohin gelesen wurde, steht in prefs und gilt damit auf allen Geräten der Person
async function chatUnread() {
  const read = await q(sb.from('prefs').select('v').eq('k', 'chatRead').maybeSingle());
  let query = sb.from('chat_messages').select('id', { count: 'exact', head: true }).neq('user_id', session.user.id);
  if (read) query = query.gt('created_at', read.v);
  const { count, error } = await query;
  if (error) throw error;
  return count;
}
async function chatMarkRead() {
  const last = chatRows?.at(-1)?.created_at;
  if (!last || last === chatReadAt || document.hidden || location.hash !== '#chat') return;
  chatReadAt = last;
  const { error } = await sb.from('prefs').upsert({ user_id: session.user.id, k: 'chatRead', v: last });
  if (error) chatReadAt = null;
  const reg = await swReady;
  for (const n of await reg?.getNotifications?.() || []) if (n.tag?.startsWith('chat-')) n.close();
}
// Holt die neuesten Nachrichten und behält ältere, die schon geladen sind
function chatSync() {
  if (!session) return;
  if (chatBusy) { chatAgain = true; return; }
  const user = session.user.id;
  chatBusy = (async () => {
    try {
      const rows = (await q(chatQuery())).reverse();
      if (session?.user.id !== user) return;
      const full = rows.length === CHAT_PAGE, known = new Set((chatRows || []).map((m) => m.id));
      // Ohne Überschneidung fehlt etwas dazwischen: dann neu beginnen statt eine Lücke zu zeigen
      const keep = full && rows.some((m) => known.has(m.id)) ? chatRows.filter((m) => Date.parse(m.created_at) < Date.parse(rows[0].created_at)) : [];
      if (!keep.length) chatMore = full;
      chatRows = [...keep, ...rows];
      const got = new Set(rows.map((m) => m.id)); chatOut = chatOut.filter((m) => !got.has(m.id));
      if (location.hash === '#chat') setStatus('');
    } catch (err) {
      if (location.hash === '#chat') setStatus(isOffline(err) ? 'Kein Empfang. Neue Nachrichten kommen, sobald du wieder online bist.' : 'Chat: ' + (err.message || err));
    } finally { chatBusy = null; }
    chatDraw(); chatMarkRead();
    if (chatAgain) { chatAgain = false; chatSync(); }
  })();
}
async function chatOlder(btn) {
  btn.disabled = true;
  try {
    const rows = (await q(chatQuery().lt('created_at', chatRows[0].created_at))).reverse();
    const from = document.documentElement.scrollHeight - window.scrollY;
    chatMore = rows.length === CHAT_PAGE; chatRows = [...rows, ...chatRows]; chatDraw(false);
    window.scrollTo(0, document.documentElement.scrollHeight - from);
  } catch (err) { btn.disabled = false; toast('Ältere Nachrichten konnten nicht geladen werden: ' + (err.message || err)); }
}
function chatLive(on) {
  if (!on) { if (chatChannel) sb.removeChannel(chatChannel); clearInterval(chatPoll); chatChannel = chatPoll = null; return; }
  if (chatPoll || !session) return;
  chatChannel = sb.channel('chat').on('postgres_changes', { event: '*', schema: 'public', table: 'chat_messages' }, () => chatSync()).subscribe();
  // Falls die Live-Verbindung abreißt
  chatPoll = setInterval(() => { if (!document.hidden) { chatSync(); chatSend(); } }, 20e3);
}
// Der Reihe nach senden. 23505 = die Nachricht ist beim vorigen Versuch doch angekommen.
async function chatSend() {
  if (chatSending || !session) return;
  chatSending = true;
  try {
    while (chatOut.some((m) => !m.sent)) {
      const m = chatOut.find((x) => !x.sent);
      const { error } = await sb.from('chat_messages').insert({ id: m.id, body: m.body }).abortSignal(AbortSignal.timeout(15e3));
      if (error && error.code !== '23505') { m.failed = true; if (!isOffline(error)) toast('Nicht gesendet: ' + error.message); break; }
      m.sent = true; m.failed = false;
    }
  } finally { chatSending = false; }
  chatDraw(); chatSync();
}
function chatText(text) {
  return text.split(/(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)])/).map((t, i) => (i % 2 ? h('a', { href: t, target: '_blank', rel: 'noopener', text: t }) : t));
}
function chatBubble(m) {
  const own = m.user_id === session.user.id, at = new Date(m.created_at);
  const state = m.failed ? 'noch nicht gesendet' : m.local ? 'wird gesendet' : hm(at);
  return h('li', { class: 'bubble' + (own ? ' own' : '') },
    own ? null : h('strong', { class: 'from', text: memberName(m.member_id) || 'Familie' }),
    h('p', {}, chatText(m.body)),
    h('div', { class: 'foot' }, h('span', { text: state }),
      h('button', { type: 'button', title: 'Als To-do eintragen', 'aria-label': 'Als To-do eintragen', onclick: () => chatTodo(m.body) }, icon('check')),
      !m.local && (own || adult()) ? h('button', { type: 'button', title: 'Löschen', 'aria-label': 'Nachricht löschen', onclick: () => chatDelete(m) }, icon('x')) : null));
}
function chatDay(d) {
  const key = ymd(d), today = new Date();
  return key === ymd(today) ? 'Heute' : key === ymd(addDays(today, -1)) ? 'Gestern' : fmtLong.format(d);
}
// down: ans Ende springen; ohne Angabe nur, wenn man schon dort ist
function chatDraw(down) {
  if (!chatUi?.card.isConnected) return;
  down ??= window.innerHeight + window.scrollY > document.documentElement.scrollHeight - 120;
  const items = []; let day = '';
  for (const m of [...(chatRows || []), ...chatOut]) {
    const d = chatDay(new Date(m.created_at));
    if (d !== day) { day = d; items.push(h('li', { class: 'chat-day', text: d })); }
    items.push(chatBubble(m));
  }
  chatUi.list.replaceChildren(...items);
  chatUi.older.hidden = !chatMore; chatUi.older.disabled = false;
  chatUi.empty.hidden = !!items.length; chatUi.empty.textContent = chatRows ? 'Noch keine Nachrichten. Schreib die erste!' : 'Lädt ...';
  if (down) window.scrollTo(0, document.documentElement.scrollHeight);
}
function chatDelete(m) {
  const form = h('form', { class: 'row' }, h('h2', { class: 'full', text: 'Nachricht löschen?' }), h('p', { class: 'note full', text: 'Sie verschwindet bei allen.' }),
    h('div', { class: 'btns' }, h('button', { class: 'btn', type: 'submit', text: 'Löschen' }), h('button', { class: 'btn quiet', type: 'button', text: 'Abbrechen', onclick: () => dlg.close() })));
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); dlg.close();
    const { error } = await sb.from('chat_messages').delete().eq('id', m.id);
    if (error) { toast('Löschen fehlgeschlagen: ' + error.message); return; }
    chatRows = chatRows.filter((x) => x.id !== m.id); chatDraw(); chatSync();
  });
  const dlg = shopDialog('Nachricht löschen', form);
}
// done: nach dem Speichern, z. B. um das Eingabefeld zu leeren
function chatTodo(text, done) {
  const title = h('input', { type: 'text', maxlength: 120, required: true, value: text.trim().replace(/\s+/g, ' ').slice(0, 120), placeholder: 'z. B. Zimmer aufräumen' });
  const who = todoWho(), due = h('input', { type: 'date' }), btn = h('button', { class: 'btn', type: 'submit', text: 'Eintragen' });
  const form = h('form', { class: 'row' }, h('h2', { class: 'full', text: 'Neues To-do' }), lab('Aufgabe', title, 'full'), lab('Wer', who, 'grow'), lab('Bis', due, 'w-date'),
    h('div', { class: 'btns full' }, btn, h('button', { class: 'btn quiet', type: 'button', text: 'Abbrechen', onclick: () => dlg.close() })));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const t = title.value.trim(); if (!t) return;
    btn.disabled = true;
    const { error } = await sb.from('todos').insert({ title: t, member_id: who.value ? +who.value : null, due: due.value || null });
    btn.disabled = false;
    if (error) { toast('Nicht eingetragen: ' + error.message); return; }
    dlg.close(); done?.(); toast(`To-do "${t}" eingetragen.`);
  });
  const dlg = shopDialog('Neues To-do', form);
}
function viewChat() {
  chrome('Chat', true);
  const fresh = !chatUi?.card.isConnected;
  if (fresh) {
    const text = h('textarea', { rows: 1, maxlength: CHAT_MAX, placeholder: 'Nachricht', 'aria-label': 'Nachricht' });
    const grow = () => { text.style.height = 'auto'; text.style.height = Math.min(text.scrollHeight + 2, 140) + 'px'; };
    const clear = () => { text.value = ''; grow(); };
    const form = h('form', { class: 'chat-form' },
      h('button', { class: 'iconbtn', type: 'button', title: 'To-do eintragen', 'aria-label': 'To-do eintragen', onclick: () => chatTodo(text.value, clear) }, icon('check')),
      text, h('button', { class: 'btn', type: 'submit', 'aria-label': 'Senden' }, icon('send')));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const body = text.value.trim(); if (!body) return;
      chatOut.push({ id: crypto.randomUUID(), user_id: session.user.id, body, created_at: new Date().toISOString(), local: true });
      clear(); text.focus(); chatDraw(true); chatSend();
    });
    text.addEventListener('input', grow);
    // Am Computer sendet Enter, am Handy macht es eine neue Zeile
    text.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer: fine)').matches) { e.preventDefault(); form.requestSubmit(); } });
    const old = chatUi?.text.value;
    chatUi = { text, list: h('ul', { class: 'chat' }), empty: h('p', { class: 'empty' }), older: h('button', { class: 'btn quiet small chat-older', type: 'button', text: 'Ältere anzeigen', hidden: true, onclick: (e) => chatOlder(e.currentTarget) }) };
    chatUi.card = h('section', { class: 'chat-page' }, chatUi.older, chatUi.empty, chatUi.list, h('p', { class: 'note', text: 'Nachrichten werden nach 60 Tagen gelöscht.' }), form);
    main.replaceChildren(chatUi.card);
    if (old) { text.value = old; grow(); }
  }
  chatDraw(fresh || undefined); chatLive(true); chatSync(); chatSend();
}

/* ---------- Kundenkarten ---------- */
// Die Karten samt fertigem Code liegen auch am Gerät, damit sie an der Kassa ohne Empfang da sind. Ändern geht nur mit Empfang.
const CARD_STORE = 'fp-karten', ZXING = 'https://cdn.jsdelivr.net/npm/zxing-wasm@3.1.9/dist/';
// Die Kachel gibt es am Start und unter Essen; zurück geht es dorthin, wo man herkam
let cards = null, cardsUi = null, cardsBack = true;
try { cards = JSON.parse(localStorage.getItem(CARD_STORE)); } catch {}
function cardsForget() { cards = null; localStorage.removeItem(CARD_STORE); }
async function cardsSync() {
  const rows = await q(sb.from('cards').select('id,name,code,format,svg,color,member_id').abortSignal(AbortSignal.timeout(15e3)));
  if (!session) return;
  cards = rows.sort((a, b) => a.name.localeCompare(b.name, 'de') || a.id - b.id);
  try { localStorage.setItem(CARD_STORE, JSON.stringify(cards)); } catch {}
}

const CARD_FORMATS = { EAN13: 'Strichcode EAN-13', EAN8: 'Strichcode EAN-8', Code128: 'Strichcode Code 128', Code39: 'Strichcode Code 39', Code93: 'Strichcode Code 93', ITF: 'Strichcode ITF', Codabar: 'Strichcode Codabar', QRCode: 'QR-Code', Aztec: 'Aztec-Code', DataMatrix: 'DataMatrix-Code', PDF417: 'PDF417-Code' };
const CARD_SQUARE = ['QRCode', 'Aztec', 'DataMatrix'];
// Hier füllt der Erzeuger fehlende Ziffern sonst stillschweigend auf
const CARD_DIGITS = { EAN13: /^\d{13}$/, EAN8: /^\d{8}$/, ITF: /^(\d\d)+$/ };
const CARD_COLORS = { '#b91c1c': 'Rot', '#c2410c': 'Orange', '#a16207': 'Gelb', '#15803d': 'Grün', '#0e7490': 'Türkis', '#1d4ed8': 'Blau', '#7c3aed': 'Violett', '#475569': 'Grau' };
const CARD_GUESS = [[/spar|müller|fressnapf/i, '#15803d'], [/^dm(\s|$)|payback|ikea/i, '#1d4ed8'], [/^jö(\s|$)|billa|hofer/i, '#a16207'], [/obi|bauhaus|hornbach/i, '#c2410c'], [/bipa|xxx|media/i, '#b91c1c']];

// Lesen und Erzeugen der Codes, erst bei Bedarf geladen
const zxing = {};
const zxingLoad = (kind) => (zxing[kind] ||= import(`${ZXING}es/${kind}/index.js`).then((m) => {
  m.prepareZXingModule({ overrides: { locateFile: (p, prefix) => (p.endsWith('.wasm') ? `${ZXING}${kind}/${p}` : prefix + p) } });
  return m;
}).catch((err) => { delete zxing[kind]; throw err; }));
async function cardWrite(code, format) {
  if (CARD_DIGITS[format] && !CARD_DIGITS[format].test(code)) return null;
  const r = await (await zxingLoad('writer')).writeBarcode(code, { format, scale: 3 });
  return r.error || !r.svg ? null : { code, format, svg: r.svg, image: r.image };
}
// Ohne Angabe: EAN nur, wenn Länge und Prüfziffer stimmen, sonst Code 128
async function cardMake(code, format) {
  for (const f of format ? [format] : ['EAN13', 'EAN8', 'Code128']) { const r = await cardWrite(code, f); if (r) return r; }
  return null;
}
// Liest den ersten Code aus einem Bild, baut ihn nach und liest den Nachbau zur Kontrolle. null = kein Code im Bild.
async function cardRead(image) {
  const { readBarcodes } = await zxingLoad('reader');
  const r = (await readBarcodes(image, { maxNumberOfSymbols: 1 }))[0];
  if (!r) return null;
  const made = await cardWrite(r.text, r.format === 'UPCA' ? 'EAN13' : r.format).catch(() => null);
  const back = made && CARD_FORMATS[made.format] && (await readBarcodes(made.image, { maxNumberOfSymbols: 1 }))[0];
  if (!back || back.contentType !== r.contentType || String(back.bytes) !== String(r.bytes)) throw new Error('Dieser Code lässt sich nicht originalgetreu nachbauen.');
  return made;
}
const cardImg = (c) => h('img', { class: 'card-code' + (CARD_SQUARE.includes(c.format) ? ' square' : ''), alt: 'Code ' + c.code, src: 'data:image/svg+xml,' + encodeURIComponent(c.svg) });

function cardDialog(cls, label, ...kids) {
  const dlg = h('dialog', { class: 'card ' + cls, 'aria-label': label }, kids);
  const close = () => dlg.close();
  window.addEventListener('hashchange', close);
  dlg.addEventListener('close', () => { window.removeEventListener('hashchange', close); dlg.remove(); });
  document.body.append(dlg); dlg.showModal();
  return dlg;
}
function cardShow(c) {
  const owner = memberName(c.member_id);
  const dlg = cardDialog('card-show', c.name, h('h2', { text: c.name }), owner && h('p', { class: 'sub', text: owner }), cardImg(c), h('p', { class: 'card-num', text: c.code }),
    h('p', { class: 'sub', text: 'Wenn die Kassa nicht liest: Bildschirm heller stellen.' }),
    h('div', { class: 'btns' }, h('button', { class: 'btn', type: 'button', text: 'Schließen', onclick: () => dlg.close() }),
      adult() && h('button', { class: 'btn quiet', type: 'button', onclick: () => { dlg.close(); cardEdit(c); } }, icon('edit'), 'Bearbeiten')));
  // Bildschirm anlassen, solange die Karte offen ist
  let lock = null;
  const awake = async () => {
    if (document.hidden || !dlg.open) return;
    try { const l = await navigator.wakeLock?.request('screen'); if (dlg.open) lock = l; else l?.release(); } catch {}
  };
  document.addEventListener('visibilitychange', awake);
  dlg.addEventListener('close', () => { document.removeEventListener('visibilitychange', awake); lock?.release(); });
  awake();
}

function cardScan(onFound) {
  const video = h('video', { class: 'card-video', playsinline: true, muted: true }); video.muted = true;
  const msg = h('p', { class: 'sub', role: 'status', text: 'Kamera startet ...' });
  const dlg = cardDialog('shop-dlg', 'Karte scannen', h('h2', { text: 'Karte scannen' }), video, msg,
    h('div', { class: 'btns' }, h('button', { class: 'btn quiet', type: 'button', text: 'Abbrechen', onclick: () => dlg.close() })));
  let stream = null;
  const stop = () => stream?.getTracks().forEach((t) => t.stop());
  dlg.addEventListener('close', stop);
  (async () => {
    try {
      if (!navigator.mediaDevices) throw new Error('Dieser Browser gibt die Kamera nicht frei.');
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } });
      if (!dlg.open) return stop();
      video.srcObject = stream; await video.play();
      await zxingLoad('reader');
      msg.textContent = 'Halte den Code der Karte ins Bild.';
      const cv = document.createElement('canvas'), ctx = cv.getContext('2d', { willReadFrequently: true });
      while (dlg.open) {
        if (video.videoWidth && !document.hidden) {
          cv.width = video.videoWidth; cv.height = video.videoHeight; ctx.drawImage(video, 0, 0);
          const r = await cardRead(ctx.getImageData(0, 0, cv.width, cv.height)).catch((err) => { if (isOffline(err)) throw err; msg.textContent = err.message; });
          if (r && dlg.open) { dlg.close(); onFound(r); return; }
        }
        await new Promise((ok) => setTimeout(ok, 150));
      }
    } catch (err) {
      stop();
      msg.textContent = err.name === 'NotAllowedError' ? 'Die Kamera ist nicht erlaubt. Erlaube sie in den Einstellungen des Browsers, oder nimm ein Foto oder einen Screenshot.'
        : isOffline(err) ? 'Zum Scannen brauchst du beim ersten Mal Empfang.' : 'Das hat nicht geklappt: ' + err.message;
    }
  })();
}
async function cardPhoto(file) {
  const bmp = await createImageBitmap(file), k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
  const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
  const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.drawImage(bmp, 0, 0, cv.width, cv.height); bmp.close();
  return cardRead(ctx.getImageData(0, 0, cv.width, cv.height));
}

function cardEdit(c) {
  let made = c ? { code: c.code, format: c.format, svg: c.svg } : null, run = 0, colorChosen = !!c, busy = false;
  const name = h('input', { type: 'text', maxlength: 40, required: true, value: c?.name, placeholder: 'z. B. dm' });
  const code = h('input', { type: 'text', maxlength: 500, required: true, value: c?.code, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
  const format = h('select', {}, h('option', { value: '', text: 'Automatisch' }), Object.entries(CARD_FORMATS).map(([v, t]) => h('option', { value: v, text: t, selected: v === c?.format })));
  const color = h('select', {}, Object.entries(CARD_COLORS).map(([v, t]) => h('option', { value: v, text: t, selected: v === (c?.color || '#475569') })));
  const who = h('select', {}, h('option', { value: '', text: 'alle' }), members.map((m) => h('option', { value: m.id, text: m.name, selected: m.id === c?.member_id })));
  const hint = h('p', { class: 'note full', hidden: true, text: 'jö lässt sich laut BIPA nicht in Karten-Apps nutzen. Nimm dafür die jö äpp oder die Plastikkarte.' });
  const preview = h('div', { class: 'card-preview full' }), msg = h('p', { class: 'note full', role: 'status', hidden: true });
  const say = (t) => { msg.textContent = t || ''; msg.hidden = !t; };
  const draw = () => { preview.hidden = !made; preview.replaceChildren(...(made ? [cardImg(made), h('p', { class: 'sub', text: CARD_FORMATS[made.format] })] : [])); };
  const check = async () => {
    const mine = ++run, text = code.value.trim();
    if (!text) { made = null; draw(); say(''); return; }
    try {
      const r = await cardMake(text, format.value);
      if (mine !== run) return;
      made = r; draw(); say(r ? '' : 'Diese Nummer passt nicht zur gewählten Art. Prüfe die Ziffern oder wähle "Automatisch".');
    } catch (err) { if (mine === run) { made = null; draw(); say(isOffline(err) ? 'Zum Anlegen brauchst du Empfang.' : 'Das hat nicht geklappt: ' + err.message); } }
  };
  const found = (r) => { run++; made = r; code.value = r.code; format.value = r.format; draw(); say('Code erkannt.'); if (!name.value) name.focus(); };
  const file = h('input', { type: 'file', class: 'file-input', accept: 'image/png,image/jpeg,image/webp' });
  file.onchange = async () => {
    const f = file.files[0]; file.value = ''; if (!f) return;
    say('Suche den Code ...');
    try { const r = await cardPhoto(f); if (r) found(r); else say('Auf dem Bild ist kein Code zu erkennen. Versuch es schärfer und gerade von oben.'); } catch (err) { say(isOffline(err) ? 'Dafür brauchst du Empfang.' : 'Das hat nicht geklappt: ' + err.message); }
  };
  const store = async (promise, text) => {
    if (busy) return; busy = true;
    try { await q(promise); } catch (err) { toast('Das hat nicht geklappt: ' + (err.message || err)); return; } finally { busy = false; }
    dlg.close(); toast(text); viewKarten();
  };
  const form = h('form', { class: 'row' }, h('h2', { class: 'full', text: c ? c.name : 'Neue Karte' }),
    h('div', { class: 'btns full' }, h('button', { class: 'btn small', type: 'button', onclick: () => cardScan(found) }, icon('camera'), 'Mit Kamera scannen'),
      h('button', { class: 'btn quiet small', type: 'button', onclick: () => file.click() }, icon('upload'), 'Foto oder Screenshot'), file),
    lab('Geschäft', name, 'full'), hint, lab('Nummer', code, 'full'), lab('Art', format, 'full'), msg, preview, lab('Farbe', color, 'grow'), lab('Gehört', who, 'grow'),
    h('div', { class: 'btns full' }, h('button', { class: 'btn', type: 'submit', text: 'Speichern' }), h('button', { class: 'btn quiet', type: 'button', text: 'Abbrechen', onclick: () => dlg.close() }),
      c && h('button', { class: 'btn quiet', type: 'button', text: 'Löschen', onclick: () => { if (confirm(`Karte "${c.name}" wirklich löschen?`)) store(sb.from('cards').delete().eq('id', c.id), 'Karte gelöscht.'); } })));
  const named = () => { hint.hidden = !/^jö(\s|$)/i.test(name.value.trim()); if (!colorChosen) color.value = CARD_GUESS.find(([re]) => re.test(name.value.trim()))?.[1] || '#475569'; };
  name.addEventListener('input', named); color.addEventListener('change', () => { colorChosen = true; });
  let timer; code.addEventListener('input', () => { made = null; run++; clearTimeout(timer); timer = setTimeout(check, 300); });
  format.addEventListener('change', check);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!made || made.code !== code.value.trim()) { clearTimeout(timer); await check(); }
    if (!made || !name.value.trim()) return;
    const row = { name: name.value.trim(), code: made.code, format: made.format, svg: made.svg, color: color.value, member_id: +who.value || null };
    store(c ? sb.from('cards').update(row).eq('id', c.id) : sb.from('cards').insert(row), 'Karte gespeichert.');
  });
  const dlg = cardDialog('shop-dlg', c ? c.name + ' bearbeiten' : 'Neue Karte', form);
  named(); draw();
}

// Zeigt zuerst den Stand vom Gerät und holt dann den neuen
function viewKarten() {
  chrome('Kundenkarten', cardsBack);
  if (!cardsUi?.isConnected) { cardsUi = h('section', { class: 'card' }); main.replaceChildren(cardsUi); }
  cardsDraw();
  if (session) cardsSync().then(cardsDraw, (err) => { if (location.hash !== '#karten') return; if (!isOffline(err)) setStatus('Kundenkarten: ' + (err.message || err)); else if (!cards) setStatus('Kein Empfang. Die Karten sind auf diesem Gerät noch nicht gespeichert.'); });
}
function cardsDraw() {
  if (!cardsUi?.isConnected) return;
  cardsUi.replaceChildren(...[h('header', {}, h('h2', { text: 'Kundenkarten' }), h('p', { class: 'sub', text: 'Antippen und an der Kassa vorzeigen' })),
    adult() && h('div', { class: 'btns' }, h('button', { class: 'btn small', type: 'button', onclick: () => cardEdit() }, icon('plus'), 'Neue Karte')),
    !cards ? h('p', { class: 'empty', text: 'Lädt ...' }) : !cards.length ? h('p', { class: 'empty', text: 'Noch keine Karten.' })
      : h('ul', { class: 'card-grid' }, cards.map((c) => h('li', {}, h('button', { class: 'card-tap', type: 'button', style: `background:${c.color}`, onclick: () => cardShow(c) },
        h('strong', { text: c.name }), h('span', { text: memberName(c.member_id) })))))].filter(Boolean));
}

/* ---------- Nummern ---------- */
const GROUPS = ['Familie', 'Ärzte', 'Schule', 'Sonstiges'];
const EMERG = [['Euronotruf', '112'], ['Rettung', '144'], ['Polizei', '133'], ['Feuerwehr', '122'], ['Gesundheitsberatung', '1450'], ['Vergiftungsinformation', '01 406 43 43']];
function numRow(name, note, phone, extra) {
  return h('li', {}, h('div', { class: 'grow-txt' }, h('strong', { text: name }), note ? h('span', { class: 'meta', text: note }) : null),
    h('a', { class: 'num', href: 'tel:' + phone.replace(/[^\d+]/g, ''), text: phone }),
    h('button', { class: 'iconbtn', type: 'button', 'aria-label': 'Nummer kopieren', onclick: () => navigator.clipboard?.writeText(phone).then(() => toast(`${name}: ${phone} kopiert`)) }, icon('copy')), extra);
}
async function viewNummern() {
  chrome('Nummern', true);
  const contacts = await q(sb.from('contacts').select('*').order('name'));
  const name = h('input', { type: 'text', maxlength: 60, required: true, placeholder: 'z. B. Dr. Berger' });
  const phone = h('input', { type: 'text', maxlength: 30, required: true, placeholder: '+43 ...', inputmode: 'tel' });
  const grp = h('select', {}, GROUPS.map((g2) => h('option', { value: g2, text: g2 })));
  const note = h('input', { type: 'text', maxlength: 80, placeholder: 'z. B. Kinderärztin' });
  const form = h('form', { class: 'row' }, lab('Name', name, 'grow'), lab('Nummer', phone, 'grow'), lab('Gruppe', grp, 'grow'), lab('Notiz', note, 'grow'), h('button', { class: 'btn', type: 'submit', text: 'Speichern' }));
  form.addEventListener('submit', (e) => { e.preventDefault(); act(sb.from('contacts').insert({ name: name.value.trim(), phone: phone.value.trim(), grp: grp.value, note: note.value.trim() })); });
  const body = h('div', { class: 'stack' });
  if (!contacts.length) body.append(h('p', { class: 'empty', text: 'Noch keine Nummern. Trage Mama, Papa, Ärzte und Schule oben ein.' }));
  for (const g2 of GROUPS) {
    const list = contacts.filter((c) => c.grp === g2); if (!list.length) continue;
    body.append(h('div', {}, h('p', { class: 'grp', text: g2 }), h('ul', { class: 'list' }, list.map((c) =>
      numRow(c.name, c.note, c.phone, adult() && h('button', { class: 'iconbtn del', type: 'button', 'aria-label': c.name + ' löschen', onclick: () => act(sb.from('contacts').delete().eq('id', c.id)) }, icon('x')))))));
  }
  main.replaceChildren(h('div', { class: 'cols' },
    h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Nummern' })), adult() ? form : null, body),
    h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Notruf' }), h('p', { class: 'sub', text: 'Österreich' })), h('ul', { class: 'list' }, EMERG.map((e) => numRow(e[0], '', e[1]))))));
}

/* ---------- Stundenplan ---------- */
let selKid = 0, ttEditing = false;
const PERIODS = 8;
async function viewStundenplan() {
  chrome('Stundenplan', true);
  const kids = members.filter((m) => m.is_kid);
  const card = h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Stundenplan' }), h('p', { class: 'sub', text: 'Von Hand eintragen oder als Foto oder PDF der Schule hochladen' })));
  main.replaceChildren(card);
  if (!kids.length) { card.append(h('p', { class: 'empty', text: 'Noch kein Kind markiert.' })); return; }
  if (!kids.some((k) => k.id === selKid)) selKid = kids[0].id;
  card.append(h('div', { class: 'chips' }, kids.map((k) => h('button', { class: 'chip' + (k.id === selKid ? ' on' : ''), type: 'button', text: k.name, onclick: () => { selKid = k.id; ttEditing = false; render(); } }))));
  const [cells, times, files] = await Promise.all([
    q(sb.from('tt_cells').select('*').eq('member_id', selKid)), q(sb.from('tt_times').select('*').eq('member_id', selKid)), q(sb.from('tt_files').select('*').eq('member_id', selKid))]);
  const C = Object.fromEntries(cells.map((c) => [c.d + '-' + c.p, c.subject])), T = Object.fromEntries(times.map((t) => [t.p, t.label]));
  const file = files[0];
  const fileInput = h('input', { type: 'file', class: 'file-input', accept: 'image/png,image/jpeg,image/webp,application/pdf' });
  fileInput.onchange = async () => {
    const f = fileInput.files[0]; if (!f) return;
    if (f.size > 10 * 1024 * 1024) { toast('Die Datei ist größer als 10 MB.'); return; }
    const path = `${selKid}/${Date.now()}-${f.name.replace(/[^\w.-]/g, '_')}`;
    const up = await sb.storage.from('stundenplan').upload(path, f, { contentType: f.type });
    if (up.error) { toast('Hochladen fehlgeschlagen: ' + up.error.message); return; }
    if (file) await sb.storage.from('stundenplan').remove([file.path]);
    act(sb.from('tt_files').upsert({ member_id: selKid, path, mime: f.type, orig: f.name, uploaded_at: new Date().toISOString() }), 'Stundenplan hochgeladen.');
  };
  if (!adult()) ttEditing = false;
  if (adult()) card.append(h('div', { class: 'btns' },
    h('button', { class: 'btn quiet small', type: 'button', onclick: () => { ttEditing = !ttEditing; render(); } }, icon('edit'), ttEditing ? 'Fertig' : 'Bearbeiten'),
    h('button', { class: 'btn quiet small', type: 'button', onclick: () => fileInput.click() }, icon('upload'), 'Foto oder PDF hochladen'), fileInput));
  const todayIdx = (new Date().getDay() + 6) % 7;
  let last = 0; for (let i = 1; i <= PERIODS; i++) for (let d = 0; d < 5; d++) if (C[d + '-' + i]) last = i;
  const wrap = h('div', { class: 'tt' });
  if (!ttEditing && !last) wrap.append(h('p', { class: 'empty', text: 'Noch nichts eingetragen. Tippe auf "Bearbeiten" oder lade den Plan der Schule hoch.' }));
  else {
    const head = h('tr', {}, h('th', { text: 'Std.' }), [0, 1, 2, 3, 4].map((d) => h('th', { class: d === todayIdx ? 'tod' : '', text: DAYS[d][0] })));
    const body = h('tbody', {}, [...Array(ttEditing ? PERIODS : last)].map((_, i) => {
      const r = i + 1;
      let first;
      if (ttEditing) {
        const ti = h('input', { type: 'text', maxlength: 20, value: T[r] || '', placeholder: r + '.', 'aria-label': `Zeit der ${r}. Stunde` });
        ti.onchange = () => { const v = ti.value.trim(); save(v ? sb.from('tt_times').upsert({ member_id: selKid, p: r, label: v }) : sb.from('tt_times').delete().match({ member_id: selKid, p: r })); };
        first = h('td', { class: 'hr' }, ti);
      } else first = h('td', { class: 'hr' }, r + '.', T[r] ? h('span', { class: 'meta', text: T[r] }) : null);
      return h('tr', {}, first, [0, 1, 2, 3, 4].map((d) => {
        const cls = d === todayIdx ? 'tod' : '';
        if (!ttEditing) return h('td', { class: 'c ' + cls, text: C[d + '-' + r] || '' });
        const inp = h('input', { type: 'text', maxlength: 30, value: C[d + '-' + r] || '', 'aria-label': `${DAYS[d][1]}, ${r}. Stunde` });
        inp.onchange = () => { const v = inp.value.trim(); save(v ? sb.from('tt_cells').upsert({ member_id: selKid, d, p: r, subject: v }) : sb.from('tt_cells').delete().match({ member_id: selKid, d, p: r })); };
        return h('td', { class: cls }, inp);
      }));
    }));
    wrap.append(h('table', { class: ttEditing ? 'edit' : '' }, h('thead', {}, head), body));
  }
  card.append(wrap);
  if (file) {
    const { data } = await sb.storage.from('stundenplan').createSignedUrl(file.path, 3600);
    const url = data?.signedUrl, isImg = file.mime.startsWith('image/');
    card.append(h('h3', { text: 'Plan der Schule' }));
    if (isImg && url) card.append(h('div', { class: 'tt' }, h('a', { href: url, target: '_blank', rel: 'noopener' }, h('img', { src: url, alt: 'Stundenplan der Schule' }))));
    card.append(h('div', { class: 'btns' },
      url ? h('a', { class: 'btn quiet small', href: url, target: '_blank', rel: 'noopener' }, icon('link'), isImg ? 'Bild groß öffnen' : 'PDF öffnen') : null,
      adult() && h('button', { class: 'btn quiet small', type: 'button', text: 'Datei entfernen', onclick: async () => {
        if (!confirm('Datei wirklich entfernen?')) return;
        await sb.storage.from('stundenplan').remove([file.path]);
        act(sb.from('tt_files').delete().eq('member_id', selKid), 'Datei entfernt.');
      } })));
  }
}

/* ---------- Ämtchen ---------- */
let choreKid = 0;
async function viewAemtchen() {
  chrome('Ämtchen', true);
  const kids = members.filter((m) => m.is_kid);
  const card = h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Ämtchen' }), h('p', { class: 'sub', text: 'Abhaken bringt Punkte' })));
  main.replaceChildren(card);
  if (!kids.length) { card.append(h('p', { class: 'empty', text: 'Noch kein Kind markiert.' })); return; }
  if (!kids.some((k) => k.id === choreKid)) choreKid = (kids.find((k) => k.id === me.member_id) || kids[0]).id;
  const today = ymd(new Date()), mon = ymd(mondayOf(new Date()));
  const [chores, done] = await Promise.all([
    q(sb.from('chores').select('*').eq('active', true).order('freq').order('id')),
    q(sb.from('chore_done').select('id,chore_id,member_id,done_on,points'))]);
  const sum = (id, from) => done.filter((d) => d.member_id === id && (!from || d.done_on >= from)).reduce((n, d) => n + d.points, 0);
  card.append(h('div', { class: 'score' }, kids.map((k) => h('button', { class: 'scorebox' + (k.id === choreKid ? ' on' : ''), type: 'button', onclick: () => { choreKid = k.id; render(); } },
    h('strong', { text: k.name }), h('span', { class: 'big', text: String(sum(k.id, mon)) }), h('span', { class: 'meta', text: `Punkte diese Woche · ${sum(k.id)} gesamt` })))));
  const mine = chores.filter((c) => c.member_id === choreKid);
  const canTick = adult() || choreKid === me.member_id;
  const row = (c) => {
    const hit = done.find((d) => d.chore_id === c.id && (c.freq === 'tag' ? d.done_on === today : d.done_on >= mon));
    const cb = h('input', { type: 'checkbox', 'aria-label': c.title + (hit ? ' wieder öffnen' : ' abhaken') });
    cb.checked = !!hit; cb.disabled = !canTick;
    cb.onchange = () => act(hit ? sb.from('chore_done').delete().eq('id', hit.id) : sb.from('chore_done').insert({ chore_id: c.id, member_id: c.member_id, done_on: today, points: c.points }), hit ? null : `+${c.points} ${c.points === 1 ? 'Punkt' : 'Punkte'}`);
    return h('li', { class: hit ? 'done' : '' }, cb,
      h('div', { class: 'grow-txt' }, h('strong', { text: c.title }), h('span', { class: 'meta', text: c.freq === 'tag' ? 'jeden Tag' : 'einmal pro Woche' })),
      h('span', { class: 'chip', text: `${c.points} P.` }),
      adult() && h('button', { class: 'iconbtn del', type: 'button', 'aria-label': c.title + ' entfernen', onclick: () => act(sb.from('chores').update({ active: false }).eq('id', c.id)) }, icon('x')));
  };
  for (const [f, label] of [['tag', 'Täglich'], ['woche', 'Diese Woche']]) {
    const list = mine.filter((c) => c.freq === f); if (!list.length) continue;
    card.append(h('p', { class: 'grp', text: label }), h('ul', { class: 'list' }, list.map(row)));
  }
  if (!mine.length) card.append(h('p', { class: 'empty', text: adult() ? 'Noch keine Ämtchen. Trage unten das erste ein.' : 'Für dich ist noch nichts eingetragen.' }));
  if (adult()) {
    const title = h('input', { type: 'text', maxlength: 80, required: true, placeholder: 'z. B. Geschirrspüler ausräumen' });
    const who = h('select', {}, kids.map((k) => h('option', { value: String(k.id), text: k.name })));
    who.value = String(choreKid);
    const pts = h('input', { type: 'number', min: 0, max: 100, value: 1, inputmode: 'numeric' });
    const freq = h('select', {}, h('option', { value: 'tag', text: 'täglich' }), h('option', { value: 'woche', text: 'wöchentlich' }));
    const form = h('form', { class: 'row' }, lab('Ämtchen', title, 'grow'), lab('Wer', who, 'grow'), lab('Punkte', pts, 'w-qty'), lab('Wie oft', freq, 'grow'), h('button', { class: 'btn', type: 'submit', text: 'Hinzufügen' }));
    form.addEventListener('submit', (e) => { e.preventDefault(); act(sb.from('chores').insert({ title: title.value.trim(), member_id: +who.value, points: parseInt(pts.value, 10) || 0, freq: freq.value })); });
    card.append(h('h3', { text: 'Neues Ämtchen' }), form,
      h('p', { class: 'note', text: 'Kinder können heute und gestern abhaken. Entfernte Ämtchen behalten ihre Punkte.' }));
  }
}

/* ---------- Geburtstage ---------- */
function nextOcc(b, from) {
  const [y, m, d] = b.day.split('-').map(Number);
  let n = new Date(from.getFullYear(), m - 1, d);
  if (n < from) n = new Date(from.getFullYear() + 1, m - 1, d);
  return { date: n, inDays: Math.round((n - from) / 864e5), age: b.year_known ? n.getFullYear() - y : null };
}
function bdText(b, o) {
  const when = o.inDays === 0 ? 'heute' : o.inDays === 1 ? 'morgen' : `in ${o.inDays} Tagen`;
  const what = b.kind === 'Geburtstag' ? (o.age != null ? `wird ${o.age}` : 'Geburtstag') : (o.age != null ? `${o.age}. Jahrestag` : 'Jahrestag');
  return { when, what };
}
async function loadBirthdays() { return q(sb.from('birthdays').select('*')); }
// Namensteile aus "Anna Hubers Geburtstag" oder "Alles Gute, Anna!" für den Vergleich
const BD_WORDS = new Set(['geburtstag', 'geburtstage', 'geb', 'birthday', 'happy', 'hat', 'hats', 'heute', 'alles', 'gute', 'zum', 'von', 'vom', 'der', 'die', 'und', 'wird', 'jahre', 'jahrestag', 'hochzeitstag', 'anniversary', 's']);
const nameParts = (t) => t.toLowerCase().normalize('NFC').split(/[^\p{L}]+/u).filter((w) => w && !BD_WORDS.has(w));
const samePart = (a, b) => a === b || a + 's' === b || b + 's' === a;
function sameName(a, b) {
  const [s, l] = [nameParts(a), nameParts(b)].sort((x, y) => x.length - y.length);
  return s.length > 0 && s.every((w) => l.some((v) => samePart(w, v)));
}
function eventKind(e) {
  if (!e.allDay) return null;
  if (/jahrestag|hochzeitstag|anniversary/i.test(e.title)) return 'Jahrestag';
  return e.type === 'birthday' || /geburtstag|birthday|\bgeb\b/i.test(e.title) ? 'Geburtstag' : null;
}
// Geburtstage aus Google weglassen, die schon in der Familienliste stehen oder in mehreren Kalendern vorkommen
function withoutDoubleBirthdays(evs, bdays) {
  const seen = [];
  return evs.filter((e) => {
    const kind = eventKind(e);
    if (!kind) return true;
    if (bdays.some((b) => b.kind === kind && sameName(b.name, e.title))) return false;
    if (seen.some((x) => x.kind === kind && sameName(x.title, e.title))) return false;
    seen.push({ kind, title: e.title });
    return true;
  });
}
function upcoming(list, days) {
  const t = new Date(); t.setHours(0, 0, 0, 0);
  return list.map((b) => ({ b, o: nextOcc(b, t) })).filter((x) => days == null || x.o.inDays <= days).sort((a, c) => a.o.inDays - c.o.inDays);
}
function bdRow({ b, o }, extra) {
  const { when, what } = bdText(b, o);
  return h('li', {}, icon(b.kind === 'Geburtstag' ? 'cake' : 'heart'),
    h('div', { class: 'grow-txt' }, h('strong', { text: b.name }), h('span', { class: 'meta', text: [what, fmtShort.format(o.date), b.note].filter(Boolean).join(' · ') })),
    h('span', { class: 'chip' + (o.inDays <= 7 ? ' warn' : ''), text: when }), extra || null);
}
// Nur der Name lässt sich ausbessern; bei falschem Datum löschen und neu eintragen
function renameBirthday(b, li) {
  const old = [...li.childNodes];
  const inp = h('input', { type: 'text', maxlength: 60, required: true, 'aria-label': 'Name', value: b.name });
  const form = h('form', { class: 'row grow-txt' }, lab('Name', inp, 'grow'),
    h('button', { class: 'btn small', type: 'submit', text: 'Speichern' }), h('button', { class: 'btn quiet small', type: 'button', text: 'Abbrechen', onclick: () => li.replaceChildren(...old) }));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = inp.value.trim();
    if (!v) return;
    if (v === b.name) return li.replaceChildren(...old);
    act(sb.from('birthdays').update({ name: v }).eq('id', b.id), 'Name gespeichert.');
  });
  li.replaceChildren(form); inp.focus();
}
async function viewGeburtstage() {
  chrome('Geburtstage', true);
  const list = upcoming(await loadBirthdays());
  const card = h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Geburtstage und Jahrestage' }), h('p', { class: 'sub', text: 'Die nächsten zuerst. Auf der Startseite erscheinen sie 14 Tage vorher, die Push-Nachricht kommt nur am Tag selbst.' })));
  const name = h('input', { type: 'text', maxlength: 60, required: true, placeholder: 'z. B. Vorname Nachname' });
  const day = h('input', { type: 'date', required: true });
  const kind = h('select', {}, h('option', { value: 'Geburtstag', text: 'Geburtstag' }), h('option', { value: 'Jahrestag', text: 'Jahrestag' }));
  const yk = h('input', { type: 'checkbox' }); yk.checked = true;
  const note = h('input', { type: 'text', maxlength: 80, placeholder: 'z. B. Geschenkidee' });
  const form = h('form', { class: 'row' }, lab('Name', name, 'grow'), lab('Datum', day, 'w-date'), lab('Art', kind, 'grow'), lab('Notiz', note, 'grow'),
    h('label', { class: 'f check' }, yk, 'Jahr bekannt'), h('button', { class: 'btn', type: 'submit', text: 'Speichern' }));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const twin = list.find((x) => x.b.kind === kind.value && x.b.day.slice(5) === day.value.slice(5) && sameName(x.b.name, name.value));
    if (twin && !confirm(`${twin.b.name} steht an diesem Tag schon in der Liste. Trotzdem speichern?`)) return;
    act(sb.from('birthdays').insert({ name: name.value.trim(), day: day.value, kind: kind.value, year_known: yk.checked, note: note.value.trim() }));
  });
  card.append(form);
  if (!adult()) card.append(h('p', { class: 'note', text: 'Etwas falsch eingetragen? Ausbessern und löschen können nur Mama und Papa.' }));
  card.append(h('ul', { class: 'list' }, list.length ? list.map((x) => {
    const li = bdRow(x, adult() && [
      h('button', { class: 'iconbtn', type: 'button', 'aria-label': 'Namen von ' + x.b.name + ' ausbessern', onclick: () => renameBirthday(x.b, li) }, icon('edit')),
      h('button', { class: 'iconbtn del', type: 'button', 'aria-label': x.b.name + ' löschen', onclick: () => act(sb.from('birthdays').delete().eq('id', x.b.id)) }, icon('x'))]);
    return li;
  }) : h('li', {}, h('p', { class: 'empty', text: 'Noch nichts eingetragen.' }))));
  main.replaceChildren(card);
}

/* ---------- Dokumente ---------- */
const DOC_CATS = ['Gesundheit', 'Versicherung', 'Garantie', 'Ausweise', 'Schule', 'Sonstiges'];
const DOC_TYPES = 'image/png,image/jpeg,image/webp,image/heic,application/pdf';
const DOC_MAX = 20 * 1024 * 1024;
let docSearch = '', docNotes = []; // docNotes: Hinweise zur Größe nach dem letzten Hochladen, einmal gezeigt
const byTitle = (a, b) => a.title.localeCompare(b.title, 'de', { numeric: true });
const DOC_SORTS = { bereich: ['Nach Bereich'], az: ['Name A bis Z', byTitle], za: ['Name Z bis A', (a, b) => byTitle(b, a)] };
const docPages = (d) => [{ path: d.path, mime: d.mime, size: d.size }, ...(d.more || [])];
const fmtSize = (n) => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
// Verkleinern liefert { file, why }: why nennt den Grund, wenn eine große Datei bleibt, wie sie ist.
const shrink = (f) => f.type === 'application/pdf' ? shrinkPdf(f) : f.type.startsWith('image/') ? shrinkPhoto(f) : { file: f };
// Fotos verkleinern: längste Seite höchstens 2400 Pixel, als JPEG. PDFs, kleine Bilder und alles, was der Browser nicht lesen kann, bleiben wie sie sind.
async function shrinkPhoto(f) {
  const heic = f.type === 'image/heic';
  if (f.size < 500 * 1024 && !heic) return { file: f };
  try {
    const { blob } = await toJpeg(await createImageBitmap(f, { imageOrientation: 'from-image' }), 0.85);
    if (!blob || (blob.size >= f.size && !heic)) return { file: f, why: 'das Foto ist schon gut komprimiert' };
    return { file: new File([blob], f.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) };
  } catch { return { file: f, why: 'der Browser kann dieses Fotoformat nicht lesen' }; }
}
async function toJpeg(img, quality) {
  const k = Math.min(1, 2400 / Math.max(img.width, img.height));
  const c = h('canvas', { width: Math.round(img.width * k), height: Math.round(img.height * k) }), ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, 0, 0, c.width, c.height); img.close();
  return { blob: await new Promise((ok) => c.toBlob(ok, 'image/jpeg', quality)), width: c.width, height: c.height };
}
// PDFs verkleinern: nur die eingebetteten Bilder (Scans) werden neu gespeichert, Text bleibt Text.
// Signierte PDFs (Amtssignatur) bleiben unangetastet, sonst wäre die Signatur ungültig.
const PDF_LIB = 'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.esm.min.js';
async function shrinkPdf(f) {
  if (f.size < 500 * 1024) return { file: f };
  const stay = (why) => ({ file: f, why });
  const bytes = new Uint8Array(await f.arrayBuffer());
  if (new TextDecoder('latin1').decode(bytes).includes('/ByteRange')) return stay('das PDF ist digital signiert, beim Verkleinern würde die Signatur ungültig');
  let L, doc;
  try { L = await import(PDF_LIB); } catch { return stay('das Programm zum Verkleinern konnte nicht geladen werden, bitte Internet oder Werbeblocker prüfen'); }
  const { PDFDocument, PDFName, PDFRawStream, PDFNumber, PDFArray, PDFRef } = L, N = (x) => PDFName.of(x);
  try { doc = await PDFDocument.load(bytes, { updateMetadata: false }); }
  catch (e) { return stay(/encrypted/i.test(e.message) ? 'das PDF ist geschützt' : 'das PDF ist ungewöhnlich aufgebaut und konnte nicht gelesen werden'); }
  try {
    const images = doc.context.enumerateIndirectObjects().filter(([, o]) => o instanceof PDFRawStream && o.dict.lookup(N('Subtype')) === N('Image'));
    const masks = new Set(images.flatMap(([, o]) => ['SMask', 'Mask'].map((k) => o.dict.get(N(k)))).filter((x) => x instanceof PDFRef));
    const skipped = new Map(); let big = 0;
    for (const [ref, o] of images) {
      if (masks.has(ref) || o.contents.length < 50 * 1024) continue;
      big++;
      let res; try { res = await shrinkPdfImage(L, o); } catch { res = 'Bild nicht lesbar'; }
      if (typeof res === 'string') { skipped.set(res, Math.max(skipped.get(res) || 0, o.contents.length)); continue; }
      const nd = o.dict.clone(doc.context);
      for (const k of ['Decode', 'DecodeParms']) nd.delete(N(k));
      for (const [k, v] of Object.entries({ Width: res.width, Height: res.height, Filter: 'DCTDecode', ColorSpace: 'DeviceRGB', Length: res.blob.size })) nd.set(N(k), typeof v === 'number' ? PDFNumber.of(v) : N(v));
      doc.context.assign(ref, PDFRawStream.of(nd, new Uint8Array(await res.blob.arrayBuffer())));
    }
    const out = await doc.save();
    if (out.length < f.size * 0.9) return { file: new File([out], f.name, { type: f.type }) };
    if (!big) return stay('das PDF enthält keine großen Bilder, die man verkleinern könnte');
    const [top] = [...skipped].sort((x, y) => y[1] - x[1]);
    return stay(!top || top[0] === KOMPAKT ? KOMPAKT : `die Bilder darin sind in einem Format gespeichert, das die App nicht umwandeln kann (${top[0]})`);
  } catch { return stay('beim Verkleinern ist ein Fehler aufgetreten'); }
}
const KOMPAKT = 'die Bilder darin sind schon gut komprimiert';
// Ein Bild aus einem PDF neu speichern. Geht es nicht, kommt der Grund als Text zurück.
async function shrinkPdfImage({ PDFName, PDFRawStream, PDFNumber, PDFArray, PDFDict, decodePDFRawStream }, o) {
  const N = (x) => PDFName.of(x), d = o.dict, get = (k) => d.lookup(N(k)), num = (k, from = d) => { const v = from.lookup(N(k)); return v instanceof PDFNumber ? v.asNumber() : 0; };
  const list = (v) => v instanceof PDFArray ? [...Array(v.size())].map((_, i) => v.lookup(i)) : v ? [v] : [];
  const filters = list(get('Filter')), last = filters.at(-1), name = last ? last.asString().slice(1) : 'unkomprimiert';
  if (name === 'JPXDecode') return 'JPEG 2000';
  if (num('BitsPerComponent') !== 8) return 'Schwarzweiß oder wenige Farben';
  if (get('Mask') instanceof PDFArray) return 'transparente Farbe';
  if (list(get('Decode')).some((v, i) => v.asNumber() !== i % 2)) return 'umgekehrte Farben';
  const cs = get('ColorSpace'), kind = cs instanceof PDFArray ? cs.lookup(0) : cs;
  const ch = kind === N('ICCBased') ? num('N', cs.lookup(1).dict) : { '/DeviceRGB': 3, '/CalRGB': 3, '/DeviceGray': 1, '/CalGray': 1 }[kind?.asString()];
  if (ch !== 1 && ch !== 3) return 'Farbraum ' + (ch === 4 ? 'CMYK' : kind?.asString().slice(1) || 'unbekannt');
  const w = num('Width'), hgt = num('Height');
  let img;
  if (name === 'DCTDecode') {
    let jpg = o.contents;
    if (filters.length > 1) { // zusätzlich verpacktes JPEG: erst auspacken
      const dd = d.clone(); dd.delete(N('DecodeParms')); dd.set(N('Filter'), d.context.obj(filters.slice(0, -1)));
      jpg = decodePDFRawStream(PDFRawStream.of(dd, o.contents)).decode();
    }
    img = await createImageBitmap(new Blob([withoutExif(jpg)], { type: 'image/jpeg' }));
  } else if (name === 'FlateDecode' || name === 'LZWDecode' || !last) {
    const parms = list(get('DecodeParms')).filter((x) => x instanceof PDFDict).at(-1), pred = parms ? num('Predictor', parms) : 0;
    if (pred === 2) return 'TIFF-Kompression';
    let raw = last ? decodePDFRawStream(o).decode() : o.contents;
    if (pred >= 10) raw = undoPngFilter(raw, w * ch, hgt, ch);
    if (raw.length < w * hgt * ch) return 'unvollständiges Bild';
    const px = new ImageData(w, hgt), g = ch === 3 ? 1 : 0;
    for (let i = 0, p = 0; i < px.data.length; i += 4, p += ch) { px.data[i] = raw[p]; px.data[i + 1] = raw[p + g]; px.data[i + 2] = raw[p + 2 * g]; px.data[i + 3] = 255; }
    img = await createImageBitmap(px);
  } else return name.replace('Decode', '');
  const res = await toJpeg(img, 0.8);
  return res.blob && res.blob.size <= o.contents.length * 0.9 ? res : KOMPAKT;
}
// PNG-Zeilenfilter rückgängig machen (viele Scanner speichern Bilder in PDFs so)
function undoPngFilter(src, row, rows, bpp) {
  const out = new Uint8Array(row * rows);
  if (src.length < (row + 1) * rows) return new Uint8Array(0);
  for (let y = 0; y < rows; y++) {
    const t = src[y * (row + 1)], s = y * (row + 1) + 1, o = y * row;
    for (let x = 0; x < row; x++) {
      const a = x >= bpp ? out[o + x - bpp] : 0, b = y ? out[o + x - row] : 0, c = x >= bpp && y ? out[o + x - row - bpp] : 0;
      let p = 0;
      if (t === 1) p = a; else if (t === 2) p = b; else if (t === 3) p = (a + b) >> 1;
      else if (t === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); p = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      out[o + x] = src[s + x] + p;
    }
  }
  return out;
}
// EXIF aus einem JPEG entfernen: PDFs beachten die Drehung darin nicht, der Browser schon
function withoutExif(b) {
  const keep = [b.subarray(0, 2)]; let i = 2;
  while (i + 4 <= b.length && b[i] === 0xff && b[i + 1] !== 0xda) {
    const len = 2 + b[i + 2] * 256 + b[i + 3];
    if (b[i + 1] !== 0xe1) keep.push(b.subarray(i, i + len));
    i += len;
  }
  return new Blob([...keep, b.subarray(i)]);
}
// Lädt alle Dateien hoch; klappt eine nicht, werden die schon hochgeladenen wieder entfernt.
async function uploadDocFiles(category, files) {
  const done = [], notes = []; docNotes = [];
  for (const orig of files) {
    const { file: f, why } = await shrink(orig), mime = f.type || 'application/octet-stream';
    const path = `${category}/${Date.now()}-${done.length + 1}-${f.name.replace(/[^\w.-]/g, '_')}`;
    const { error } = await sb.storage.from('dokumente').upload(path, f, { contentType: mime });
    if (error) {
      if (done.length) await sb.storage.from('dokumente').remove(done.map((x) => x.path));
      toast('Hochladen fehlgeschlagen: ' + error.message); return null;
    }
    done.push({ path, mime, size: f.size });
    if (why) notes.push(`"${orig.name}" bleibt bei ${fmtSize(f.size)}: ${why}.`);
    else if (f.size < orig.size) notes.push(`"${orig.name}" wurde von ${fmtSize(orig.size)} auf ${fmtSize(f.size)} verkleinert.`);
  }
  docNotes = notes;
  return done;
}
const tooBig = (files) => { const f = files.find((x) => x.size > DOC_MAX); if (f) toast(`"${f.name}" ist größer als 20 MB.`); return !!f; };
async function viewDokumente() {
  chrome('Dokumente', true);
  const docs = await q(sb.from('documents').select('*').order('uploaded_at', { ascending: false }));
  const title = h('input', { type: 'text', maxlength: 80, required: true, placeholder: 'z. B. E-Card Paul' });
  const cat = h('select', {}, DOC_CATS.map((c) => h('option', { value: c, text: c })));
  const until = h('input', { type: 'date' });
  const file = h('input', { type: 'file', multiple: true, accept: DOC_TYPES });
  const btn = h('button', { class: 'btn', type: 'submit' }, icon('upload'), 'Hochladen');
  // Auswahl sammeln: am Handy kommt pro Aufnahme nur ein Foto, die Rückseite wird danach dazugewählt.
  let picked = [];
  const pickList = h('ul', { class: 'list full', hidden: true });
  const showPicked = () => {
    pickList.hidden = !picked.length;
    pickList.replaceChildren(...picked.map((f, i) => h('li', {}, icon('doc'),
      h('div', { class: 'grow-txt' }, h('strong', { text: `Seite ${i + 1}` }), h('span', { class: 'meta', text: `${f.name} · ${fmtSize(f.size)}` })),
      h('button', { class: 'iconbtn del', type: 'button', 'aria-label': `Seite ${i + 1} entfernen`, onclick: () => { picked.splice(i, 1); showPicked(); } }, icon('x')))));
  };
  file.addEventListener('change', () => { const add = [...file.files]; file.value = ''; if (!tooBig(add)) { picked.push(...add); showPicked(); } });
  const form = h('form', { class: 'row' }, lab('Titel', title, 'grow'), lab('Bereich', cat, 'grow'), lab('Gültig bis', until, 'w-date'), lab('Fotos oder PDF (je max. 20 MB)', file, 'grow'), btn,
    h('p', { class: 'note full', text: 'Ausweis? Wähle Vorder- und Rückseite gemeinsam oder nacheinander aus, beide landen im selben Dokument. Große Fotos und gescannte PDFs werden automatisch verkleinert.' }), pickList);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!picked.length) { toast('Bitte zuerst eine Datei auswählen.'); return; }
    btn.disabled = true;
    const up = await uploadDocFiles(cat.value, picked);
    if (!up) { btn.disabled = false; return; }
    const [first, ...more] = up;
    const ok = await act(sb.from('documents').insert({ title: title.value.trim() || picked[0].name.slice(0, 80), category: cat.value, ...first, ...(more.length ? { more } : {}), valid_until: until.value || null }), 'Dokument gespeichert.');
    if (!ok) { await sb.storage.from('dokumente').remove(up.map((x) => x.path)); btn.disabled = false; }
  });
  const open = async (d) => {
    const w = window.open('', '_blank');
    const { data, error } = await sb.storage.from('dokumente').createSignedUrl(d.path, 300);
    if (error) { w?.close(); toast('Öffnen fehlgeschlagen: ' + error.message); return; }
    if (w) w.location = data.signedUrl; else location.href = data.signedUrl;
  };
  // Mehrere Seiten: direkt unter dem Eintrag auf- und zuklappen
  const toggle = async (d, li) => {
    const old = li.querySelector('.docpages'); if (old) { old.remove(); return; }
    const box = h('div', { class: 'docpages' }, h('p', { class: 'empty', text: 'Lädt ...' })); li.append(box);
    const pages = docPages(d);
    const { data, error } = await sb.storage.from('dokumente').createSignedUrls(pages.map((x) => x.path), 300);
    if (error) { box.remove(); toast('Öffnen fehlgeschlagen: ' + error.message); return; }
    box.replaceChildren(...pages.map((x, i) => {
      const url = data[i]?.signedUrl, name = `Seite ${i + 1}`;
      if (!url) return h('p', { class: 'empty', text: name + ' fehlt.' });
      const link = () => h('a', { class: 'btn quiet small', href: url, target: '_blank', rel: 'noopener' }, icon('link'), name + ' öffnen');
      if (!x.mime.startsWith('image/')) return link();
      const a = h('a', { href: url, target: '_blank', rel: 'noopener' });
      // Manche Browser zeigen HEIC nicht an, dann bleibt der Link
      a.append(h('img', { src: url, alt: `${d.title}, ${name}`, onerror: () => a.replaceWith(link()) }));
      return a;
    }));
  };
  const addPages = (d) => {
    const inp = h('input', { type: 'file', multiple: true, accept: DOC_TYPES });
    inp.addEventListener('change', async () => {
      const files = [...inp.files]; if (!files.length || tooBig(files)) return;
      toast('Wird hochgeladen ...');
      const up = await uploadDocFiles(d.category, files); if (!up) return;
      const ok = await act(sb.from('documents').update({ more: [...(d.more || []), ...up] }).eq('id', d.id), 'Seite hinzugefügt.');
      if (!ok) await sb.storage.from('dokumente').remove(up.map((x) => x.path));
    });
    inp.click();
  };
  const del = async (d) => {
    if (!confirm(`"${d.title}" wirklich löschen?`)) return;
    await sb.storage.from('dokumente').remove(docPages(d).map((x) => x.path));
    act(sb.from('documents').delete().eq('id', d.id), 'Gelöscht.');
  };
  const search = h('input', { type: 'search', value: docSearch, placeholder: 'Dokumente durchsuchen', 'aria-label': 'Dokumente durchsuchen' });
  let sort = 'bereich';
  try { const v = localStorage.getItem('fp-dok-sort'); if (Object.hasOwn(DOC_SORTS, v)) sort = v; } catch {}
  const order = h('select', { 'aria-label': 'Sortieren' }, Object.entries(DOC_SORTS).map(([k, [text]]) => h('option', { value: k, text, selected: k === sort })));
  order.addEventListener('change', () => { sort = order.value; try { localStorage.setItem('fp-dok-sort', sort); } catch {} fill(); });
  const body = h('div', { class: 'stack' });
  const t0 = ymd(new Date()), soon = ymd(addDays(new Date(), 60));
  function fill() {
    docSearch = search.value; const s = docSearch.trim().toLowerCase();
    const vis = docs.filter((d) => !s || d.title.toLowerCase().includes(s) || d.category.toLowerCase().includes(s));
    body.replaceChildren();
    if (!vis.length) { body.append(h('p', { class: 'empty', text: docs.length ? 'Nichts gefunden.' : 'Noch keine Dokumente. Lade oben das erste hoch.' })); return; }
    // Nach Namen sortiert ist es eine durchgehende Liste, der Bereich steht dann beim Dokument
    const cmp = DOC_SORTS[sort][1];
    const groups = cmp ? [[null, [...vis].sort(cmp)]] : DOC_CATS.map((c) => [c, vis.filter((d) => d.category === c)]);
    for (const [c, list] of groups) {
      if (!list.length) continue;
      body.append(h('div', {}, c && h('p', { class: 'grp', text: c }), h('ul', { class: 'list' }, list.map((d) => {
        let chip = null;
        if (d.valid_until) { const late = d.valid_until < t0; chip = h('span', { class: 'chip' + (late || d.valid_until <= soon ? ' warn' : ''), text: (late ? 'abgelaufen ' : 'bis ') + new Date(d.valid_until + 'T00:00').toLocaleDateString('de-AT') }); }
        const pages = docPages(d), many = pages.length > 1;
        const kind = many ? pages.length + ' Seiten' : d.mime === 'application/pdf' ? 'PDF' : 'Bild';
        const li = h('li', { class: 'docrow' }, icon('doc'),
          h('div', { class: 'grow-txt' }, h('strong', {}, h('a', { href: '#dokumente', text: d.title, onclick: (e) => { e.preventDefault(); many ? toggle(d, li) : open(d); } })),
            h('span', { class: 'meta', text: `${c ? '' : d.category + ' · '}${kind} · ${fmtSize(pages.reduce((n, x) => n + x.size, 0))} · ${new Date(d.uploaded_at).toLocaleDateString('de-AT')}` })),
          h('div', { class: 'docact' }, chip, h('button', { class: 'iconbtn', type: 'button', title: 'Seite hinzufügen', 'aria-label': 'Seite zu ' + d.title + ' hinzufügen', onclick: () => addPages(d) }, icon('plus')),
          h('button', { class: 'iconbtn del', type: 'button', 'aria-label': d.title + ' löschen', onclick: () => del(d) }, icon('x'))));
        return li;
      }))));
    }
  }
  search.addEventListener('input', fill); fill();
  const notes = docNotes; docNotes = [];
  main.replaceChildren(h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Dokumente' }), h('p', { class: 'sub', text: 'Privat, nur für Eltern sichtbar' })),
    form, notes.length ? h('div', { class: 'docnotes', role: 'status' }, notes.map((text) => h('p', { text }))) : null, h('div', { class: 'docfind' }, search, order), body));
}

/* ---------- Home Assistant ---------- */
async function haFn(action, extra) {
  const { data, error } = await sb.functions.invoke('ha', { method: 'POST', body: { action, ...extra } });
  if (error) {
    const st = error.context?.status, why = await error.context?.json?.().then((j) => j.error).catch(() => null);
    const e = new Error(why === 'not_configured' ? 'Home Assistant ist noch nicht eingerichtet.' : st === 401 ? 'Deine Anmeldung ist abgelaufen. Bitte ab- und wieder anmelden.'
      : /ha_401|ha_403/.test(why || '') ? 'Home Assistant lehnt den Token ab.' : 'Home Assistant ist nicht erreichbar' + (why ? ' (' + why + ')' : '') + '.');
    e.code = why; throw e;
  }
  return data;
}
const HA_TOGGLE = ['light', 'switch', 'fan', 'input_boolean'], HA_RUN = ['scene', 'script', 'button', 'input_button'];
const HA_GROUP = { light: 'Licht', switch: 'Schalter', fan: 'Schalter', input_boolean: 'Schalter', scene: 'Szenen', script: 'Szenen', button: 'Szenen', input_button: 'Szenen', climate: 'Heizung und Klima', sensor: 'Werte', binary_sensor: 'Werte', lock: 'Schlösser', cover: 'Rollos', media_player: 'Medien' };
const HA_STATE = { on: 'an', off: 'aus', locked: 'versperrt', unlocked: 'aufgesperrt', open: 'offen', closed: 'zu', unavailable: 'nicht erreichbar', unknown: '–', heat: 'heizt', cool: 'kühlt', auto: 'Automatik', dry: 'entfeuchtet', fan_only: 'lüftet', heat_cool: 'Automatik', idle: 'bereit', playing: 'spielt', paused: 'Pause', home: 'zu Hause', not_home: 'weg' };
function haVal(s) {
  const n = Number(s.state);
  if (s.state !== '' && !Number.isNaN(n)) return (Math.round(n * 10) / 10).toLocaleString('de-AT') + (s.unit ? ' ' + s.unit : '');
  return HA_STATE[s.state] || s.state;
}
let haCache = null, haAt = 0;
async function haStates(force) {
  if (!force && haCache && Date.now() - haAt < 60e3) return haCache;
  haCache = await haFn('states'); haAt = Date.now(); return haCache;
}
const haLabels = () => { try { return JSON.parse(settings.ha_labels || '{}'); } catch { return {}; } };
const haName = (s) => haLabels()[s.id] || s.name;
const isBattery = (s) => (s.id.startsWith('sensor.') || s.id.startsWith('binary_sensor.')) && (s.cls === 'battery' || /batterie/.test(s.id)) && !/speicher|ladezustand|pv_anlage/.test(s.id);
const isLowBat = (s) => isBattery(s) && (s.id.startsWith('binary_sensor.') ? s.state === 'on' : s.state !== '' && Number.isFinite(+s.state) && +s.state < 20);
const isOpening = (s) => s.id.startsWith('binary_sensor.') && !isBattery(s) && (/window|door|opening|garage/.test(s.cls) || /fenster|tur|tuer|door|window/.test(s.id));
function haPower(s) {
  const n = Number(s.state); if (Number.isNaN(n)) return haVal(s);
  if (s.unit === 'W' && Math.abs(n) >= 1000) return (Math.round(n / 100) / 10).toLocaleString('de-AT') + ' kW';
  if (s.unit === 'W') return Math.round(n).toLocaleString('de-AT') + ' W';
  if (s.unit === '°C') return (Math.round(n * 10) / 10).toLocaleString('de-AT') + '°';
  return haVal(s);
}
function haSummary(states) {
  const rooms = states.filter((s) => s.id.startsWith('climate.') && s.cur != null);
  const inside = rooms.length ? rooms.reduce((n, s) => n + Number(s.cur), 0) / rooms.length : null;
  const open = states.filter((s) => isOpening(s) && s.state === 'on');
  const lights = states.filter((s) => s.state === 'on' && (s.id.startsWith('light.') || (s.id.startsWith('switch.') && /licht|leucht|christbaum/i.test(haName(s)))));
  return { inside, open, lights };
}
function haTile() {
  const t = h('li', { class: 'tile wx t-haus', 'data-key': 'haus' });
  const fill = (big, sub) => t.replaceChildren(h('a', { href: '#haus' }, h('span', { class: 'wx-top' }, icon('home'), h('strong', { class: 'wx-now', text: big })), h('span', { class: 'wx-sub', text: sub })));
  fill('…', 'Zuhause');
  haStates().then((d) => {
    const { inside, open, lights } = haSummary(d.states);
    fill(inside != null ? (Math.round(inside * 10) / 10).toLocaleString('de-AT') + '°' : 'Zuhause',
      [inside != null ? 'innen' : null, open.length ? `${open.length} offen` : 'alles zu', lights.length ? `${lights.length} Licht an` : null].filter(Boolean).join(' · '));
  }).catch(() => fill('Zuhause', 'nicht erreichbar'));
  return t;
}
async function viewHaus() {
  chrome('Zuhause', true);
  const wrap = h('div', { class: 'stack' });
  main.replaceChildren(wrap);
  let data;
  // Einstellungen frisch holen, damit Änderungen ohne Neuladen der App greifen
  const fresh = sb.from('settings').select('k,v').like('k', 'ha_%').then(({ data: r }) => { for (const x of r || []) settings[x.k] = x.v; }, () => {});
  try { [data] = await Promise.all([haStates(true), fresh]); } catch (err) {
    wrap.append(h('section', { class: 'card' }, h('p', { class: 'empty', text: err.message }), admin() ? h('p', { class: 'note' }, 'Einrichten in der ', h('a', { href: '#verwaltung', text: 'Familienverwaltung' }), '.') : null)); return;
  }
  const S = data.states;
  if (!S.length) { wrap.append(h('section', { class: 'card' }, h('p', { class: 'empty', text: 'Noch keine Geräte freigegeben.' }))); return; }
  // Schalten ohne Neuladen: Knopf sofort umstellen, danach mit dem echten Zustand abgleichen
  const setChip = (b, on, label) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', label + (on ? ' ausschalten' : ' einschalten')); };
  const toggleChip = (s, label) => {
    const b = h('button', { class: 'chip', type: 'button' }, icon(/heiz/i.test(label) ? 'flame' : /licht|leucht|lampe|christbaum|ambilight|beleucht/i.test(label + ' ' + s.id) ? 'bulb' : 'power'), label);
    setChip(b, s.state === 'on', label);
    b.onclick = async () => {
      if (b.dataset.busy) return; b.dataset.busy = '1';
      const was = b.classList.contains('on'); setChip(b, !was, label);
      try {
        const d = await haFn('toggle', { entity_id: s.id });
        haCache = d; haAt = Date.now();
        const now = d.states.find((x) => x.id === s.id); if (now) now.state = !was ? 'on' : 'off'; s.state = !was ? 'on' : 'off';
      } catch (err) { setChip(b, was, label); toast(err.message); }
      delete b.dataset.busy;
    };
    return b;
  };
  const doAct = (action, id) => async (e) => {
    e.currentTarget.disabled = true;
    try { await haFn(action, { entity_id: id }); } catch (err) { toast(err.message); }
    haCache = null; render();
  };
  const dom = (s) => s.id.split('.')[0];
  const { inside, open } = haSummary(S);
  // Überblick in fester Anordnung, zwei Kästchen pro Reihe; null = leerer Platzhalter
  const roomSensors = (() => { try { return JSON.parse(settings.ha_room_sensors || '[]'); } catch { return []; } })();
  const lockBtn = (s) => {
    if (!data.canRun || !['locked', 'unlocked'].includes(s.state)) return null;
    const unlock = s.state === 'locked';
    return h('button', { class: 'btn quiet small', type: 'button', text: unlock ? 'Aufsperren' : 'Zusperren', onclick: async (e) => {
      if (!confirm(`${haName(s)} wirklich ${unlock ? 'aufsperren' : 'zusperren'}?`)) return;
      e.currentTarget.disabled = true;
      try { await haFn('lock', { entity_id: s.id, mode: unlock ? 'unlock' : 'lock' }); toast(unlock ? 'Wird aufgesperrt.' : 'Wird zugesperrt.'); } catch (err) { toast(err.message); }
      haCache = null; setTimeout(render, 2500);
    } });
  };
  const box = ([l, v, sub, warn, extra]) => h('div', { class: 'scorebox stat' + (warn ? ' warn' : '') }, h('span', { class: 'meta', text: l }), h('span', { class: 'big', text: v }), sub ? h('span', { class: 'meta', text: sub }) : null, extra || null);
  const used = new Set();
  const sens = (id) => { const s = S.find((x) => x.id === id); if (!s) return null; used.add(id); return [haName(s), haPower(s), '']; };
  const lock = S.find((x) => dom(x) === 'lock' && x.id.startsWith('lock.eingang')) || S.find((x) => dom(x) === 'lock');
  if (lock) used.add(lock.id);
  const lowBat = S.filter(isLowBat);
  const openings = S.filter(isOpening);
  const grid = [
    [sens('sensor.castelletto_de_hipf_aussentemperatur'), inside != null ? ['Innen', (Math.round(inside * 10) / 10).toLocaleString('de-AT') + '°', 'Durchschnitt der Räume'] : null],
    [sens('sensor.solarnet_leistung_verbrauch'), sens('sensor.solarnet_leistung_netzbezug')],
    [sens('sensor.carport_zapfsaule_leistung'), null],
    [sens('sensor.solarnet_pv_leistung'), sens('sensor.technik_stromspeicher_pv_anlage_relative_charged_capacity')],
    [sens('sensor.technik_stromspeicher_hibattery_akkuleistung'), sens('sensor.technik_stromspeicher_hibattery_batterie')],
    [lock ? [haName(lock), HA_STATE[lock.state] || lock.state, '', lock.state === 'unlocked', lockBtn(lock)] : null,
      openings.length ? ['Fenster und Türen', open.length ? `${open.length} offen` : 'alles zu', open.map(haName).join(', '), open.length > 0] : null],
    [lowBat.length ? ['Alarme', `${lowBat.length} Batterie${lowBat.length > 1 ? 'n' : ''} schwach`, lowBat.map((s) => (data.areas?.[s.id]?.[0] || '') + ' ' + haName(s).replace(/\s*batterie(alarm)?/i, '')).join(', '), true] : ['Alarme', 'keine', ''], null],
  ];
  // Weitere freigegebene Werte, die in keinem Raum stehen, kommen unten dazu
  const rest = S.filter((x) => dom(x) === 'sensor' && !roomSensors.includes(x.id) && !isBattery(x) && !used.has(x.id)).map((s) => [haName(s), haPower(s), '']);
  for (let i = 0; i < rest.length; i += 2) grid.push([rest[i], rest[i + 1] || null]);
  wrap.append(h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Überblick' }), h('button', { class: 'btn quiet small', type: 'button', text: 'Aktualisieren', onclick: () => { haCache = null; render(); } })),
    h('div', { class: 'score fixed' }, grid.filter((r) => r[0] || r[1]).flat().map((c) => c ? box(c) : h('div', { class: 'scorebox stat empty' })))));
  const A = { ...(data.areas || {}) };
  // Gleich benannte Räume zusammenführen (z. B. "Home Theater" ohne Stockwerk und "Home Theatre" im Keller)
  const norm = (n) => n.toLowerCase().replace(/theatre/g, 'theater').replace(/[^a-z0-9äöüß]/g, '');
  const floored = {}; for (const v of Object.values(A)) if (v[1]) floored[norm(v[0])] = v;
  for (const [k, v] of Object.entries(A)) if (!v[1] && v[0] && floored[norm(v[0])]) A[k] = floored[norm(v[0])];
  const roomItems = S.filter((s) => isBattery(s) || ((['climate', ...HA_TOGGLE, 'binary_sensor', 'cover', 'media_player'].includes(dom(s)) || roomSensors.includes(s.id)) && (dom(s) !== 'binary_sensor' || isOpening(s))));
  const floors = {};
  for (const s of roomItems) {
    const [room, floor, fi, ri] = A[s.id] || ['', '', 99, 99];
    const fk = floor || 'Weitere';
    const F = floors[fk] ||= { name: fk, order: fi ?? 99, rooms: {} };
    const rk = room || haName(s);
    (F.rooms[rk] ||= { name: rk, order: ri ?? 99, items: [] }).items.push(s);
  }
  const short = (s, room) => { const n = haName(s); return n.toLowerCase().startsWith(room.toLowerCase() + ' ') ? n.slice(room.length + 1) : n; };
  for (const F of Object.values(floors).sort((x, y) => x.order - y.order)) {
    const rooms = Object.values(F.rooms).sort((x, y) => x.order - y.order || x.name.localeCompare(y.name));
    wrap.append(h('section', { class: 'card' }, h('header', {}, h('h2', { text: F.name })),
      h('ul', { class: 'list rooms' }, rooms.map((R) => {
        const clim = R.items.find((s) => dom(s) === 'climate' && !/klima/.test(s.id)) || R.items.find((s) => dom(s) === 'climate') || R.items.filter((s) => roomSensors.includes(s.id) && (s.cls === 'temperature' || s.unit === '°C')).map((s) => ({ ...s, cur: Number.isFinite(+s.state) ? +s.state : null, target: null, isSensor: true, orig: s }))[0];
        const chips = R.items.filter((s) => s !== clim && s !== clim?.orig).map((s) => {
          const label = short(s, R.name);
          if (isBattery(s)) return isLowBat(s) ? h('span', { class: 'chip warn', title: 'Batterie bald tauschen', text: `🔋 ${label.replace(/\s*batterie(alarm)?/i, '') || 'Batterie'} ${dom(s) === 'sensor' ? Math.round(+s.state) + ' %' : 'schwach'}` }) : null;
          if (dom(s) === 'climate') return h('span', { class: 'chip' + (['cool', 'heat', 'heat_cool', 'auto', 'dry', 'fan_only'].includes(s.state) ? ' on' : ''), text: `${label} ${HA_STATE[s.state] || s.state}${s.cur != null ? ' · ' + (Math.round(s.cur * 10) / 10).toLocaleString('de-AT') + '°' : ''}` });
          if (dom(s) === 'sensor') { const n = Number(s.state); const warn = (s.cls === 'radon' || /radon/i.test(s.id)) && n > 300 || (/schimmel|mold/i.test(s.id) && n >= 5); return h('span', { class: 'chip' + (warn ? ' warn' : ''), text: `${label} ${haVal(s)}` }); }
          if (HA_TOGGLE.includes(dom(s)) && s.state !== 'unavailable' && !(data.locked || []).includes(s.id)) return toggleChip(s, label);
          if (HA_TOGGLE.includes(dom(s))) return h('span', { class: 'chip' + (s.state === 'on' ? ' on' : ''), title: 'Nur für Eltern', text: `${label} ${s.state === 'on' ? 'an' : s.state === 'off' ? 'aus' : HA_STATE[s.state] || s.state}` });
          if (dom(s) === 'media_player') {
            const txt = () => `${label} ${s.state === 'off' || s.state === 'standby' ? 'aus' : HA_STATE[s.state] || s.state}${s.title && ['playing', 'paused'].includes(s.state) ? ': ' + s.title : ''}`;
            const cls = () => 'chip' + (['playing', 'paused'].includes(s.state) ? ' on' : '');
            if (!data.canRun || !['playing', 'paused'].includes(s.state)) return h('span', { class: cls(), text: txt() });
            const b = h('button', { class: cls(), type: 'button', title: 'Pause / weiter', text: txt(), onclick: async () => {
              b.disabled = true;
              try { await haFn('media', { entity_id: s.id }); s.state = s.state === 'playing' ? 'paused' : 'playing'; b.className = cls(); b.textContent = txt(); haCache = null; } catch (err) { toast(err.message); }
              b.disabled = false;
            } });
            return b;
          }
          const openNow = s.state === 'on' || s.state === 'open';
          return h('span', { class: 'chip' + (openNow ? ' warn' : '') , text: `${label} ${openNow ? 'offen' : s.state === 'off' || s.state === 'closed' ? 'zu' : HA_STATE[s.state] || s.state}` });
        });
        return h('li', { class: 'room' },
          h('div', { class: 'room-head' }, h('strong', { text: R.name }),
            clim ? h('span', { class: 'num', text: clim.cur != null ? (Math.round(clim.cur * 10) / 10).toLocaleString('de-AT') + '°' : HA_STATE[clim.state] || clim.state }) : null,
            clim?.target != null ? h('span', { class: 'chip', text: 'Ziel ' + Number(clim.target).toLocaleString('de-AT') + '°' }) : null),
          chips.filter(Boolean).length ? h('div', { class: 'chips' }, chips.filter(Boolean)) : null);
      }))));
  }
  // Szenen
  const run = S.filter((s) => HA_RUN.includes(dom(s)));
  if (run.length && data.canRun) wrap.append(h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Szenen' })),
    h('div', { class: 'btns' }, run.map((s) => h('button', { class: 'btn quiet small', type: 'button', text: haName(s), onclick: doAct('run', s.id) })))));
}
async function haCard() {
  const hasTok = (await sb.rpc('has_server_secret', { k: 'ha_token' })).data;
  const url = h('input', { type: 'url', maxlength: 200, value: settings.ha_url || '', placeholder: 'https://….ui.nabu.casa', inputmode: 'url' });
  const tok = h('input', { type: 'password', autocomplete: 'off', placeholder: hasTok ? 'gespeichert, zum Ändern neu eingeben' : 'Langlebiges Zugriffstoken' });
  const form = h('form', { class: 'row' }, lab('Adresse von außen', url, 'grow'), lab('Token', tok, 'grow'), h('button', { class: 'btn', type: 'submit', text: 'Speichern' }));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const u = url.value.trim().replace(/\/+$/, '');
    if (u && !/^https:\/\//.test(u)) { toast('Die Adresse muss mit https:// beginnen.'); return; }
    if (tok.value.trim()) { const { error } = await sb.rpc('set_server_secret', { k: 'ha_token', v: tok.value.trim() }); if (error) { toast('Token nicht gespeichert: ' + error.message); return; } }
    if (await act(u ? sb.from('settings').upsert({ k: 'ha_url', v: u }) : sb.from('settings').delete().eq('k', 'ha_url'), 'Home Assistant gespeichert.')) await loadBase(true);
  });
  let chosen = []; try { chosen = JSON.parse(settings.ha_entities || '[]'); } catch { chosen = []; }
  const pick = h('div', { class: 'stack' });
  const openPicker = async (ev) => {
    ev.currentTarget.disabled = true;
    let all; try { all = (await haFn('all')).entities; } catch (err) { toast(err.message); ev.currentTarget.disabled = false; return; }
    const sel = new Set(chosen);
    const search = h('input', { type: 'search', placeholder: 'Geräte suchen, z. B. Licht oder Wohnzimmer', 'aria-label': 'Geräte suchen' });
    const ul = h('ul', { class: 'list pick' });
    const fill = () => {
      const s = search.value.trim().toLowerCase();
      const vis = all.filter((x) => sel.has(x.id) || (s && (x.name.toLowerCase().includes(s) || x.id.includes(s)))).slice(0, 80);
      ul.replaceChildren(...vis.map((x) => {
        const cb = h('input', { type: 'checkbox', 'aria-label': x.name }); cb.checked = sel.has(x.id);
        cb.onchange = () => { cb.checked ? sel.add(x.id) : sel.delete(x.id); };
        return h('li', {}, cb, h('div', { class: 'grow-txt' }, h('strong', { text: x.name }), h('span', { class: 'meta', text: x.id + ' · ' + haVal(x) })));
      }));
      if (!vis.length) ul.append(h('li', {}, h('p', { class: 'empty', text: s ? 'Nichts gefunden.' : 'Tippe oben einen Suchbegriff ein.' })));
    };
    search.addEventListener('input', fill); fill();
    pick.replaceChildren(search, ul, h('div', { class: 'btns' }, h('button', { class: 'btn small', type: 'button', text: 'Auswahl speichern', onclick: async () => {
      if (await act(sb.from('settings').upsert({ k: 'ha_entities', v: JSON.stringify([...sel]) }), `${sel.size} Geräte freigegeben.`)) await loadBase(true);
    } })));
  };
  const ready = settings.ha_url && hasTok;
  return h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Home Assistant' }), h('p', { class: 'sub', text: ready ? `${chosen.length} Geräte freigegeben` : 'Noch nicht verbunden' })), form,
    h('p', { class: 'note', text: 'Den Token erstellst du in Home Assistant unter Profil → Sicherheit → Langlebige Zugriffstoken. Er wird nur auf dem Server gespeichert und ist in der App nicht lesbar.' }),
    ready ? h('div', { class: 'btns' }, h('button', { class: 'btn quiet small', type: 'button', text: 'Geräte auswählen', onclick: openPicker })) : null, pick,
    h('p', { class: 'note', text: 'Lichter und Schalter kann die ganze Familie schalten, Szenen nur ihr Eltern. Schlösser und Heizung werden nur angezeigt.' }));
}

/* Schreiben: speichern, Fehler zeigen, neu zeichnen */
async function act(promise, okMsg) {
  const { error } = await promise;
  if (error) { toast('Das hat nicht geklappt: ' + error.message); return false; }
  if (okMsg) toast(okMsg);
  render(); return true;
}
async function save(promise) { const { error } = await promise; if (error) toast('Speichern fehlgeschlagen: ' + error.message); }

/* ---------- Hakentabelle der Eltern ---------- */
const MONTHS = ['Jän', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
const TO_KALENDER = ['kalender', 'Kalender'];
let markWho = null, markYear = new Date().getFullYear();
const loadItems = () => q(sb.from('day_items').select('id,title,active').order('id'));
// Supabase liefert höchstens 1000 Zeilen auf einmal, ein Jahr kann mehr haben
async function loadMarks(who, from, to) {
  const all = [];
  for (;;) {
    const part = await q(sb.from('day_marks').select('item_id,day').eq('member_id', who).gte('day', from).lte('day', to).order('day').order('item_id').range(all.length, all.length + 999));
    all.push(...part);
    if (part.length < 1000) return all;
  }
}
// Für wen die Haken gelten: zuerst man selbst, umschaltbar auf den anderen Elternteil
function markPeople() {
  const people = members.filter((m) => !m.is_kid);
  if (!people.some((p) => p.id === markWho)) markWho = (people.find((p) => p.id === me.member_id) || people[0])?.id ?? null;
  return people.length < 2 ? null : h('div', { class: 'chips' }, people.map((p) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(p.id === markWho), text: p.name, onclick: () => { markWho = p.id; render(); } })));
}
// Karte im Kalender: Punkte mal Wochentage, für die oben gewählte Woche
async function marksCard(days) {
  const card = h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Hakentabelle' }), h('a', { class: 'sub', href: '#haken', text: 'Jahresauswertung und Punkte' })));
  const pick = markPeople(), who = markWho;
  if (who == null) { card.append(h('p', { class: 'empty', text: 'Noch kein Elternteil angelegt.' })); return card; }
  let items, marks;
  try { [items, marks] = await Promise.all([loadItems(), loadMarks(who, ymd(days[0]), ymd(days[6]))]); }
  catch (err) { card.append(h('p', { class: 'empty', text: 'Die Hakentabelle lässt sich gerade nicht laden: ' + err.message })); return card; }
  if (pick) card.append(pick);
  const set = new Set(marks.map((m) => m.item_id + ' ' + m.day)), today = ymd(new Date());
  const rows = items.filter((it) => it.active || marks.some((m) => m.item_id === it.id));
  if (!rows.length) { card.append(h('div', { class: 'btns' }, h('a', { class: 'btn small', href: '#haken' }, icon('plus'), 'Ersten Punkt anlegen'))); return card; }
  const box = (it, d) => {
    const day = ymd(d), cb = h('input', { type: 'checkbox', disabled: day > today, 'aria-label': `${it.title} am ${fmtLong.format(d)}` });
    cb.checked = set.has(it.id + ' ' + day);
    cb.onchange = async () => {
      const on = cb.checked; cb.disabled = true;
      const t = sb.from('day_marks');
      const { error } = await (on ? t.upsert({ item_id: it.id, member_id: who, day }) : t.delete().eq('item_id', it.id).eq('member_id', who).eq('day', day));
      cb.disabled = false;
      if (error) { cb.checked = !on; toast('Nicht gespeichert: ' + error.message); }
    };
    return h('td', { class: day === today ? 'tod' : null }, h('label', {}, cb));
  };
  card.append(h('div', { class: 'tt marks' }, h('table', {},
    h('thead', {}, h('tr', {}, h('th', { scope: 'col', text: 'Punkt' }), days.map((d) => h('th', { scope: 'col', class: ymd(d) === today ? 'tod' : null }, WD[d.getDay()], h('small', { text: d.getDate() + '.' }))))),
    h('tbody', {}, rows.map((it) => h('tr', {}, h('th', { scope: 'row', text: it.title }), days.map((d) => box(it, d))))))));
  return card;
}
function marksCsv(items, marks, year) {
  const cell = (s) => '"' + String(s).replace(/"/g, '""') + '"';
  const byDay = new Map();
  for (const m of marks) byDay.set(m.day, (byDay.get(m.day) || new Set()).add(m.item_id));
  const lines = [['Datum', 'Wochentag', ...items.map((it) => it.title)],
    ...[...byDay].map(([day, ids]) => [day.split('-').reverse().join('.'), WD[new Date(day + 'T00:00').getDay()], ...items.map((it) => (ids.has(it.id) ? 'x' : ''))]),
    ['Gesamt', '', ...items.map((it) => marks.filter((m) => m.item_id === it.id).length)]];
  const a = h('a', { href: URL.createObjectURL(new Blob(['\ufeff' + lines.map((l) => l.map(cell).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' })), download: `Hakentabelle ${memberName(markWho)} ${year}.csv` });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60e3);
}
function renameItem(it, li) {
  const name = h('input', { type: 'text', maxlength: 40, required: true, value: it.title, 'aria-label': 'Punkt' });
  const form = h('form', { class: 'row grow-txt' }, h('div', { class: 'grow' }, name), h('button', { class: 'btn small', type: 'submit', text: 'Speichern' }), h('button', { class: 'btn quiet small', type: 'button', text: 'Abbrechen', onclick: () => render() }));
  form.addEventListener('submit', (e) => { e.preventDefault(); if (name.value.trim()) act(sb.from('day_items').update({ title: name.value.trim() }).eq('id', it.id)); });
  li.replaceChildren(form); name.focus();
}
async function viewHaken() {
  chrome('Hakentabelle', TO_KALENDER);
  const pick = markPeople(), year = markYear;
  const [items, marks] = await Promise.all([loadItems(), markWho == null ? [] : loadMarks(markWho, `${year}-01-01`, `${year}-12-31`)]);
  const used = items.filter((it) => it.active || marks.some((m) => m.item_id === it.id)), active = items.filter((it) => it.active);
  const count = (it, mon) => marks.filter((m) => m.item_id === it.id && (mon == null || +m.day.slice(5, 7) === mon + 1)).length;
  const nav = (n) => () => { markYear += n; render(); };
  const title = h('input', { type: 'text', maxlength: 40, required: true, placeholder: 'z. B. Homeoffice' });
  const form = h('form', { class: 'row' }, lab('Neuer Punkt', title, 'grow'), h('button', { class: 'btn', type: 'submit', text: 'Hinzufügen' }));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const t = title.value.trim(); if (!t) return;
    const old = items.find((it) => it.title.toLowerCase() === t.toLowerCase());
    if (old?.active) { toast(`"${old.title}" gibt es schon.`); return; }
    act(old ? sb.from('day_items').update({ active: true, title: t }).eq('id', old.id) : sb.from('day_items').insert({ title: t }));
  });
  main.replaceChildren(h('div', { class: 'stack' },
    h('section', { class: 'card' },
      h('header', {}, h('h2', { text: 'Jahresauswertung' }), h('p', { class: 'sub', text: 'Tage mit Haken' })), pick,
      h('div', { class: 'weekbar' },
        h('button', { class: 'iconbtn', type: 'button', 'aria-label': 'Voriges Jahr', onclick: nav(-1) }, icon('back')), h('strong', { text: String(year) }),
        h('button', { class: 'iconbtn', type: 'button', 'aria-label': 'Nächstes Jahr', disabled: year >= new Date().getFullYear(), onclick: nav(1) }, icon('next'))),
      used.length ? h('div', { class: 'tt marks year' }, h('table', {},
        h('thead', {}, h('tr', {}, h('th', { scope: 'col', text: 'Punkt' }), h('th', { scope: 'col', text: 'Jahr' }), MONTHS.map((m) => h('th', { scope: 'col', text: m })))),
        h('tbody', {}, used.map((it) => h('tr', {}, h('th', { scope: 'row', text: it.title }), h('td', { class: 'tod' }, h('strong', { text: String(count(it)) })), MONTHS.map((_, i) => h('td', { text: String(count(it, i) || '–') }))))))) : h('p', { class: 'empty', text: 'Noch keine Punkte angelegt.' }),
      marks.length ? h('div', { class: 'btns' }, h('button', { class: 'btn quiet small', type: 'button', onclick: () => marksCsv(used, marks, year) }, icon('download'), 'Alle Tage für Excel')) : null),
    h('section', { class: 'card' },
      h('header', {}, h('h2', { text: 'Punkte zum Abhaken' }), h('p', { class: 'sub', text: 'Gelten für beide Eltern' })),
      active.length ? h('ul', { class: 'list' }, active.map((it) => {
        const li = h('li', {}, h('div', { class: 'grow-txt' }, h('strong', { text: it.title })),
          h('button', { class: 'iconbtn', type: 'button', 'aria-label': it.title + ' umbenennen', onclick: () => renameItem(it, li) }, icon('edit')),
          h('button', { class: 'iconbtn del', type: 'button', 'aria-label': it.title + ' entfernen', onclick: () => { if (confirm(`"${it.title}" entfernen? Bereits gesetzte Haken bleiben in der Auswertung.`)) act(sb.from('day_items').update({ active: false }).eq('id', it.id)); } }, icon('x')));
        return li;
      })) : null, form,
      h('p', { class: 'note', text: 'Die Haken setzt du im Kalender unter der Woche. Trägst du einen entfernten Punkt mit demselben Namen wieder ein, sind seine alten Haken wieder dabei.' }))));
}

async function viewCalendar() {
  chrome('Kalender', true);
  const todayKey = ymd(new Date());
  const days = [...Array(7)].map((_, i) => addDays(week, i));
  const [, marks] = await Promise.all([loadEvents(), adult() ? marksCard(days) : null]);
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
    marks,
    h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Neuer Termin' })), form)));
}

async function connectGoogle({ scopes = GSCOPE, login_hint } = {}) {
  const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname, scopes, queryParams: { access_type: 'offline', prompt: 'consent', ...(login_hint ? { login_hint } : {}) } } });
  if (error) setStatus('Login-Fehler: ' + error.message);
}
function viewLogin(msg, reconnect) {
  $('#top').hidden = !reconnect;
  const btn = h('button', { class: 'btn', type: 'button' }, reconnect ? 'Google Kalender verbinden' : 'Mit Google anmelden');
  btn.onclick = () => connectGoogle();
  main.replaceChildren(h('section', { class: 'card login' },
    h('h1', { text: reconnect ? 'Google Kalender' : 'Familienplaner' }),
    h('p', { class: 'lead', text: reconnect ? 'Einmal mit Google verbinden, danach bleibt die Verbindung bestehen.' : 'Nur für unsere Familie.' }),
    msg ? h('p', { class: 'status', text: msg }) : null, btn,
    h('p', { class: 'lead note' }, h('a', { href: 'ueber.html', text: 'Über den Familienplaner' }), ' · ', h('a', { href: 'datenschutz.html', text: 'Datenschutz' }))));
}

/* ---------- Ablauf ---------- */
const isOffline = (err) => !navigator.onLine || err?.name === 'AuthRetryableFetchError' || /failed to fetch|load failed|networkerror|aborted|timed out/i.test(err?.message || '');
// Ohne Empfang gehen nur Einkaufsliste und Kundenkarten, sie liegen am Gerät
const onDevice = () => !signedOut && !!(shop || cards?.length);
function viewOffline() {
  chrome('Familienplaner', false);
  const own = !!cards?.length;
  main.replaceChildren(h('div', { class: 'stack' }, h('p', { class: 'status', text: `Kein oder schlechter Empfang. ${[shop && 'Die Einkaufsliste', own && (shop ? 'die' : 'Die') + ' Kundenkarten'].filter(Boolean).join(' und ')} ${shop && !own ? 'funktioniert' : 'funktionieren'} trotzdem.` }),
    h('ul', { class: 'tiles' }, shop && tile(essenTiles().find((t) => t.key === 'einkauf')), own && tile(allTiles().find((t) => t.key === 'karten'))),
    h('div', { class: 'btns' }, h('button', { class: 'btn quiet small', type: 'button', text: 'Erneut versuchen', onclick: () => (session ? render() : location.reload()) }))));
}
let rendering = false, signedOut = false;
async function render() {
  const hash = location.hash;
  if (hash !== '#chat') chatLive(false);
  if (hash !== '#einkauf') shopLive(false);
  // Braucht kein Netz und wartet deshalb auf nichts
  else if (session || (shop && !signedOut)) { setStatus(''); viewEinkauf(); if (session && !me) loadBase().then(() => { if (location.hash === hash) { chrome('Einkaufsliste', TO_ESSEN); shopDraw(); } }, () => {}); return; }
  if (hash === '#karten' && (session || (cards && !signedOut))) { setStatus(''); viewKarten(); if (session && !me) loadBase().then(() => { if (location.hash === hash) { chrome('Kundenkarten', cardsBack); cardsDraw(); } }, () => {}); return; }
  if (onDevice() && !navigator.onLine) return viewOffline();
  if (rendering) return; rendering = true;
  // Dauert es zu lange, inzwischen den Weg zu Einkaufsliste und Kundenkarten zeigen; die Seite kommt nach, wenn sie fertig ist
  const wait = onDevice() && setTimeout(() => { if (location.hash === hash) viewOffline(); }, 6000);
  try {
    if (!session) return onDevice() ? viewOffline() : viewLogin(loginError);
    setStatus('');
    await loadBase();
    const V = { '#verwaltung': viewVerwaltung, '#kalender': viewCalendar, '#todo': viewTodo, '#chat': viewChat, '#essen': viewEssen, '#essensplan': viewEssensplan, '#rezepte': viewRezepte, '#truhe': adult() ? () => viewTruhe('truhe') : viewStart, '#vorrat': adult() ? () => viewTruhe('vorrat') : viewStart, '#nummern': viewNummern, '#stundenplan': viewStundenplan, '#aemtchen': viewAemtchen, '#haus': viewHaus, '#geburtstage': viewGeburtstage, '#dokumente': adult() ? viewDokumente : viewStart, '#haken': adult() ? viewHaken : viewStart };
    await (V[location.hash] || viewStart)();
  } catch (err) {
    if (err instanceof NeedGoogle) { chrome('Familienplaner', false); return viewLogin(null, true); }
    if (onDevice() && isOffline(err)) return viewOffline();
    setStatus(err.code === '42501' ? 'Kein Zugriff. Ist deine Adresse freigeschaltet?' : 'Fehler: ' + (err.message || err));
  } finally { clearTimeout(wait); rendering = false; if (location.hash !== hash) render(); }
}

const params = new URLSearchParams(location.search + '&' + location.hash.slice(1));
const loginError = params.get('error_description') ? 'Login abgelehnt: ' + params.get('error_description') : null;
if (params.get('error_description')) history.replaceState(null, '', location.pathname);

// Refresh-Token von Google auf dem Server ablegen, damit die Kalender-Verbindung nicht abläuft.
let savedRefresh = null;
async function saveRefresh(token) {
  if (!token || token === savedRefresh) return;
  const { error } = await sb.rpc('save_google_token', { token });
  if (error) { console.warn('Google-Token nicht gespeichert', error.message); toast('Dauerhafte Kalender-Verbindung nicht gespeichert: ' + error.message); return; }
  savedRefresh = token;
}
$('#logout').onclick = () => {
  if (shopPending() && !confirm('Die Einkaufsliste hat Änderungen, die noch nicht gesendet sind. Trotzdem abmelden?')) return;
  chatLive(false); chatForget(); shopLive(false); shopForget(); cardsForget(); signedOut = true; localStorage.removeItem(TOKEN_KEY); me = null; sb.auth.signOut({ scope: 'local' });
};
window.addEventListener('hashchange', (e) => { if (location.hash === '#karten') cardsBack = new URL(e.oldURL).hash === '#essen' ? TO_ESSEN : true; render(); window.scrollTo(0, 0); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && session) render(); });
window.addEventListener('online', () => { if (session) shopSync(); else sb.auth.getSession(); });
sb.auth.onAuthStateChange((_e, s) => {
  if (s?.provider_token) saveToken(s.provider_token);
  if (s?.provider_refresh_token) setTimeout(() => { saveRefresh(s.provider_refresh_token); finishDrive(s.provider_refresh_token); }, 0);
  const changed = (s?.user?.id) !== (session?.user?.id); session = s;
  if (s) signedOut = false;
  else if (_e === 'SIGNED_OUT') { signedOut = true; chatLive(false); chatForget(); shopForget(); cardsForget(); }
  if (changed) { if (location.hash.includes('access_token')) history.replaceState(null, '', location.pathname); render(); }
});
// Ohne Empfang wartet die Anmeldung bis zu einer halben Minute; Einkaufsliste und Kundenkarten sollen gleich da sein
const slow = onDevice() && setTimeout(() => { if (!session) render(); }, navigator.onLine ? 2500 : 0);
const auth = await sb.auth.getSession();
clearTimeout(slow);
session = auth.data.session || session;
if (!session && !(auth.error && isOffline(auth.error))) { signedOut = true; shopForget(); cardsForget(); }
if (session?.provider_token && !getToken()) saveToken(session.provider_token);
if (session?.provider_refresh_token) { saveRefresh(session.provider_refresh_token); finishDrive(session.provider_refresh_token); }
if (location.hash.includes('access_token')) history.replaceState(null, '', location.pathname);
render();
// Karten auch dann fürs Funkloch ablegen, wenn die Seite auf diesem Gerät noch nie offen war
if (session && location.hash !== '#karten') cardsSync().catch(() => {});

// Alles, was die App zum Starten braucht, für den Start ohne Empfang ablegen (danach hält sw.js es aktuell)
swReady.then(async (reg) => {
  if (!reg || !window.caches) return;
  const cache = await caches.open('fp-app');
  const urls = [location.href, ...performance.getEntriesByType('resource').map((x) => x.name)].map((u) => new URL(u))
    .filter((u) => u.origin === location.origin || u.host === 'cdn.jsdelivr.net');
  for (const u of urls) {
    const key = u.origin === location.origin ? u.origin + u.pathname : u.href;
    if (await cache.match(key)) continue;
    const r = await fetch(key); if (r.ok) await cache.put(key, r);
  }
}).catch(() => {});
