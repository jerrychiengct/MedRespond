import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { registerServiceWorker, offlineStorage } from './lib/offline-storage';

// Initialize offline storage and service worker (non-blocking)
const initializeApp = async () => {
  try {
    // Initialize offline storage
    await offlineStorage.init();
    console.log('Offline storage initialized');
    
    // Register service worker for PWA functionality
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        console.log('Service worker registered successfully:', registration.scope);
      } catch (error) {
        console.log('Service worker registration failed:', error);
        // Not critical, continue
      }
    }
    
    // Additional PWA setup
    console.log('PWA features initialized');
  } catch (error) {
    console.error('Failed to initialize offline features:', error);
    // Continue anyway - don't block app startup
  }
};

// Render app immediately, initialize offline features in background
const rootElement = document.getElementById("root");
if (rootElement) {
  createRoot(rootElement).render(<App />);
  
  // Initialize offline features after app renders
  initializeApp();
} else {
  console.error('Root element not found');
}
