// Service Worker: zeigt Push-Benachrichtigungen, öffnet beim Antippen den Familienplaner und startet die App auch ohne Empfang.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Familienplaner', {
    body: d.body || '', tag: d.tag, icon: 'assets/icon-192.png', badge: 'assets/icon-192.png', data: { url: d.url || './' },
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = e.notification.data && e.notification.data.url || './';
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of list) { if ('focus' in c) { await c.focus(); if ('navigate' in c) c.navigate(url); return; } }
    return self.clients.openWindow(url);
  })());
});
// Immer zuerst das Netz, damit Updates sofort ankommen; der Cache springt nur ein, wenn es nicht oder zu langsam antwortet.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url), own = url.origin === self.location.origin;
  if (e.request.method !== 'GET' || !(own || url.host === 'cdn.jsdelivr.net')) return;
  const key = own ? url.origin + url.pathname : url.href;
  const net = fetch(e.request).then(async (r) => { if (r.ok) { const copy = r.clone(); await (await caches.open('fp-app')).put(key, copy).catch(() => {}); } return r; });
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const hit = await (await caches.open('fp-app')).match(key);
    if (!hit) return net;
    return Promise.race([net.catch(() => hit), new Promise((ok) => setTimeout(ok, 4000, hit))]);
  })());
});
