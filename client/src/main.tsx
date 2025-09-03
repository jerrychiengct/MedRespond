import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { registerServiceWorker, offlineStorage } from './lib/offline-storage';

// Initialize offline storage and service worker (non-blocking)
const initializeApp = async () => {
  try {
    await offlineStorage.init();
    console.log('Offline storage initialized');
    
    await registerServiceWorker();
    console.log('Service worker registered');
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
