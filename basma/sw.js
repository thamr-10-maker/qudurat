/* نظام بسمة: keeps the app's own files so it opens from the home screen, and always prefers the fresh copy */
const C = 'basma-v5', FILES = ['./', 'index.html', 'style.css', 'data.js', 'core.js', 'student.js', 'admin.js', 'store.js', 'app.js', 'icon.svg', 'manifest.webmanifest', 'img/logo.png', 'img/girl-desk.jpg', 'img/girl.jpg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => { if (e.request.method !== 'GET') return; e.respondWith(fetch(e.request).then(r => { if (r.ok && new URL(e.request.url).origin === location.origin) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request))); });
