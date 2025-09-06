import { useState } from 'react';
import { forceAppUpdate, clearAppCache } from '@/lib/offline-storage';
import { useToast } from '@/hooks/use-toast';

export default function UpdateButton() {
  const [isUpdating, setIsUpdating] = useState(false);
  const { toast } = useToast();

  const handleForceUpdate = async () => {
    if (isUpdating) return;

    const confirmed = confirm(
      'This will refresh the app to get the latest version. Any unsaved data may be lost. Continue?'
    );

    if (!confirmed) return;

    setIsUpdating(true);
    
    try {
      toast({
        title: "Updating App",
        description: "Clearing cache and reloading...",
      });

      // Force update with cache clearing
      await forceAppUpdate();
    } catch (error) {
      console.error('Update failed:', error);
      toast({
        title: "Update Failed",
        description: "Could not update app. Please refresh manually.",
        variant: "destructive",
      });
      setIsUpdating(false);
    }
  };

  const handleClearCache = async () => {
    try {
      await clearAppCache();
      toast({
        title: "Cache Cleared",
        description: "App cache has been cleared. Refresh to see changes.",
      });
    } catch (error) {
      console.error('Cache clear failed:', error);
      toast({
        title: "Cache Clear Failed",
        description: "Could not clear cache.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="relative">
      <button
        onClick={handleForceUpdate}
        disabled={isUpdating}
        className={`
          flex items-center justify-center
          w-9 h-9 rounded-lg
          text-white hover:bg-white hover:bg-opacity-20
          transition-all duration-200
          ${isUpdating ? 'opacity-50 cursor-not-allowed' : 'active:scale-95'}
        `}
        title="Force app update"
        data-testid="button-force-update"
      >
        <span className={`material-icons text-lg ${isUpdating ? 'animate-spin' : ''}`}>
          {isUpdating ? 'sync' : 'refresh'}
        </span>
      </button>

      {/* Long press for cache clear only */}
      <button
        onClick={handleClearCache}
        className="absolute top-full left-0 mt-1 
                   text-xs text-blue-200 hover:text-white
                   transition-colors duration-200
                   whitespace-nowrap"
        title="Clear app cache only"
        data-testid="button-clear-cache"
      >
        Clear Cache
      </button>
    </div>
  );
}