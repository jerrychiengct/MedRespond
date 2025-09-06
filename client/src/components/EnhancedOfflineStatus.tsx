import { useState, useEffect } from 'react';
import { Wifi, WifiOff, CloudOff, Cloud, AlertTriangle, CheckCircle, Loader2 } from 'lucide-react';
import { isOnline, onNetworkChange, offlineStorage } from '@/lib/offline-storage';
import { Button } from '@/components/ui/button';
import TouchFeedback from './TouchFeedback';

interface OfflineData {
  assessments: number;
  patients: number;
  lastSync?: Date;
}

export default function EnhancedOfflineStatus() {
  const [online, setOnline] = useState(isOnline());
  const [showStatus, setShowStatus] = useState(false);
  const [offlineData, setOfflineData] = useState<OfflineData>({ assessments: 0, patients: 0 });
  const [syncing, setSyncing] = useState(false);
  const [lastSyncAttempt, setLastSyncAttempt] = useState<Date | null>(null);

  useEffect(() => {
    const cleanup = onNetworkChange((isOnline) => {
      setOnline(isOnline);
      setShowStatus(true);
      
      if (isOnline) {
        // Auto-sync when coming back online
        handleSync();
      }
      
      // Hide status after 3 seconds for online, keep visible for offline
      setTimeout(() => {
        if (isOnline) setShowStatus(false);
      }, 3000);
    });

    return cleanup;
  }, []);

  useEffect(() => {
    // Show status briefly on mount if offline
    if (!online) {
      setShowStatus(true);
    }
    
    // Load offline data count
    loadOfflineDataCount();
  }, [online]);

  const loadOfflineDataCount = async () => {
    try {
      const assessments = await offlineStorage.getUnsyncedAssessments();
      // For now, we'll estimate patients from assessments
      setOfflineData({
        assessments: assessments.length,
        patients: assessments.length, // Simplified - each assessment likely has a patient
        lastSync: lastSyncAttempt || undefined
      });
    } catch (error) {
      console.error('Failed to load offline data count:', error);
    }
  };

  const handleSync = async () => {
    if (!online || syncing) return;
    
    setSyncing(true);
    setLastSyncAttempt(new Date());
    
    try {
      // Get unsynced data
      const unsyncedAssessments = await offlineStorage.getUnsyncedAssessments();
      
      // Simulate sync process (replace with actual API calls)
      for (const assessment of unsyncedAssessments) {
        try {
          // Simulate API call delay
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Mark as synced (in a real app, this would happen after successful API call)
          await offlineStorage.markAssessmentSynced(assessment.id);
        } catch (error) {
          console.error('Failed to sync assessment:', assessment.id, error);
        }
      }
      
      // Refresh offline data count
      await loadOfflineDataCount();
      
    } catch (error) {
      console.error('Sync failed:', error);
    } finally {
      setSyncing(false);
    }
  };

  // Main status indicator that's always visible when offline
  const StatusIndicator = () => (
    <div className={`fixed top-20 right-4 z-40 flex items-center space-x-2 px-3 py-2 rounded-lg shadow-lg transition-all duration-300 ${
      online 
        ? 'bg-green-500 text-white' 
        : 'bg-red-500 text-white'
    } ${showStatus || !online ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      {online ? (
        <>
          <Cloud className="h-4 w-4" />
          <span className="text-sm font-medium">Online</span>
          {syncing && <Loader2 className="h-3 w-3 animate-spin" />}
        </>
      ) : (
        <>
          <CloudOff className="h-4 w-4" />
          <span className="text-sm font-medium">Offline Mode</span>
        </>
      )}
    </div>
  );

  // Detailed offline panel
  const OfflinePanel = () => {
    if (online && offlineData.assessments === 0) return null;
    
    return (
      <div className="fixed bottom-20 left-4 right-4 z-40 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-4 transition-all duration-300">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            {online ? (
              <CheckCircle className="h-5 w-5 text-green-500" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
            )}
            <h3 className="font-medium text-gray-900 dark:text-gray-100">
              {online ? 'Sync Available' : 'Offline Data'}
            </h3>
          </div>
        </div>
        
        <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
          {offlineData.assessments > 0 && (
            <div>📋 {offlineData.assessments} unsaved assessments</div>
          )}
          {lastSyncAttempt && (
            <div>🔄 Last sync: {lastSyncAttempt.toLocaleTimeString()}</div>
          )}
        </div>
        
        {online && offlineData.assessments > 0 && (
          <TouchFeedback hapticType="medium" className="mt-3">
            <Button 
              onClick={handleSync} 
              disabled={syncing} 
              className="w-full"
              data-testid="sync-offline-data-button"
            >
              {syncing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Syncing...
                </>
              ) : (
                'Sync Now'
              )}
            </Button>
          </TouchFeedback>
        )}
      </div>
    );
  };

  return (
    <>
      <StatusIndicator />
      <OfflinePanel />
    </>
  );
}

// Simple connection indicator for headers/status bars
export function ConnectionIndicator() {
  const [online, setOnline] = useState(isOnline());

  useEffect(() => {
    const cleanup = onNetworkChange(setOnline);
    return cleanup;
  }, []);

  return (
    <div className="flex items-center space-x-1" data-testid="connection-indicator">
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