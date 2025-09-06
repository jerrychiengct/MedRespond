import { useState, useCallback, useEffect } from 'react';
import EmergencyMode from '@/components/EmergencyMode';
import PatientAssessment from '@/components/PatientAssessment';
import ClinicalCalculators from '@/components/ClinicalCalculators';
import PreHospitalCareNotes from '@/components/PreHospitalCareNotes';
import About from '@/components/About';
import InstallPrompt from '@/components/InstallPrompt';
import PWAInstallButton from '@/components/PWAInstallButton';
import UpdateButton from '@/components/UpdateButton';
import EnhancedOfflineStatus, { ConnectionIndicator } from '@/components/EnhancedOfflineStatus';
import TouchFeedback from '@/components/TouchFeedback';
import { usePrivacyCleanup } from '@/hooks/usePrivacyCleanup';
import { usePerformanceOptimization } from '@/hooks/usePerformanceOptimization';
import { useTabSwipe } from '@/hooks/useSwipeGestures';
import { initializeMobileOptimizations, wakeLockManager } from '@/lib/mobile-utils';



type TabType = 'emergency' | 'assessment-report' | 'calculators' | 'care-notes' | 'about';

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('emergency');
  const [currentPatientId, setCurrentPatientId] = useState<string | null>(null);
  const [currentAssessmentId, setCurrentAssessmentId] = useState<string | null>(null);

  // Enable performance optimizations
  const { debounce, throttle } = usePerformanceOptimization();
  
  // Re-enable privacy cleanup (now safe)
  usePrivacyCleanup();

  // Initialize mobile optimizations
  useEffect(() => {
    initializeMobileOptimizations();
  }, []);

  // Tab swipe gestures
  const tabs = [
    {
      id: 'emergency' as const,
      label: 'Emergency Mode',
      icon: 'local_hospital',
    },
    {
      id: 'assessment-report' as const,
      label: 'Assessment & Report',
      icon: 'assignment',
    },
    {
      id: 'calculators' as const,
      label: 'Calculators', 
      icon: 'calculate',
    },
    {
      id: 'care-notes' as const,
      label: 'Field Notes',
      icon: 'note_add',
    },
    {
      id: 'about' as const,
      label: 'About',
      icon: 'info',
    },
  ];

  const tabIds = tabs.map(tab => tab.id);
  const { swipeHandlers } = useTabSwipe(tabIds, activeTab, (newTab) => {
    setActiveTab(newTab as TabType);
  });

  // Wake lock for emergency mode
  useEffect(() => {
    if (activeTab === 'emergency') {
      wakeLockManager.requestWakeLock();
    } else {
      wakeLockManager.releaseWakeLock();
    }
    
    return () => {
      wakeLockManager.releaseWakeLock();
    };
  }, [activeTab]);


  return (
    <div className="bg-gray-50 min-h-screen font-sans touch-form">
      {/* Fixed Header Container */}
      <div className="fixed top-0 left-0 right-0 z-50">
        {/* App Header */}
        <header className="bg-medical-blue text-white elevation-4" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
          <div className="px-4 py-3">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-lg font-medium">MedRespond</h1>
                <p className="text-blue-100 text-sm">Pre-Hospital Emergency Response</p>
              </div>
              <div className="flex items-center space-x-2">
                <UpdateButton />
                <PWAInstallButton />
                <ConnectionIndicator />
              </div>
            </div>
          </div>
        </header>

        {/* Tab Navigation */}
        <nav className="bg-white elevation-2 border-t border-gray-200" {...swipeHandlers}>
          <div className="flex overflow-x-auto">
          {tabs.map((tab) => (
            <TouchFeedback
              key={tab.id}
              hapticType={tab.id === 'emergency' ? 'notification' : 'light'}
              onTouch={() => setActiveTab(tab.id)}
              className="flex-shrink-0"
            >
              <button
                className={`px-4 py-4 text-xs font-medium flex items-center space-x-2 tab-item ${
                  activeTab === tab.id
                    ? (tab.id === 'emergency' ? 'active text-red-600' : 'active text-medical-blue')
                    : (tab.id === 'emergency' ? 'text-red-600' : 'text-gray-600')
                }`}
                data-testid={`tab-${tab.id}`}
              >
                <span className="material-icons text-sm">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            </TouchFeedback>
          ))}
          </div>
        </nav>
      </div>

      {/* Tab Content with proper top margin */}
      <div className="p-4 pb-24" style={{ 
        marginTop: 'calc(140px + env(safe-area-inset-top))',
        paddingBottom: 'calc(6rem + env(safe-area-inset-bottom))'
      }}>
        {activeTab === 'emergency' && (
          <EmergencyMode />
        )}
        {activeTab === 'assessment-report' && (
          <PatientAssessment 
            onPatientCreated={setCurrentPatientId}
            onAssessmentCreated={setCurrentAssessmentId}
          />
        )}
        {activeTab === 'calculators' && (
          <ClinicalCalculators 
            assessmentId={currentAssessmentId}
          />
        )}
        {activeTab === 'care-notes' && (
          <PreHospitalCareNotes 
            assessmentId={currentAssessmentId}
          />
        )}
        {activeTab === 'about' && (
          <About />
        )}
      </div>


      {/* Enhanced Offline Status */}
      <EnhancedOfflineStatus />
      
      {/* PWA Install Prompt */}
      <InstallPrompt />
    </div>
  );
}
