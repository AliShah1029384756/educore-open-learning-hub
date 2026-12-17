const CACHE_NAME = 'educore-static-v1';
const CORE_FILES = [
  './',
  './index.html',
  './materials-library.html',
  './learning-paths.html',
  './about.html',
  './contribute.html',
  './styles.css',
  './global.css',
  './dashboard.css',
  './app.js',
  './site-shell.js',
  './learning-dashboard.js',
  './learning-paths.js',
  './discovery-enhancements.js',
  './pwa.js',
  './data.json',
  './subjects.json',
  './header.html',
  './footer.html',
  './manifest.webmanifest',
  './educore-icon.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith('educore-static-') && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const networkFirst = request.mode === 'navigate' || /\/(data|subjects)\.json$/.test(url.pathname);
  if (networkFirst) {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request, { ignoreSearch: true }).then(cached => cached || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }))
  );
});