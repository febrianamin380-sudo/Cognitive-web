const cacheName = 'ergonomi-v7';
const files = ['./','index.html','style.css','script.js','manifest.json','supabase.js','jspdf.umd.min.js','favicon.png','icon-180.png?v=7','icon-192.png?v=7','icon-512.png?v=7','icon-maskable.png'];
self.addEventListener('install', event => event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(files.map(file => new Request(file, {cache:'reload'})));
    await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('ergonomi-') && key !== cacheName)
        .map(key => caches.delete(key)));
    await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
    if (e.request.method !== 'GET' || !files.some(f => new URL(f, self.location).href === e.request.url)) return;
    e.respondWith(caches.open(cacheName).then(async c => (await c.match(e.request)) || fetch(e.request)));
});


