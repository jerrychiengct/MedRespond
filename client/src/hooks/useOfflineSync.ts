import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { offlineStorage, isOnline, onNetworkChange, requestBackgroundSync } from '@/lib/offline-storage';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface OfflineData {
  id: string;
  type: 'assessment' | 'patient';
  data: any;
  timestamp: number;
}

export function useOfflineSync() {
  const [isOffline, setIsOffline] = useState(!isOnline());
  const [pendingSync, setPendingSync] = useState<OfflineData[]>([]);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Monitor network status
  useEffect(() => {
    const cleanup = onNetworkChange((online) => {
      setIsOffline(!online);
      
      if (online) {
        // When coming back online, attempt to sync
        syncPendingData();
        toast({
          title: 'Back Online',
          description: 'Syncing offline data...',
        });
      } else {
        toast({
          title: 'Offline Mode',
          description: 'Data will be saved locally and synced when connection is restored.',
          variant: 'default',
        });
      }
    });

    return cleanup;
  }, []);

  // Sync mutation
  const syncMutation = useMutation({
    mutationFn: async (data: OfflineData) => {
      const endpoint = data.type === 'assessment' ? '/api/assessments' : '/api/patients';
      return apiRequest('POST', endpoint, data.data);
    },
    onSuccess: (_, variables) => {
      // Mark as synced in offline storage
      if (variables.type === 'assessment') {
        offlineStorage.markAssessmentSynced(variables.id);
      }
      
      // Invalidate relevant queries
      queryClient.invalidateQueries({ 
        queryKey: ['/api', variables.type === 'assessment' ? 'assessments' : 'patients'] 
      });
    },
    onError: (error, variables) => {
      console.error('Sync failed for:', variables.id, error);
      toast({
        title: 'Sync Failed',
        description: `Failed to sync ${variables.type}. Will retry later.`,
        variant: 'destructive',
      });
    },
  });

  // Function to sync pending data
  const syncPendingData = async () => {
    try {
      const unsynced = await offlineStorage.getUnsyncedAssessments();
      setPendingSync(unsynced.map(item => ({
        id: item.id,
        type: 'assessment' as const,
        data: item.data,
        timestamp: item.timestamp
      })));

      // Sync each item
      for (const item of unsynced) {
        if (isOnline()) {
          syncMutation.mutate({
            id: item.id,
            type: 'assessment' as const,
            data: item.data,
            timestamp: item.timestamp
          });
        }
      }

      // Register background sync
      await requestBackgroundSync('sync-assessments');
    } catch (error) {
      console.error('Failed to sync pending data:', error);
    }
  };

  // Save data offline when network is unavailable
  const saveOffline = async (type: 'assessment' | 'patient', id: string, data: any) => {
    try {
      if (type === 'assessment') {
        await offlineStorage.saveAssessment(id, data);
      } else {
        await offlineStorage.savePatient(id, data);
      }

      toast({
        title: 'Saved Offline',
        description: 'Data saved locally. Will sync when connection is restored.',
      });

      // Add to pending sync list
      setPendingSync(prev => [...prev, { id, type, data, timestamp: Date.now() }]);
    } catch (error) {
      console.error('Failed to save offline:', error);
      toast({
        title: 'Save Failed',
        description: 'Failed to save data offline.',
        variant: 'destructive',
      });
    }
  };

  // Enhanced API request that handles offline scenarios
  const offlineAwareRequest = async (
    method: string,
    url: string,
    data?: any,
    options?: { saveOfflineAs?: { type: 'assessment' | 'patient'; id: string } }
  ) => {
    if (!isOnline() && options?.saveOfflineAs) {
      // Save offline instead of making request
      await saveOffline(options.saveOfflineAs.type, options.saveOfflineAs.id, data);
      return { offline: true, id: options.saveOfflineAs.id };
    }

    try {
      return await apiRequest(method, url, data);
    } catch (error) {
      // If request fails and we can save offline
      if (options?.saveOfflineAs) {
        await saveOffline(options.saveOfflineAs.type, options.saveOfflineAs.id, data);
        return { offline: true, id: options.saveOfflineAs.id };
      }
      throw error;
    }
  };

  return {
    isOffline,
    pendingSync: pendingSync.length,
    syncPendingData,
    saveOffline,
    offlineAwareRequest,
    isSyncing: syncMutation.isPending,
  };
}

// Hook for offline-aware mutations
export function useOfflineAwareMutation<TData = unknown, TVariables = unknown>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: {
    onSuccess?: (data: TData, variables: TVariables) => void;
    onError?: (error: Error, variables: TVariables) => void;
    offlineConfig?: {
      getOfflineId: (variables: TVariables) => string;
      getOfflineType: (variables: TVariables) => 'assessment' | 'patient';
      getOfflineData: (variables: TVariables) => any;
    };
  }
) {
  const { offlineAwareRequest } = useOfflineSync();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (variables: TVariables) => {
      if (!isOnline() && options?.offlineConfig) {
        const { getOfflineId, getOfflineType, getOfflineData } = options.offlineConfig;
        
        await offlineStorage.saveAssessment(
          getOfflineId(variables),
          getOfflineData(variables)
        );

        toast({
          title: 'Saved Offline',
          description: 'Data will sync when connection is restored.',
        });

        return { offline: true } as TData;
      }

      return mutationFn(variables);
    },
    onSuccess: options?.onSuccess,
    onError: options?.onError,
  });
}