import { useState, useEffect } from 'react';
import { Wifi, WifiOff, CloudOff, Cloud } from 'lucide-react';
import { isOnline, onNetworkChange } from '@/lib/offline-storage';

interface NetworkStatusProps {
  className?: string;
}

export default function NetworkStatus({ className = '' }: NetworkStatusProps) {
  const [online, setOnline] = useState(isOnline());
  const [showStatus, setShowStatus] = useState(false);

  useEffect(() => {
    const cleanup = onNetworkChange((isOnline) => {
      setOnline(isOnline);
      setShowStatus(true);
      
      // Hide status after 3 seconds
      setTimeout(() => setShowStatus(false), 3000);
    });

    return cleanup;
  }, []);

  // Show status briefly on mount if offline
  useEffect(() => {
    if (!online) {
      setShowStatus(true);
      setTimeout(() => setShowStatus(false), 5000);
    }
  }, []);

  if (!showStatus && online) return null;

  return (
    <div className={`fixed top-4 right-4 z-50 flex items-center space-x-2 px-3 py-2 rounded-lg shadow-lg transition-all duration-300 ${
      online 
        ? 'bg-green-500 text-white' 
        : 'bg-red-500 text-white'
    } ${className}`}>
      {online ? (
        <>
          <Cloud className="h-4 w-4" />
          <span className="text-sm font-medium">Online</span>
        </>
      ) : (
        <>
          <CloudOff className="h-4 w-4" />
          <span className="text-sm font-medium">Offline Mode</span>
        </>
      )}
    </div>
  );
}

// Connection indicator for status bar
export function ConnectionIndicator() {
  const [online, setOnline] = useState(isOnline());

  useEffect(() => {
    const cleanup = onNetworkChange(setOnline);
    return cleanup;
  }, []);

  return (
    <div className="flex items-center space-x-1">
      {online ? (
        <Wifi className="h-4 w-4 text-green-500" />
      ) : (
        <WifiOff className="h-4 w-4 text-red-500" />
      )}
      <span className={`text-xs ${online ? 'text-green-600' : 'text-red-600'}`}>
        {online ? 'Online' : 'Offline'}
      </span>
    </div>
  );
}