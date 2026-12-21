const CACHE_NAME = 'temple-duo-shell-v1';
const PRECACHE_URLS = [
  './manifest.webmanifest',
  './assets/pwa/temple-duo-192.png',
  './assets/pwa/temple-duo-512.png',
  './assets/pwa/temple-duo-maskable-512.png',
  './assets/pwa/temple-duo.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const appUrl = new URL('./', self.registration.scope);
      const response = await fetch(appUrl, { cache: 'reload' });
      if (!response.ok) {
        throw new Error(`Failed to precache app shell: ${response.status}`);
      }

      const html = await response.clone().text();
      const appAssets = Array.from(html.matchAll(/\b(?:src|href)="([^"]+\.(?:js|css))"/g), (match) =>
        new URL(match[1], appUrl).href,
      );
      await cache.put(appUrl, response);
      await cache.addAll([...PRECACHE_URLS, ...appAssets]);
    })(),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();
      const oldAppCaches = cacheNames.filter(
        (name) => name.startsWith('temple-duo-shell-') && name !== CACHE_NAME,
      );
      await Promise.all(oldAppCaches.map((name) => caches.delete(name)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const requestUrl = new URL(request.url);
  const scopePath = new URL(self.registration.scope).pathname;
  if (
    request.method !== 'GET' ||
    requestUrl.origin !== self.location.origin ||
    !requestUrl.pathname.startsWith(scopePath)
  ) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        const appUrl = new URL('./', self.registration.scope);
        const cachedPage = await cache.match(appUrl, { ignoreVary: true });
        if (!cachedPage) {
          throw new Error('Offline app shell is not available in the cache.');
        }
        return cachedPage;
      }),
    );
    return;
  }

  if (request.destination !== 'script' && request.destination !== 'style') {
    return;
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const cachedResponse = await cache.match(request, { ignoreVary: true });
      if (cachedResponse) {
        return cachedResponse;
      }

      const response = await fetch(request);
      if (response.ok) {
        await cache.put(request, response.clone());
      }
      return response;
    })(),
  );
});
