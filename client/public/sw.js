// Enhanced Service Worker for Privacy and Performance
const CACHE_NAME = 'medrespond-v1';
const urlsToCache = [
  '/',
  '/manifest.json',
  '/static/js/bundle.js',
  '/static/css/main.css'
];

// Privacy-focused cache management
const PRIVACY_MODE = true;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version or fetch from network
        return response || fetch(event.request);
      })
  );
});

// Clear caches when app is closed (privacy feature)
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CLEAR_CACHE') {
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          return caches.delete(cacheName);
        })
      );
    });
  }
});

// Handle app visibility change for privacy cleanup
self.addEventListener('visibilitychange', () => {
  if (document.hidden && PRIVACY_MODE) {
    // Clear sensitive data when app becomes hidden
    caches.keys().then((cacheNames) => {
      cacheNames.forEach((cacheName) => {
        if (cacheName.includes('sensitive') || cacheName.includes('patient')) {
          caches.delete(cacheName);
        }
      });
    });
  }
});

// Periodic cleanup for privacy
setInterval(() => {
  if (PRIVACY_MODE) {
    // Clear old caches every 30 minutes
    caches.keys().then((cacheNames) => {
      cacheNames.forEach((cacheName) => {
        caches.open(cacheName).then((cache) => {
          cache.keys().then((requests) => {
            requests.forEach((request) => {
              cache.delete(request);
            });
          });
        });
      });
    });
  }
}, 30 * 60 * 1000); // 30 minutes