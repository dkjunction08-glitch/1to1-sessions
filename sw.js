// Morning sessions app - offline cache. VERSION changes on every build so phones pick up updates.
const VERSION = 'iso-202701011319';
const FILES = ['./', './index.html', './library.html', './form.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return; // never touch Google sync calls or fonts
  const u = new URL(r.url);
  if (r.mode === 'navigate' || /\/(index|library|form)\.html$/.test(u.pathname)) {
    // Network first so updates arrive; fall back to the cached copy when there is no signal
    const key = /library\.html$/.test(u.pathname) ? './library.html' : /form\.html$/.test(u.pathname) ? './form.html' : './index.html';
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(VERSION).then(x => x.put(key, c)); return res; }).catch(() => caches.match(key)));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r)));
});
