// Offline storage utilities using IndexedDB
interface OfflineAssessment {
  id: string;
  data: any;
  timestamp: number;
  synced: boolean;
}

interface OfflinePatient {
  id: string;
  data: any;
  timestamp: number;
  synced: boolean;
}

class OfflineStorage {
  private dbName = 'EMTSAssistDB';
  private version = 1;
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = (error) => {
        console.error('Failed to open IndexedDB:', error);
        // Don't reject, resolve to allow app to continue
        resolve();
      };

      request.onsuccess = () => {
        this.db = request.result;
        // IndexedDB initialized
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create assessments store
        if (!db.objectStoreNames.contains('assessments')) {
          const assessmentsStore = db.createObjectStore('assessments', { keyPath: 'id' });
          assessmentsStore.createIndex('timestamp', 'timestamp', { unique: false });
          assessmentsStore.createIndex('synced', 'synced', { unique: false });
        }

        // Create patients store
        if (!db.objectStoreNames.contains('patients')) {
          const patientsStore = db.createObjectStore('patients', { keyPath: 'id' });
          patientsStore.createIndex('timestamp', 'timestamp', { unique: false });
          patientsStore.createIndex('synced', 'synced', { unique: false });
        }

        // Create app state store
        if (!db.objectStoreNames.contains('appState')) {
          db.createObjectStore('appState', { keyPath: 'key' });
        }

        console.log('IndexedDB upgraded successfully');
      };
    });
  }

  async saveAssessment(id: string, data: any): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['assessments'], 'readwrite');
      const store = transaction.objectStore('assessments');

      const assessment: OfflineAssessment = {
        id,
        data,
        timestamp: Date.now(),
        synced: false
      };

      const request = store.put(assessment);

      request.onsuccess = () => {
        // Assessment saved offline (ID logged separately for privacy)
        resolve();
      };

      request.onerror = () => {
        console.error('Failed to save assessment offline:', request.error);
        reject(request.error);
      };
    });
  }

  async savePatient(id: string, data: any): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['patients'], 'readwrite');
      const store = transaction.objectStore('patients');

      const patient: OfflinePatient = {
        id,
        data,
        timestamp: Date.now(),
        synced: false
      };

      const request = store.put(patient);

      request.onsuccess = () => {
        // Patient saved offline (ID logged separately for privacy)
        resolve();
      };

      request.onerror = () => {
        console.error('Failed to save patient offline:', request.error);
        reject(request.error);
      };
    });
  }

  async getUnsyncedAssessments(): Promise<OfflineAssessment[]> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['assessments'], 'readonly');
      const store = transaction.objectStore('assessments');
      const index = store.index('synced');

      const request = index.getAll(IDBKeyRange.only(false));

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  async markAssessmentSynced(id: string): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['assessments'], 'readwrite');
      const store = transaction.objectStore('assessments');

      const getRequest = store.get(id);

      getRequest.onsuccess = () => {
        const assessment = getRequest.result;
        if (assessment) {
          assessment.synced = true;
          const putRequest = store.put(assessment);

          putRequest.onsuccess = () => resolve();
          putRequest.onerror = () => reject(putRequest.error);
        } else {
          resolve(); // Assessment doesn't exist, consider it synced
        }
      };

      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  async saveAppState(key: string, value: any): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['appState'], 'readwrite');
      const store = transaction.objectStore('appState');

      const request = store.put({ key, value, timestamp: Date.now() });

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getAppState(key: string): Promise<any> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['appState'], 'readonly');
      const store = transaction.objectStore('appState');

      const request = store.get(key);

      request.onsuccess = () => {
        const result = request.result;
        resolve(result ? result.value : null);
      };

      request.onerror = () => reject(request.error);
    });
  }

  async clearAllData(): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['assessments', 'patients', 'appState'], 'readwrite');
      let completed = 0;
      const totalStores = 3;

      ['assessments', 'patients', 'appState'].forEach(storeName => {
        const store = transaction.objectStore(storeName);
        const request = store.clear();

        request.onsuccess = () => {
          completed++;
          if (completed === totalStores) {
            // All patient data cleared for privacy
            resolve();
          }
        };

        request.onerror = () => reject(request.error);
      });
    });
  }

  async clearSyncedData(): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['assessments', 'patients'], 'readwrite');
      let completed = 0;
      const totalStores = 2;

      ['assessments', 'patients'].forEach(storeName => {
        const store = transaction.objectStore(storeName);
        const index = store.index('synced');
        const request = index.openCursor(IDBKeyRange.only(true));

        request.onsuccess = (event) => {
          const cursor = (event.target as IDBRequest).result;
          if (cursor) {
            cursor.delete();
            cursor.continue();
          } else {
            completed++;
            if (completed === totalStores) {
              // Silent cleanup for privacy
              resolve();
            }
          }
        };

        request.onerror = () => reject(request.error);
      });
    });
  }
}

export const offlineStorage = new OfflineStorage();

// Network status utilities
export function isOnline(): boolean {
  return navigator.onLine;
}

export function onNetworkChange(callback: (online: boolean) => void): () => void {
  const handleOnline = () => callback(true);
  const handleOffline = () => callback(false);

  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);

  return () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };
}

// Service Worker registration and management
export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      console.log('Service Worker registered successfully:', registration);

      // Handle service worker updates
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New service worker is ready, show update prompt
              if (confirm('New version available. Update now?')) {
                newWorker.postMessage({ type: 'SKIP_WAITING' });
                window.location.reload();
              }
            }
          });
        }
      });

      return registration;
    } catch (error) {
      console.error('Service Worker registration failed:', error);
      return null;
    }
  }
  return null;
}

// Force refresh cache and reload app
export async function forceAppUpdate(): Promise<void> {
  try {
    // Clear all caches
    if ('caches' in window) {
      const cacheNames = await caches.keys();
      await Promise.all(cacheNames.map(name => caches.delete(name)));
      console.log('All caches cleared for force update');
    }

    // Unregister current service worker
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map(registration => registration.unregister()));
      console.log('Service worker unregistered for force update');
    }

    // Clear local storage and session storage (except essential data)
    sessionStorage.clear();
    
    // Force hard reload with cache bypass
    window.location.reload();
  } catch (error) {
    console.error('Force update failed:', error);
    // Fallback to simple reload
    window.location.reload();
  }
}

// Check for app updates manually
export async function checkForUpdates(): Promise<boolean> {
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) {
        await registration.update();
        return registration.waiting !== null;
      }
    } catch (error) {
      console.error('Update check failed:', error);
    }
  }
  return false;
}

// Clear only app cache (keep offline data)
export async function clearAppCache(): Promise<void> {
  try {
    if ('caches' in window) {
      const cacheNames = await caches.keys();
      // Only delete specific app caches, keep others
      const appCacheNames = cacheNames.filter(name => 
        name.includes('medrespond') || name.includes('static') || name.includes('dynamic')
      );
      await Promise.all(appCacheNames.map(name => caches.delete(name)));
      console.log('App caches cleared');
    }
  } catch (error) {
    console.error('Failed to clear app cache:', error);
  }
}

// Background sync for offline data
export async function requestBackgroundSync(tag: string): Promise<void> {
  if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
    try {
      const registration = await navigator.serviceWorker.ready;
      // @ts-ignore - sync API may not be fully typed
      await registration.sync.register(tag);
      console.log('Background sync registered:', tag);
    } catch (error) {
      console.error('Background sync registration failed:', error);
    }
  }
}