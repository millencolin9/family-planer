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
  minus: '<path d="M5 12h14"/>',
  check: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>',
  grid: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M9 9.5v10M15 9.5v10"/>',
  food: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 21V3c-2.5 1.5-3.5 4.5-3.5 8H17"/>',
  snow: '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"/>',
  phone: '<path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  edit: '<path d="M5 19l1-4 9.5-9.5 3 3L9 18z"/>',
  copy: '<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
  upload: '<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 19h14"/>',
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

async function q(promise) { const { data, error } = await promise; if (error) throw error; return data; }
let members = [];
async function loadMembers() { if (!members.length) members = await q(sb.from('members').select('id,name,is_kid').order('sort')); }
const memberName = (id) => members.find((m) => m.id === id)?.name || '';

async function viewStart() {
  chrome('Familienplaner', false);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const [openTodos, meal] = await Promise.all([
    q(sb.from('todos').select('id', { count: 'exact', head: false }).eq('done', false)),
    q(sb.from('meals').select('text').eq('day', ymd(today)).maybeSingle()),
  ]);
  let todayBox;
  try {
    week = mondayOf(today); await loadEvents();
    const todays = eventsOn(today);
    todayBox = todays.length ? h('ul', { class: 'list' }, todays.map(eventRow)) : h('p', { class: 'empty', text: 'Heute steht nichts im Kalender.' });
  } catch (err) {
    if (!(err instanceof NeedGoogle)) throw err;
    todayBox = h('div', { class: 'btns' }, h('button', { class: 'btn quiet small', type: 'button', onclick: connectGoogle }, icon('cal'), 'Google Kalender verbinden'));
  }
  main.replaceChildren(h('div', { class: 'stack' },
    h('ul', { class: 'tiles' },
      tile({ key: 'gnew', label: 'Kalender', route: 'kalender', ic: 'cal', primary: true }),
      tile({ key: 'bring', label: 'Bring! Einkauf', href: 'https://web.getbring.com/', ic: 'cart' }),
      tile({ key: 'todo', label: 'To-do', route: 'todo', ic: 'check', badge: openTodos.length || null }),
      tile({ key: 'stundenplan', label: 'Stundenplan', route: 'stundenplan', ic: 'grid' }),
      tile({ key: 'essen', label: 'Essen', route: 'essen', ic: 'food' }),
      tile({ key: 'haushalt', label: 'Gefriertruhe', route: 'truhe', ic: 'snow' }),
      tile({ key: 'nummern', label: 'Nummern', route: 'nummern', ic: 'phone' }),
      tile({ key: 'gcal', label: 'Google Kalender', href: 'https://calendar.google.com/calendar/r', ic: 'cal' })),
    h('section', { class: 'card' },
      h('header', {}, h('h2', { text: 'Heute' }), h('a', { class: 'sub', href: '#kalender', text: 'Woche und neuer Termin' })),
      todayBox,
      h('p', { class: 'sub' }, icon('food'), ' Essen: ', h('strong', { text: meal?.text || 'noch offen' })))));
}

