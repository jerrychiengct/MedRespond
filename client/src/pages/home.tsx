import { useState } from 'react';
import PatientAssessment from '@/components/PatientAssessment';
import ClinicalCalculators from '@/components/ClinicalCalculators';
import PreHospitalCareNotes from '@/components/PreHospitalCareNotes';
import ATMISTReport from '@/components/ATMISTReport';
import { Button } from '@/components/ui/button';
import { Save, Stethoscope } from 'lucide-react';

type TabType = 'patient-assessment' | 'calculators' | 'care-notes' | 'atmist';

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('patient-assessment');
  const [currentPatientId, setCurrentPatientId] = useState<string | null>(null);
  const [currentAssessmentId, setCurrentAssessmentId] = useState<string | null>(null);

  const tabs = [
    {
      id: 'patient-assessment' as const,
      label: 'Patient Assessment',
      icon: 'assignment',
    },
    {
      id: 'calculators' as const,
      label: 'Clinical Calculators', 
      icon: 'calculate',
    },
    {
      id: 'care-notes' as const,
      label: 'Pre-Hospital Care Notes',
      icon: 'note_add',
    },
    {
      id: 'atmist' as const,
      label: 'ATMIST Report',
      icon: 'description',
    },
  ];

  const handleSaveData = () => {
    // Auto-save functionality will be handled by individual components
    console.log('Auto-save triggered');
  };

  return (
    <div className="bg-gray-50 min-h-screen font-sans">
      {/* App Header */}
      <header className="bg-medical-blue text-white elevation-4 sticky top-0 z-50">
        <div className="px-4 py-4">
          <div className="flex items-center space-x-3">
            <Stethoscope className="text-2xl" />
            <div>
              <h1 className="text-lg font-medium">Malaysian EMTS Assist Tool</h1>
              <p className="text-blue-100 text-sm">Pre-Hospital Emergency Response</p>
            </div>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <nav className="bg-white elevation-2 sticky top-16 z-40">
        <div className="flex overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`flex-shrink-0 px-6 py-4 text-sm font-medium flex items-center space-x-2 ${
                activeTab === tab.id
                  ? 'tab-active text-medical-blue border-b-2 border-medical-blue'
                  : 'text-gray-600 hover:text-medical-blue'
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
        {activeTab === 'patient-assessment' && (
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
        {activeTab === 'atmist' && (
          <ATMISTReport 
            assessmentId={currentAssessmentId}
          />
        )}
      </div>

      {/* Floating Action Button */}
      <Button
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full elevation-8 bg-medical-blue hover:bg-blue-700 z-50"
        onClick={handleSaveData}
        data-testid="fab-save"
      >
        <Save className="h-6 w-6" />
      </Button>
    </div>
  );
}
