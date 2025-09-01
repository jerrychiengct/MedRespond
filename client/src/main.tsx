import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { registerServiceWorker, offlineStorage } from './lib/offline-storage';

// Initialize offline storage and service worker
const initializeApp = async () => {
  try {
    await offlineStorage.init();
    console.log('Offline storage initialized');
    
    await registerServiceWorker();
    console.log('Service worker registered');
  } catch (error) {
    console.error('Failed to initialize offline features:', error);
  }
};

// Initialize offline features
initializeApp();

createRoot(document.getElementById("root")!).render(<App />);
