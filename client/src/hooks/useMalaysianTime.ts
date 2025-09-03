import { useState, useEffect } from 'react';

interface MalaysianTimeState {
  time: string;
  date: string;
  isOfficial: boolean;
  lastSync: Date | null;
}

export function useMalaysianTime() {
  const [timeState, setTimeState] = useState<MalaysianTimeState>({
    time: new Date().toLocaleTimeString('en-MY', { hour12: false }),
    date: new Date().toLocaleDateString('en-MY', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }),
    isOfficial: false,
    lastSync: null
  });

  const updateLocalTime = () => {
    const now = new Date();
    setTimeState(prev => ({
      ...prev,
      time: now.toLocaleTimeString('en-MY', { hour12: false }),
      date: now.toLocaleDateString('en-MY', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      })
    }));
  };

  const syncWithSIRIM = async () => {
    try {
      // Try to fetch from SIRIM widget endpoint
      const response = await fetch('https://mst.sirim.my/widget', {
        mode: 'cors',
        headers: {
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        }
      });
      
      if (response.ok) {
        const text = await response.text();
        
        // Extract time from the widget HTML
        const timeMatch = text.match(/(\d{2}:\d{2}:\d{2})/);
        const dateMatch = text.match(/(\w+,\s+\d{1,2}\s+\w+\s+\d{4})/);
        
        if (timeMatch && dateMatch) {
          setTimeState({
            time: timeMatch[1],
            date: dateMatch[1],
            isOfficial: true,
            lastSync: new Date()
          });
          console.log('Time synced with SIRIM MST:', timeMatch[1]);
          return true;
        }
      }
    } catch (error) {
      console.log('SIRIM sync failed, using local time:', error);
    }

    // Fallback to local Malaysian time
    setTimeState(prev => ({
      ...prev,
      isOfficial: false,
      lastSync: null
    }));
    updateLocalTime();
    return false;
  };

  useEffect(() => {
    // Initial sync attempt
    syncWithSIRIM();

    // Update time every second
    const timeInterval = setInterval(() => {
      if (!timeState.isOfficial) {
        updateLocalTime();
      }
    }, 1000);

    // Sync with SIRIM every 10 seconds (same as their official widget)
    const syncInterval = setInterval(() => {
      syncWithSIRIM();
    }, 10000);

    return () => {
      clearInterval(timeInterval);
      clearInterval(syncInterval);
    };
  }, [timeState.isOfficial]);

  return {
    time: timeState.time,
    date: timeState.date,
    isOfficial: timeState.isOfficial,
    lastSync: timeState.lastSync,
    syncNow: syncWithSIRIM
  };
}