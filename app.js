// Familienplaner: Kalender auf Supabase. Design und Hilfen aus der World4You-Version übernommen.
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

let session = null, members = [], events = [], week = mondayOf(new Date()), selected = new Set();

async function loadMembers() {
  const { data, error } = await sb.from('members').select('id,name,color').order('sort');
  if (error) throw error; members = data;
}
async function loadEvents() {
  const from = addDays(week, 0), to = addDays(week, 7);
  const { data, error } = await sb.from('events').select('*')
    .lt('starts_at', to.toISOString()).gte('ends_at', from.toISOString()).order('starts_at');
  if (error) throw error; events = data;
}
const memberName = (id) => members.find((m) => m.id === id)?.name || '';
function eventsOn(day) {
  const a = day.getTime(), b = addDays(day, 1).getTime();
  return events.filter((e) => new Date(e.starts_at).getTime() < b && new Date(e.ends_at).getTime() > a);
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
function eventRow(e, withDelete) {
  const s = new Date(e.starts_at), en = new Date(e.ends_at);
  const time = e.all_day ? 'ganztägig' : `${hm(s)}–${hm(en)}`;
  const who = (e.member_ids || []).map(memberName).filter(Boolean).join(', ') || 'alle';
  return h('li', {},
    h('span', { class: 'time', text: time }),
    h('div', { class: 'grow-txt' }, h('strong', { text: e.title }), h('span', { class: 'meta', text: who + (e.note ? ' · ' + e.note : '') })),
    withDelete ? h('button', { class: 'iconbtn del', type: 'button', title: 'Löschen', 'aria-label': 'Termin löschen', onclick: () => del(e) }, icon('x')) : null);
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
      h('header', {}, h('h2', { text: 'Heute' }), h('a', { class: 'sub', href: '#kalender', text: 'Zum Kalender' })),
      todays.length ? h('ul', { class: 'list' }, todays.map((e) => eventRow(e, false))) : h('p', { class: 'empty', text: 'Heute steht nichts an.' }))));
}

async function viewCalendar() {
  chrome('Kalender', true);
  await loadEvents();
  const todayKey = ymd(new Date());
  const days = [...Array(7)].map((_, i) => addDays(week, i));

  const title = h('input', { type: 'text', required: true, placeholder: 'z. B. Zahnarzt Paul', maxlength: 200 });
  const date = h('input', { type: 'date', required: true, value: todayKey >= ymd(week) && todayKey < ymd(addDays(week, 7)) ? todayKey : ymd(week) });
  const allDay = h('input', { type: 'checkbox' });
  const from = h('input', { type: 'time', value: '09:00' }), to = h('input', { type: 'time', value: '10:00' });
  allDay.addEventListener('change', () => { from.disabled = to.disabled = allDay.checked; });
  const note = h('input', { type: 'text', placeholder: 'optional', maxlength: 500 });
  const whoChips = h('div', { class: 'chips' }, members.map((m) => {
    const b = h('button', { type: 'button', class: 'chip' + (selected.has(m.id) ? ' on' : ''), text: m.name });
    b.onclick = () => { selected.has(m.id) ? selected.delete(m.id) : selected.add(m.id); b.classList.toggle('on'); };
    return b;
  }));
  const form = h('form', { class: 'row' },
    lab('Termin', title, 'grow'), lab('Datum', date, 'w-date'), lab('Von', from, 'w-time'), lab('Bis', to, 'w-time'),
    h('label', { class: 'f check' }, allDay, 'ganztägig'), lab('Notiz', note, 'grow'),
    h('div', { class: 'grow' }, h('span', { class: 'sub', text: 'Wer? (nichts gewählt = alle)' }), whoChips),
    h('button', { class: 'btn', type: 'submit' }, icon('plus'), 'Hinzufügen'));
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    let s, e;
    if (allDay.checked) { s = new Date(date.value + 'T00:00'); e = addDays(s, 1); }
    else {
      s = new Date(`${date.value}T${from.value}`); e = new Date(`${date.value}T${to.value}`);
      if (e <= s) { toast('"Bis" muss nach "Von" liegen.'); return; }
    }
    const { error } = await sb.from('events').insert({
      title: title.value.trim(), starts_at: s.toISOString(), ends_at: e.toISOString(), all_day: allDay.checked,
      member_ids: [...selected], note: note.value.trim() || null,
    });
    if (error) { toast('Speichern fehlgeschlagen: ' + error.message); return; }
    toast('Termin gespeichert.'); selected.clear(); render();
  });

  const nav = (n) => () => { week = addDays(week, 7 * n); render(); };
  main.replaceChildren(h('div', { class: 'cols' },
    h('section', { class: 'card' },
      h('header', {}, h('h2', { text: 'Woche' }), h('span', { class: 'sub', text: 'Gemeinsam für alle' })),
      h('div', { class: 'weekbar' },
        h('button', { class: 'iconbtn', type: 'button', 'aria-label': 'Vorige Woche', onclick: nav(-1) }, icon('back')),
        h('strong', { text: `KW ${isoWeek(week)} · ${fmtShort.format(week)} bis ${fmtShort.format(addDays(week, 6))}` }),
        h('button', { class: 'iconbtn', type: 'button', 'aria-label': 'Nächste Woche', onclick: nav(1) }, icon('next'))),
      h('div', { class: 'days' }, days.map((d) => {
        const list = eventsOn(d);
        return h('div', { class: 'day' + (ymd(d) === todayKey ? ' today' : '') },
          h('b', {}, WD[d.getDay()], h('small', { text: `${d.getDate()}.${d.getMonth() + 1}.` })),
          list.length ? h('ul', { class: 'list' }, list.map((e) => eventRow(e, true))) : h('p', { class: 'empty', text: '–' }));
      })),
      h('div', { class: 'btns' },
        h('button', { class: 'btn quiet small', type: 'button', onclick: () => { week = mondayOf(new Date()); render(); } }, 'Heute'),
        h('button', { class: 'btn quiet small', type: 'button', onclick: exportIcs }, icon('download'), 'Diese Woche als Kalenderdatei'))),
    h('section', { class: 'card' }, h('header', {}, h('h2', { text: 'Neuer Termin' })), form)));
}

