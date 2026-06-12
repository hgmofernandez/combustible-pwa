const CACHE_NAME = 'combustible-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/reportes.html',
    '/respaldos.html',
    '/css/estilo.css',
    '/js/database.js',
    '/js/main.js',
    '/js/reportes.js',
    '/js/respaldos.js',
    '/js/utils.js',
    '/manifest.json'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(urlsToCache))
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => response || fetch(event.request))
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cache => {
                    if (cache !== CACHE_NAME) {
                        return caches.delete(cache);
                    }
                })
            );
        })
    );
});