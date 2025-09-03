import { useState, useEffect } from 'react';
import { Download, Smartphone, Share, Plus, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const { toast } = useToast();
  const [canInstall, setCanInstall] = useState(false);

  useEffect(() => {
    // Check if running in standalone mode (already installed)
    const standalone = window.matchMedia('(display-mode: standalone)').matches ||
                      (window.navigator as any).standalone === true;
    setIsStandalone(standalone);

    // Check if iOS
    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    setIsIOS(iOS);

    console.log('PWA Install Button initialized:', { standalone, iOS });

    // Listen for the beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      console.log('beforeinstallprompt event fired');
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setCanInstall(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Set initial install capability
    setTimeout(() => {
      setCanInstall(iOS || deferredPrompt !== null);
    }, 1000);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstall = async () => {
    console.log('Install button clicked', { deferredPrompt, isIOS, isStandalone });
    
    if (deferredPrompt) {
      try {
        console.log('Using native install prompt');
        await deferredPrompt.prompt();
        const choiceResult = await deferredPrompt.userChoice;
        
        console.log('Install choice:', choiceResult.outcome);
        if (choiceResult.outcome === 'accepted') {
          toast({
            title: "App Installing",
            description: "MedRespond is being installed to your device.",
          });
        }
        
        setDeferredPrompt(null);
      } catch (error) {
        console.error('Install prompt failed:', error);
        toast({
          title: "Install Failed", 
          description: "Unable to install the app. Please try again later.",
          variant: "destructive",
        });
      }
    } else if (isIOS) {
      console.log('Showing iOS instructions');
      setShowInstructions(true);
    } else {
      console.log('Install not available');
      toast({
        title: "Install Not Available",
        description: "App installation is not available on this device.",
        variant: "destructive",
      });
    }
  };

  // Don't show if already installed
  if (isStandalone) {
    return null;
  }

  return (
    <>
      <Button
        variant="outline" 
        size="sm"
        onClick={handleInstall}
        disabled={!canInstall}
        className="flex items-center space-x-2 bg-blue-50 hover:bg-blue-100 border-blue-200 text-blue-700"
        data-testid="button-pwa-install"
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
              Add this app to your home screen for quick access and offline use.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <Share className="h-8 w-8 text-blue-600" />
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <div className="flex items-center justify-center w-6 h-6 bg-blue-100 rounded-full text-xs font-medium text-blue-600 flex-shrink-0 mt-0.5">
                  1
                </div>
                <div>
                  <p className="text-sm font-medium">Tap the Share button</p>
                  <div className="flex items-center space-x-1 mt-1">
                    <Square className="h-4 w-4 text-gray-400" />
                    <Share className="h-3 w-3 text-gray-400" />
                    <span className="text-xs text-gray-500">at the bottom of Safari</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="flex items-center justify-center w-6 h-6 bg-blue-100 rounded-full text-xs font-medium text-blue-600 flex-shrink-0 mt-0.5">
                  2
                </div>
                <div>
                  <p className="text-sm font-medium">Select "Add to Home Screen"</p>
                  <div className="flex items-center space-x-1 mt-1">
                    <Plus className="h-3 w-3 text-gray-400" />
                    <span className="text-xs text-gray-500">Scroll down if needed</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="flex items-center justify-center w-6 h-6 bg-blue-100 rounded-full text-xs font-medium text-blue-600 flex-shrink-0 mt-0.5">
                  3
                </div>
                <div>
                  <p className="text-sm font-medium">Tap "Add" to confirm</p>
                  <p className="text-xs text-gray-500 mt-1">The app will appear on your home screen</p>
                </div>
              </div>
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-xs text-blue-700">
                <strong>Benefits:</strong> Faster access, offline functionality, and better performance for emergency situations.
              </p>
            </div>
          </div>
          
          <div className="flex justify-end">
            <Button onClick={() => setShowInstructions(false)}>
              Got it!
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}