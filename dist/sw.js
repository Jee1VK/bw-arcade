const CACHE_NAME = 'bw-arcade-v7';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './games/maze3d.js',
  './games/pacman.js',
  './games/tetris.js',
  './games/snake.js',
  './games/pong.js',
  './games/breakout.js',
  './games/game2048.js',
  './games/flappy.js',
  './games/invaders.js',
  './games/asteroids.js',
  './games/runner32.js',
  './games/tunnel64.js',
  './games/minesweeper.js',
  './games/bounce.js',
  './games/rpg2d.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res && res.status === 200 && e.request.method === 'GET') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
