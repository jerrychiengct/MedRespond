import { useState, useEffect } from 'react';
import { Download, Smartphone, Share, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export default function PWAInstallButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstructions, setShowInstructions] = useState(false);
  const { toast } = useToast();

  // Device detection
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || 
                      (window.navigator as any).standalone === true;
  const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  const isChrome = /Chrome/.test(navigator.userAgent) && /Google Inc/.test(navigator.vendor);

  useEffect(() => {
    // Listen for the beforeinstallprompt event (Chrome/Edge)
    const handleBeforeInstallPrompt = (e: Event) => {
      console.log('PWA: beforeinstallprompt event detected');
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    console.log('PWA Install Button initialized:', {
      isIOS,
      isStandalone,
      isSafari,
      isChrome,
      userAgent: navigator.userAgent
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstall = async () => {
    console.log('PWA: Install button clicked', {
      hasPrompt: !!deferredPrompt,
      isIOS,
      isStandalone,
      isSafari,
      isChrome
    });

    // If we have a native install prompt (Chrome/Edge), use it
    if (deferredPrompt) {
      try {
        console.log('PWA: Using native install prompt');
        await deferredPrompt.prompt();
        const choiceResult = await deferredPrompt.userChoice;
        
        if (choiceResult.outcome === 'accepted') {
          toast({
            title: "Installing App",
            description: "MedRespond is being installed to your device.",
          });
          setDeferredPrompt(null);
        } else {
          console.log('PWA: User dismissed install prompt');
        }
      } catch (error) {
        console.error('PWA: Install prompt failed:', error);
        showManualInstructions();
      }
    } else {
      // No native prompt available, show manual instructions
      showManualInstructions();
    }
  };

  const showManualInstructions = () => {
    if (isIOS) {
      console.log('PWA: Showing iOS Safari instructions');
      setShowInstructions(true);
    } else {
      console.log('PWA: Showing general manual install instructions');
      toast({
        title: "Manual Installation",
        description: "Look for 'Add to Home Screen' or 'Install App' in your browser menu",
        duration: 5000,
      });
    }
  };

  // Don't show if already installed
  if (isStandalone) {
    console.log('PWA: App already installed, hiding button');
    return null;
  }

  return (
    <>
      <Button
        variant="outline" 
        size="sm"
        onClick={handleInstall}
        className="flex items-center space-x-2 bg-blue-50 hover:bg-blue-100 border-blue-200 text-blue-700 pwa-pulse"
        data-testid="button-pwa-install"
        title="Install MedRespond app to your device"
      >
        <Download className="h-4 w-4" />
        <span className="hidden sm:inline">Install App</span>
        <span className="sm:hidden">Install</span>
      </Button>

      {/* iOS Installation Instructions Dialog */}
      <Dialog open={showInstructions} onOpenChange={setShowInstructions}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Smartphone className="h-5 w-5 text-blue-600" />
              <span>Install MedRespond</span>
            </DialogTitle>
            <DialogDescription>
              Add this app to your home screen for quick access and offline capabilities.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <Share className="h-8 w-8 text-blue-600" />
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-full text-sm font-medium text-blue-600 flex-shrink-0">
                  1
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">Tap the Share button</p>
                  <p className="text-xs text-gray-500 mt-1">Look for the share icon at the bottom of Safari</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-full text-sm font-medium text-blue-600 flex-shrink-0">
                  2
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">Select "Add to Home Screen"</p>
                  <p className="text-xs text-gray-500 mt-1">Scroll down in the menu if you don't see it</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-full text-sm font-medium text-blue-600 flex-shrink-0">
                  3
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">Tap "Add"</p>
                  <p className="text-xs text-gray-500 mt-1">The app icon will appear on your home screen</p>
                </div>
              </div>
            </div>
            
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="text-xs text-green-700">
                <strong>Benefits:</strong> Instant access, offline functionality, and optimized performance for emergency situations.
              </p>
            </div>
          </div>
          
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setShowInstructions(false)}>
              Cancel
            </Button>
            <Button onClick={() => setShowInstructions(false)}>
              Got it!
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}