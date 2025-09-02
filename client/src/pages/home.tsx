import { useState } from 'react';
import EmergencyMode from '@/components/EmergencyMode';
import PatientAssessment from '@/components/PatientAssessment';
import ClinicalCalculators from '@/components/ClinicalCalculators';
import PreHospitalCareNotes from '@/components/PreHospitalCareNotes';
import About from '@/components/About';
import InstallPrompt from '@/components/InstallPrompt';
import { ConnectionIndicator } from '@/components/NetworkStatus';

import { Button } from '@/components/ui/button';
import { Save } from 'lucide-react';
import logoUrl from '@assets/Untitled design_20250902_213553_0000_1756820176188.png';

type TabType = 'emergency' | 'assessment-report' | 'calculators' | 'care-notes' | 'about';

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('emergency');
  const [currentPatientId, setCurrentPatientId] = useState<string | null>(null);
  const [currentAssessmentId, setCurrentAssessmentId] = useState<string | null>(null);

  const tabs = [
    {
      id: 'emergency' as const,
      label: 'Emergency Mode',
      icon: 'local_hospital',
    },
    {
      id: 'assessment-report' as const,
      label: 'Full Assessment',
      icon: 'assignment',
    },
    {
      id: 'calculators' as const,
      label: 'Calculators', 
      icon: 'calculate',
    },
    {
      id: 'care-notes' as const,
      label: 'Care Notes',
      icon: 'note_add',
    },
    {
      id: 'about' as const,
      label: 'About',
      icon: 'info',
    },
  ];

  const handleSaveData = () => {
    // Auto-save functionality will be handled by individual components
    console.log('Auto-save triggered');
  };

  return (
    <div className="bg-gray-50 min-h-screen font-sans touch-form safe-area-top safe-area-bottom">
      {/* App Header */}
      <header className="bg-medical-blue text-white elevation-4 sticky top-0 z-50 safe-area-top">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <img 
                src={logoUrl} 
                alt="MedRespond Logo" 
                className="h-10 w-auto object-contain bg-white rounded px-2 py-1"
              />
              <div>
                <h1 className="text-lg font-medium">MedRespond</h1>
                <p className="text-blue-100 text-sm">Pre-Hospital Emergency Response</p>
              </div>
            </div>
            <ConnectionIndicator />
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <nav className="bg-white elevation-2 sticky top-16 z-40">
        <div className="flex overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`flex-shrink-0 px-4 py-4 text-xs font-medium flex items-center space-x-2 ${
                activeTab === tab.id
                  ? (tab.id === 'emergency' ? 'tab-active text-red-600 border-b-2 border-red-600' : 'tab-active text-medical-blue border-b-2 border-medical-blue')
                  : (tab.id === 'emergency' ? 'text-red-600 hover:text-red-700' : 'text-gray-600 hover:text-medical-blue')
              }`}
              onClick={() => setActiveTab(tab.id)}
              data-testid={`tab-${tab.id}`}
            >
              <span className="material-icons text-sm">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Tab Content */}
      <div className="p-4 pb-24">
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

      {/* Floating Action Button */}
      <Button
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full elevation-8 bg-medical-blue hover:bg-blue-700 z-50 safe-area-bottom"
        onClick={handleSaveData}
        data-testid="fab-save"
      >
        <Save className="h-6 w-6" />
      </Button>

      {/* PWA Install Prompt */}
      <InstallPrompt />
    </div>
  );
}