/* ---------- To-do ---------- */
let todoFilter = 0;
async function viewTodo() {
  chrome('To-do', true);
  const todos = await q(sb.from('todos').select('*').order('done').order('due', { nullsFirst: false }).order('id'));
  const title = h('input', { type: 'text', maxlength: 120, required: true, placeholder: 'z. B. Zimmer aufräumen' });
  const who = h('select', {}, h('option', { value: '', text: 'Alle' }), members.map((m) => h('option', { value: String(m.id), text: m.name })));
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
  const mon = addDays(mondayOf(new Date()), mealWeek * 7);
  const rows = await q(sb.from('meals').select('*').gte('day', ymd(mon)).lte('day', ymd(addDays(mon, 6))));
  const M = Object.fromEntries(rows.map((r) => [r.day, r.text]));
  const todayKey = ymd(new Date());
  const list = h('div', { class: 'meals' }, DAYS.map((d, i) => {
    const day = addDays(mon, i), key = ymd(day), t = M[key] || '';
    const inp = h('input', { type: 'text', maxlength: 120, value: t, placeholder: 'noch offen', 'aria-label': 'Essen am ' + d[1] });
    inp.onchange = () => { const v = inp.value.trim(); act(v ? sb.from('meals').upsert({ day: key, text: v }) : sb.from('meals').delete().eq('day', key), 'Gespeichert.'); };
    const link = t ? h('a', { class: 'iconbtn', target: '_blank', rel: 'noopener', title: 'In Google Kalender eintragen', 'aria-label': 'In Google Kalender eintragen',
      href: 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Essen: ' + t) + '&dates=' + key.replace(/-/g, '') + '/' + ymd(addDays(day, 1)).replace(/-/g, '') }, icon('cal')) : h('span');
    return h('div', { class: 'meal' + (key === todayKey ? ' today' : '') }, h('b', {}, d[0], h('small', { text: `${day.getDate()}.${day.getMonth() + 1}.` })), inp, link);
  }));
  const nav = (n) => () => { mealWeek += n; render(); };
  main.replaceChildren(h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Essensplan' }), h('p', { class: 'sub', text: 'Gemeinsam für alle' })),
    h('div', { class: 'weekbar' },
      h('button', { class: 'iconbtn', type: 'button', 'aria-label': 'Vorige Woche', onclick: nav(-1) }, icon('back')),
      h('strong', { text: `KW ${isoWeek(mon)} · ${fmtShort.format(mon)} bis ${fmtShort.format(addDays(mon, 6))}` }),
      h('button', { class: 'iconbtn', type: 'button', 'aria-label': 'Nächste Woche', onclick: nav(1) }, icon('next')),
      mealWeek ? h('button', { class: 'btn quiet small', type: 'button', text: 'Diese Woche', onclick: () => { mealWeek = 0; render(); } }) : null),
    list, h('p', { class: 'note', text: 'Das Kalender-Symbol öffnet Google Kalender mit einem fertigen Ganztags-Termin.' })));
}

/* ---------- Gefriertruhe ---------- */
let fzSearch = '';
async function viewTruhe() {
  chrome('Gefriertruhe', true);
  const items = await q(sb.from('freezer').select('*').order('added').order('id'));
  const name = h('input', { type: 'text', maxlength: 80, required: true, placeholder: 'z. B. Bolognese' });
  const qty = h('input', { type: 'number', min: 1, max: 99, value: 1, inputmode: 'numeric' });
  const place = h('input', { type: 'text', maxlength: 40, list: 'fz-places', placeholder: 'z. B. Oben' });
  const date = h('input', { type: 'date', value: ymd(new Date()) });
  const form = h('form', { class: 'row' }, lab('Was', name, 'grow'), lab('Anzahl', qty, 'w-qty'), lab('Fach', place, 'grow'), lab('Eingefroren', date, 'w-date'), h('button', { class: 'btn', type: 'submit', text: 'Hinzufügen' }));
  form.addEventListener('submit', (e) => { e.preventDefault(); act(sb.from('freezer').insert({ name: name.value.trim(), qty: parseInt(qty.value, 10) || 1, place: place.value.trim(), added: date.value || ymd(new Date()) })); });
  const search = h('input', { type: 'search', value: fzSearch, placeholder: 'In der Truhe suchen', 'aria-label': 'In der Truhe suchen' });
  const ul = h('ul', { class: 'list' });
  const adjust = (it, delta) => { const n = it.qty + delta; act(n <= 0 ? sb.from('freezer').delete().eq('id', it.id) : sb.from('freezer').update({ qty: Math.min(99, n) }).eq('id', it.id)); };
  function fill() {
    fzSearch = search.value; const s = fzSearch.trim().toLowerCase();
    const vis = items.filter((it) => !s || it.name.toLowerCase().includes(s) || it.place.toLowerCase().includes(s));
    ul.replaceChildren(...(vis.length ? vis.map((it) => {
      const m = Math.floor((Date.now() - new Date(it.added + 'T00:00').getTime()) / 864e5 / 30.4);
      const meta = [it.place, 'eingefroren ' + new Date(it.added + 'T00:00').toLocaleDateString('de-AT', { month: 'short', year: 'numeric' })].filter(Boolean).join(' · ');
      return h('li', {}, h('div', { class: 'grow-txt' }, h('strong', { text: it.name }), h('span', { class: 'meta', text: meta })),
        h('span', { class: 'chip' + (m >= 6 ? ' warn' : ''), text: m < 1 ? 'frisch' : m + ' Mon.' }),
        h('div', { class: 'stepper' },
          h('button', { type: 'button', 'aria-label': 'Eine Packung entnehmen', onclick: () => adjust(it, -1) }, icon('minus')),
          h('output', { text: String(it.qty) }),
          h('button', { type: 'button', 'aria-label': 'Eine Packung dazu', onclick: () => adjust(it, 1) }, icon('plus'))),
        h('button', { class: 'iconbtn del', type: 'button', 'aria-label': it.name + ' ganz entfernen', onclick: () => act(sb.from('freezer').delete().eq('id', it.id)) }, icon('x')));
    }) : [h('li', {}, h('p', { class: 'empty', text: items.length ? 'Nichts gefunden.' : 'Die Truhe ist leer. Trage oben ein, was du einfrierst.' }))]));
  }
  search.addEventListener('input', fill); fill();
  const total = items.reduce((n, it) => n + it.qty, 0);
  main.replaceChildren(h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Gefriertruhe' }), h('p', { class: 'sub', text: items.length ? `${items.length} Sorten, ${total} Packungen, Ältestes zuerst` : '' })),
    form, h('datalist', { id: 'fz-places' }, ['Oben', 'Mitte', 'Unten', 'Korb 1', 'Korb 2'].map((v) => h('option', { value: v }))), search, ul));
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
      numRow(c.name, c.note, c.phone, h('button', { class: 'iconbtn del', type: 'button', 'aria-label': c.name + ' löschen', onclick: () => act(sb.from('contacts').delete().eq('id', c.id)) }, icon('x')))))));
  }
  main.replaceChildren(h('div', { class: 'cols' },
    h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Nummern' })), form, body),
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
  card.append(h('div', { class: 'btns' },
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
      h('button', { class: 'btn quiet small', type: 'button', text: 'Datei entfernen', onclick: async () => {
        if (!confirm('Datei wirklich entfernen?')) return;
        await sb.storage.from('stundenplan').remove([file.path]);
        act(sb.from('tt_files').delete().eq('member_id', selKid), 'Datei entfernt.');
      } })));
  }
}

