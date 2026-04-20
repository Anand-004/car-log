// 1. We changed this to v2. 
// Any time you update the app in the future, change this to v3, v4, etc.
const CACHE_NAME = 'system-log-v2'; 
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './icon-192.png',
  './icon-512.png'
];

// Install Event: Cache new files
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS_TO_CACHE))
  );
  // This forces the new version to install immediately
  self.skipWaiting(); 
});

// Activate Event: Delete old caches (THIS IS NEW)
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cache => {
          // If the cache name doesn't match 'system-log-v2', delete it
          if (cache !== CACHE_NAME) {
            console.log('System updating: clearing old cache');
            return caches.delete(cache);
          }
        })
      );
    })
  );
  // This forces the new version to take control of the app immediately
  self.clients.claim(); 
});

// Fetch Event: Serve cached files when offline
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        return response || fetch(event.request);
      })
  );
});