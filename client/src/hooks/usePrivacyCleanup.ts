import { useEffect } from 'react';

export function usePrivacyCleanup() {
  useEffect(() => {
    // TEMPORARILY DISABLED to fix white screen issue
    // Privacy cleanup was too aggressive and clearing essential data
    console.log('Privacy cleanup temporarily disabled');
    
    // TODO: Implement more selective privacy cleanup that doesn't break app initialization
    return () => {
      // Cleanup function placeholder
    };
  }, []);
}