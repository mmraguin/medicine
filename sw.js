// Network-first: always tries to load the latest version,
// falls back to the saved copy when offline.
const CACHE = 'meds-v1';

const FILES = [
    './',
    './index.html',
    './style.css',
    './manifest.json',
    './images/icon-192.png',
    './images/icon-512.png',
    './images/apple-touch-icon.png',
    './images/favicon-32.png'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE).then(cache => cache.addAll(FILES))
    );
    self.skipWaiting();
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys
                    .filter(key => key !== CACHE)
                    .map(key => caches.delete(key))
            )
        )
    );
    self.clients.claim();
});

self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') return;

    event.respondWith(
        fetch(event.request)
            .then(response => {
                if (
                    response.ok &&
                    new URL(event.request.url).origin === self.location.origin
                ) {
                    const copy = response.clone();
                    caches.open(CACHE).then(cache =>
                        cache.put(event.request, copy)
                    );
                }
                return response;
            })
            .catch(() =>
                caches.match(event.request, { ignoreSearch: true })
            )
    );
});