/* Schreiben: speichern, Fehler zeigen, neu zeichnen */
async function act(promise, okMsg) {
  const { error } = await promise;
  if (error) { toast('Das hat nicht geklappt: ' + error.message); return false; }
  if (okMsg) toast(okMsg);
  render(); return true;
}
async function save(promise) { const { error } = await promise; if (error) toast('Speichern fehlgeschlagen: ' + error.message); }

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

async function connectGoogle() {
  const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname, scopes: GSCOPE } });
  if (error) setStatus('Login-Fehler: ' + error.message);
}
function viewLogin(msg, reconnect) {
  $('#top').hidden = !reconnect;
  const btn = h('button', { class: 'btn', type: 'button' }, reconnect ? 'Google Kalender verbinden' : 'Mit Google anmelden');
  btn.onclick = connectGoogle;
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
    await loadMembers();
    const V = { '#kalender': viewCalendar, '#todo': viewTodo, '#essen': viewEssen, '#truhe': viewTruhe, '#nummern': viewNummern, '#stundenplan': viewStundenplan };
    await (V[location.hash] || viewStart)();
  } catch (err) {
    if (err instanceof NeedGoogle) { chrome('Familienplaner', false); return viewLogin(null, true); }
    setStatus(err.code === '42501' ? 'Kein Zugriff. Ist deine Adresse freigeschaltet?' : 'Fehler: ' + (err.message || err));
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
