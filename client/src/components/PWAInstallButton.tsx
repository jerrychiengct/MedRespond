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
                      (window.navigator as any).standalone === true ||
                      window.matchMedia('(display-mode: fullscreen)').matches;
    setIsStandalone(standalone);

    // Check if iOS
    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    setIsIOS(iOS);

    console.log('PWA Install Button initialized:', { standalone, iOS, userAgent: navigator.userAgent });

    // Always show button initially for iOS or if not standalone
    if (iOS && !standalone) {
      setCanInstall(true);
      console.log('iOS device detected, showing install button');
    }

    // Listen for the beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      console.log('beforeinstallprompt event fired');
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setCanInstall(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // For non-iOS devices, show button regardless to enable manual install
    if (!iOS && !standalone) {
      setTimeout(() => {
        console.log('Non-iOS device, showing install button for manual install');
        setCanInstall(true); // Always show for manual install instructions
      }, 1000);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, [deferredPrompt]);

  const handleInstall = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    console.log('Install button clicked', { 
      deferredPrompt: !!deferredPrompt, 
      isIOS, 
      isStandalone,
      canInstall,
      userAgent: navigator.userAgent 
    });
    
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
        } else {
          console.log('User dismissed install prompt');
        }
        
        setDeferredPrompt(null);
        setCanInstall(false);
      } catch (error) {
        console.error('Install prompt failed:', error);
        // Still show iOS instructions as fallback
        if (isIOS) {
          setShowInstructions(true);
        } else {
          toast({
            title: "Install Error", 
            description: "Please try manually: share menu → Add to Home Screen",
            variant: "destructive",
          });
        }
      }
    } else if (isIOS) {
      console.log('Showing iOS instructions');
      setShowInstructions(true);
    } else {
      console.log('No install method available, showing instructions anyway');
      toast({
        title: "Manual Install",
        description: "Use your browser's menu to 'Add to Home Screen' or 'Install App'",
      });
    }
  };

  // Don't show if already installed
  if (isStandalone) {
    console.log('App already installed, hiding button');
    return null;
  }

  // Always show button for debugging, but indicate state
  const buttonText = canInstall ? 'Install App' : 'Install';
  const buttonColor = canInstall ? 'bg-blue-50 hover:bg-blue-100 border-blue-200 text-blue-700' : 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-700';

  return (
    <>
      <Button
        variant="outline" 
        size="sm"
        onClick={handleInstall}
        className={`flex items-center space-x-2 ${buttonColor}`}
        data-testid="button-pwa-install"
        title={canInstall ? 'Install MedRespond app' : 'Install options available'}
      >
        <Download className="h-4 w-4" />
        <span className="hidden sm:inline">{buttonText}</span>
        <span className="sm:hidden">Install</span>
      </Button>
      
      {/* Debug info for troubleshooting */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed bottom-2 left-2 bg-black text-white text-xs p-2 rounded opacity-50 pointer-events-none">
          PWA: {canInstall ? 'Ready' : 'Waiting'} | iOS: {isIOS ? 'Yes' : 'No'} | Standalone: {isStandalone ? 'Yes' : 'No'}
        </div>
      )}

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