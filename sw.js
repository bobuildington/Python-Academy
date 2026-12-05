const CACHE_NAME = 'python-academy-v33';
const APP_FILES = [
  './', './index.html', './styles.css', './app.js', './rpg.js',
  './python-runner.js', './python-worker.js', './manifest.webmanifest',
  './assets/icon.svg',
  './assets/game-sprites/floor.png', './assets/game-sprites/wall.png',
  './assets/game-sprites/hero-down-idle.png', './assets/game-sprites/hero-down-walk.png',
  './assets/game-sprites/hero-side-idle.png', './assets/game-sprites/hero-side-walk.png',
  './assets/game-sprites/knight-down-idle.png', './assets/game-sprites/knight-down-walk.png',
  './assets/game-sprites/knight-side-idle.png', './assets/game-sprites/knight-side-walk.png',
  './assets/game-sprites/knight-up-idle.png', './assets/game-sprites/knight-up-walk.png',
  './assets/game-sprites/ranger-down-idle.png', './assets/game-sprites/ranger-down-walk.png',
  './assets/game-sprites/ranger-side-idle.png', './assets/game-sprites/ranger-side-walk.png',
  './assets/game-sprites/ranger-up-idle.png', './assets/game-sprites/ranger-up-walk.png',
  './assets/game-sprites/mage-down-idle.png', './assets/game-sprites/mage-down-walk.png',
  './assets/game-sprites/mage-side-idle.png', './assets/game-sprites/mage-side-walk.png',
  './assets/game-sprites/mage-up-idle.png', './assets/game-sprites/mage-up-walk.png'
];
self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES)));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)));
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cached = await caches.match(event.request);
    try {
      const response = await fetch(event.request, { cache: 'no-cache' });
      if (response.ok && response.type === 'basic') {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(event.request, response.clone());
      }
      return response;
    } catch {
      if (cached) return cached;
      if (event.request.mode === 'navigate') {
        return (await caches.match('./index.html')) || new Response('Offline', { status: 503 });
      }
      return new Response('Unavailable offline', { status: 503 });
    }
  })());
});