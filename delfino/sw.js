// Delfino offline: Die App liegt im Speicher des Handys und startet auch ohne Internet.
// Die Seite fragt nach dem Start (und beim Zurueckkehren) mit 'check' nach einer neuen Version:
// Ist bei GitHub eine neuere da, wird sie gespeichert und die Seite bekommt 'update' -> Hinweis.
const CACHE = 'delfino-3';
const FILES = ['./', './index.html', './icon.png', './manifest.webmanifest'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

const isPage = (url) => url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');

self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (isPage(url)) return (await cache.match('./index.html')) || fetch(req);   // Seite: immer die gespeicherte
    const cached = await cache.match(req, { ignoreSearch: true });
    const fresh = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => cached);
    if (cached) { e.waitUntil(fresh); return cached; }
    return fresh;
  })());
});

// Empfangsbestaetigung: jede angekommene Push-Nachricht landet anonym in der Statistik (wie die App: sync/delfisJJMMnn)
const FS_BASE = 'https://firestore.googleapis.com/v1/projects/posmaster-1fb94/databases/(default)/documents/sync/';
const FS_KEY = 'key=AIzaSyDmYVHhpwJ13MAD28G8BEcIX_M0HEXFme0';
async function logReceipt(item) {
  const d = new Date(item.at), prefix = 'delfis' + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0');
  for (let p = 0; p < 100; p++) {
    const id = prefix + String(p).padStart(2, '0'); let full = false;
    for (let tries = 0; tries < 4; tries++) {
      const res = await fetch(FS_BASE + id + '?' + FS_KEY, { cache: 'no-store' });
      let data = {}, ut = null;
      if (res.ok) { const j = await res.json(); ut = j.updateTime; try { data = JSON.parse(j.fields.data.stringValue); } catch (x) { data = {}; } }
      else if (res.status !== 404) return;
      if (data.full) { full = true; break; }
      const next = Object.assign({}, data, { r: (Array.isArray(data.r) ? data.r : []).concat([item]) });
      if (JSON.stringify(next).length > 45000) { full = true; break; }
      const pre = ut ? '&currentDocument.updateTime=' + encodeURIComponent(ut) : '&currentDocument.exists=false';
      const w = await fetch(FS_BASE + id + '?' + FS_KEY + pre, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: { data: { stringValue: JSON.stringify(next) } } }) });
      if (w.ok) return;
    }
    if (!full) return;
  }
}

self.addEventListener('push', (e) => {   // Push-Nachricht (von Hand per Action oder vom Alarm)
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  const title = d.title || d.body || 'Delfino', body = d.title ? (d.body || '') : '';
  const shown = self.registration.showNotification(title, { body, icon: 'icon.png', badge: 'icon.png', tag: d.tag || 'delfino', data: { url: d.url || './' } });
  const rx = self.location.hostname.endsWith('github.io') ? logReceipt({ v: 'sw', e: 'pushrx', sp: d.sp != null ? d.sp : -1, id: d.id || '', x: d.kind || 'hand', at: Date.now() }).catch(() => {}) : Promise.resolve();
  e.waitUntil(Promise.all([shown, rx]));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((l) => {
    for (const c of l) if (c.url.startsWith(self.registration.scope) && 'focus' in c) return c.focus();
    return self.clients.openWindow(url);
  }));
});

self.addEventListener('message', (e) => {
  if (e.data !== 'check') return;
  e.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE);
      const res = await fetch('./index.html', { cache: 'no-store' });
      if (!res.ok) return;
      const old = await cache.match('./index.html');
      const [newText, oldText] = await Promise.all([res.clone().text(), old ? old.text() : Promise.resolve(null)]);
      if (newText !== oldText) {
        await cache.put('./index.html', res);
        const m = newText.match(/const FW_NAME = '([^']+)'/);
        if (e.source) e.source.postMessage({ type: 'update', version: m ? m[1] : '' });
      }
    } catch (err) { /* offline: einfach weiterspielen */ }
  })());
});
