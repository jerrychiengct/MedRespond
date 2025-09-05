import { useEffect } from 'react';

export function usePrivacyCleanup() {
  useEffect(() => {
    // Clean up patient data when app closes/unmounts
    const handleBeforeUnload = () => {
      try {
        // Clear IndexedDB patient and assessment data
        if ('indexedDB' in window) {
          const deleteRequest = indexedDB.deleteDatabase('EMTSAssistDB');
          deleteRequest.onsuccess = () => {
            console.log('Patient data cleared for privacy protection');
          };
        }
        
        // Clear localStorage and sessionStorage
        Object.keys(localStorage).forEach(key => {
          if (key.includes('patient') || key.includes('assessment') || key.includes('medical')) {
            localStorage.removeItem(key);
          }
        });
        
        Object.keys(sessionStorage).forEach(key => {
          if (key.includes('patient') || key.includes('assessment') || key.includes('medical')) {
            sessionStorage.removeItem(key);
          }
        });
        
      } catch (error) {
        // Silent fail to avoid breaking the app
      }
    };

    // Set up automatic data expiry (clear data after 8 hours of inactivity)
    const setupDataExpiry = () => {
      const lastActivity = localStorage.getItem('lastActivity');
      const eightHours = 8 * 60 * 60 * 1000; // 8 hours in milliseconds
      
      if (lastActivity && Date.now() - parseInt(lastActivity) > eightHours) {
        handleBeforeUnload(); // Clear expired data
      }
      
      // Update last activity timestamp
      localStorage.setItem('lastActivity', Date.now().toString());
    };

    setupDataExpiry();
    
    // Listen for page unload events
    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('pagehide', handleBeforeUnload);
    
    // Update activity timestamp on user interaction
    const updateActivity = () => {
      localStorage.setItem('lastActivity', Date.now().toString());
    };
    
    window.addEventListener('click', updateActivity);
    window.addEventListener('keypress', updateActivity);
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('pagehide', handleBeforeUnload);
      window.removeEventListener('click', updateActivity);
      window.removeEventListener('keypress', updateActivity);
      
      // Clear data when component unmounts (tab/app closing)
      handleBeforeUnload();
    };
  }, []);
}