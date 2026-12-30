const cacheName = 'ergonomi-v5';
const files = ['./','index.html','style.css','script.js','manifest.json','supabase.js','jspdf.umd.min.js','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(cacheName).then(c => c.addAll(files))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k.startsWith('ergonomi-') && k !== cacheName).map(k => caches.delete(k))))));
self.addEventListener('fetch', e => {
    if (e.request.method !== 'GET' || !files.some(f => new URL(f, self.location).href === e.request.url)) return;
    e.respondWith(caches.open(cacheName).then(async c => (await c.match(e.request)) || fetch(e.request)));
});