async function del(e) {
  if (!window.confirm(`"${e.title}" löschen?`)) return;
  const { error } = await sb.from('events').delete().eq('id', e.id);
  if (error) toast('Löschen fehlgeschlagen: ' + error.message); else { toast('Termin gelöscht.'); render(); }
}

function exportIcs() {
  const esc = (s) => String(s).replace(/[\\,;]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  const utc = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const dOnly = (d) => ymd(d).replace(/-/g, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Familienplaner//DE'];
  for (const e of events) {
    const s = new Date(e.starts_at), en = new Date(e.ends_at);
    lines.push('BEGIN:VEVENT', `UID:${e.id}@familienplaner`, `DTSTAMP:${utc(new Date())}`,
      e.all_day ? `DTSTART;VALUE=DATE:${dOnly(s)}` : `DTSTART:${utc(s)}`,
      e.all_day ? `DTEND;VALUE=DATE:${dOnly(en)}` : `DTEND:${utc(en)}`,
      `SUMMARY:${esc(e.title)}`, e.note ? `DESCRIPTION:${esc(e.note)}` : null, 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  const blob = new Blob([lines.filter(Boolean).join('\r\n')], { type: 'text/calendar' });
  h('a', { href: URL.createObjectURL(blob), download: `familie-kw${isoWeek(week)}.ics` }).click();
}

function viewLogin(msg) {
  $('#top').hidden = true;
  const btn = h('button', { class: 'btn', type: 'button' }, 'Mit Google anmelden');
  btn.onclick = async () => {
    const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } });
    if (error) setStatus('Login-Fehler: ' + error.message);
  };
  main.replaceChildren(h('section', { class: 'card login' },
    h('h1', { text: 'Familienplaner' }), h('p', { class: 'lead', text: 'Nur für unsere Familie.' }),
    msg ? h('p', { class: 'status', text: msg }) : null, btn));
}

/* ---------- Ablauf ---------- */
let rendering = false;
async function render() {
  if (rendering) return; rendering = true;
  try {
    if (!session) return viewLogin(loginError);
    if (!members.length) await loadMembers();
    setStatus('');
    if (location.hash === '#kalender') await viewCalendar(); else await viewStart();
  } catch (err) {
    setStatus(err.code === '42501' || err.code === 'PGRST301' ? 'Kein Zugriff. Ist deine Adresse freigeschaltet?' : 'Fehler: ' + (err.message || err));
  } finally { rendering = false; }
}

const params = new URLSearchParams(location.search + '&' + location.hash.slice(1));
const loginError = params.get('error_description') ? 'Login abgelehnt: ' + params.get('error_description') : null;
if (params.get('error_description')) history.replaceState(null, '', location.pathname);

$('#logout').onclick = () => sb.auth.signOut();
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && session) render(); });
sb.auth.onAuthStateChange((_e, s) => { const changed = (s?.user?.id) !== (session?.user?.id); session = s; if (changed) { if (location.hash.includes('access_token')) history.replaceState(null, '', location.pathname); render(); } });
session = (await sb.auth.getSession()).data.session;
render();
