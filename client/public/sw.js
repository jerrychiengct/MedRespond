// Enhanced service worker with improved offline capabilities
const CACHE_NAME = 'medrespond-v4';
const STATIC_CACHE = 'medrespond-static-v4';
const DYNAMIC_CACHE = 'medrespond-dynamic-v4';
const OFFLINE_CACHE = 'medrespond-offline-v4';

// Essential files to cache for offline functionality
const ESSENTIAL_FILES = [
  '/',
  '/manifest.json',
  '/offline.html',
  // Add core medical reference data for offline access
  '/api/medical-references/basic'
];

// Files to cache for offline medical functionality
const MEDICAL_CACHE_FILES = [
  '/emergency-protocols.json',
  '/vital-signs-ranges.json',
  '/medication-dosages.json'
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

// Install event - cache essential files and medical data
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing v4 with enhanced offline support...');
  event.waitUntil(
    Promise.all([
      caches.open(STATIC_CACHE)
        .then((cache) => {
          console.log('Service Worker: Caching essential static files');
          return cache.addAll(ESSENTIAL_FILES.filter(file => !file.startsWith('/api')));
        }),
      caches.open(OFFLINE_CACHE)
        .then((cache) => {
          console.log('Service Worker: Caching medical reference data');
          // Cache medical reference files when available
          return Promise.allSettled(
            MEDICAL_CACHE_FILES.map(file => 
              fetch(file).then(response => {
                if (response.ok) {
                  return cache.put(file, response);
                }
              }).catch(() => {
                // Silently fail for missing files
              })
            )
          );
        })
    ])
      .then(() => {
        console.log('Service Worker: Install complete, taking control immediately');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('Service Worker: Install failed', error);
      })
  );
});

// Activate event - clean up old caches and enable background sync
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating v4 with enhanced offline support...');
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME && cacheName !== STATIC_CACHE && 
                cacheName !== DYNAMIC_CACHE && cacheName !== OFFLINE_CACHE) {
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
      .then(() => {
        // Initialize background sync for offline data
        return self.registration.sync && self.registration.sync.register('background-sync');
      })
      .catch((error) => {
        console.error('Service Worker: Activation failed', error);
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

// Enhanced message handling for PWA updates and offline sync
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'SYNC_OFFLINE_DATA') {
    // Trigger background sync for offline data
    event.ports[0].postMessage({type: 'SYNC_STARTED'});
    handleOfflineDataSync().then(() => {
      event.ports[0].postMessage({type: 'SYNC_COMPLETE'});
    }).catch((error) => {
      event.ports[0].postMessage({type: 'SYNC_ERROR', error: error.message});
    });
  }
});

// Background sync event for offline data
self.addEventListener('sync', (event) => {
  if (event.tag === 'background-sync') {
    event.waitUntil(handleOfflineDataSync());
  }
});

// Handle offline data synchronization
async function handleOfflineDataSync() {
  try {
    // This would typically sync with your backend API
    console.log('Service Worker: Syncing offline data...');
    
    // Simulate sync process - replace with actual API calls
    const response = await fetch('/api/sync-offline-data', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({timestamp: Date.now()})
    });
    
    if (response.ok) {
      console.log('Service Worker: Offline data sync completed');
      // Notify clients of successful sync
      self.clients.matchAll().then(clients => {
        clients.forEach(client => {
          client.postMessage({type: 'SYNC_SUCCESS'});
        });
      });
    }
  } catch (error) {
    console.error('Service Worker: Offline data sync failed', error);
    throw error;
  }
}