// Updated service worker with network-first strategy for app updates
const CACHE_NAME = 'medrespond-v3';
const STATIC_CACHE = 'medrespond-static-v3';
const DYNAMIC_CACHE = 'medrespond-dynamic-v3';

// Essential files to cache (static assets only)
const ESSENTIAL_FILES = [
  '/manifest.json'
];

// Network-first requests (app files that should always be fresh)
const NETWORK_FIRST_PATTERNS = [
  /\/$/, // Root path
  /\/index\.html$/,
  /\/assets\/.*\.js$/,
  /\/assets\/.*\.css$/,
  /\/api\//
];

// Cache-first requests (static assets that don't change often)
const CACHE_FIRST_PATTERNS = [
  /\/assets\/.*\.(png|jpg|jpeg|gif|svg|webp|ico)$/,
  /\/fonts\//,
  /\/manifest\.json$/
];

// Install event - cache essential static files only
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing v3...');
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => {
        console.log('Service Worker: Caching essential static files');
        return cache.addAll(ESSENTIAL_FILES);
      })
      .then(() => {
        console.log('Service Worker: Install complete, taking control immediately');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('Service Worker: Install failed', error);
      })
  );
});

// Activate event - clean up ALL old caches to force refresh
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating v3...');
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME && cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
              console.log('Service Worker: Deleting old cache', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('Service Worker: Activation complete, claiming all clients');
        return self.clients.claim();
      })
  );
});

// Helper function to determine caching strategy
function getCachingStrategy(url) {
  const urlPath = new URL(url).pathname;
  
  if (NETWORK_FIRST_PATTERNS.some(pattern => pattern.test(urlPath))) {
    return 'network-first';
  }
  
  if (CACHE_FIRST_PATTERNS.some(pattern => pattern.test(urlPath))) {
    return 'cache-first';
  }
  
  // Default to network-first for app updates
  return 'network-first';
}

// Network-first strategy
async function networkFirst(request) {
  try {
    const networkResponse = await fetch(request);
    
    if (networkResponse && networkResponse.status === 200) {
      // Cache successful responses
      const cache = await caches.open(DYNAMIC_CACHE);
      cache.put(request, networkResponse.clone());
      return networkResponse;
    }
    
    return networkResponse;
  } catch (error) {
    // Network failed, try cache
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      console.log('Service Worker: Serving from cache (network failed):', request.url);
      return cachedResponse;
    }
    
    // No cache available, return offline page for documents
    if (request.destination === 'document') {
      return caches.match('/offline.html') || new Response('Offline', { status: 503 });
    }
    
    throw error;
  }
}

// Cache-first strategy for static assets
async function cacheFirst(request) {
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }
  
  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.status === 200) {
      const cache = await caches.open(STATIC_CACHE);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    throw error;
  }
}

// Fetch event - intelligent caching strategy
self.addEventListener('fetch', (event) => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') {
    return;
  }
  
  const strategy = getCachingStrategy(event.request.url);
  
  if (strategy === 'network-first') {
    event.respondWith(networkFirst(event.request));
  } else {
    event.respondWith(cacheFirst(event.request));
  }
});

// Message handling for PWA updates
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});