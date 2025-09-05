import { useState, useCallback } from 'react';
import EmergencyMode from '@/components/EmergencyMode';
import PatientAssessment from '@/components/PatientAssessment';
import ClinicalCalculators from '@/components/ClinicalCalculators';
import PreHospitalCareNotes from '@/components/PreHospitalCareNotes';
import About from '@/components/About';
import InstallPrompt from '@/components/InstallPrompt';
import PWAInstallButton from '@/components/PWAInstallButton';
import { ConnectionIndicator } from '@/components/NetworkStatus';
import { usePrivacyCleanup } from '@/hooks/usePrivacyCleanup';
import { usePerformanceOptimization } from '@/hooks/usePerformanceOptimization';

import { Button } from '@/components/ui/button';
import { Save, Download, CheckCircle } from 'lucide-react';
import { generateMedicalReportPDF, createAutoSaveFilename, type MedicalReportData } from '@/utils/pdfGenerator';
import { useQuery } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import type { Patient, Assessment, CalculatorResult } from '@shared/schema';


type TabType = 'emergency' | 'assessment-report' | 'calculators' | 'care-notes' | 'about';

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('emergency');
  const [currentPatientId, setCurrentPatientId] = useState<string | null>(null);
  const [currentAssessmentId, setCurrentAssessmentId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  // Enable performance optimizations
  const { debounce, throttle } = usePerformanceOptimization();
  
  // Re-enable privacy cleanup (now safe)
  usePrivacyCleanup();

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

  // Fetch current patient data
  const { data: currentPatient } = useQuery<Patient>({
    queryKey: ['/api/patients', currentPatientId],
    enabled: !!currentPatientId,
  });

  // Fetch current assessment data
  const { data: currentAssessment } = useQuery<Assessment>({
    queryKey: ['/api/assessments', currentAssessmentId],
    enabled: !!currentAssessmentId,
  });

  // Fetch calculator results for current assessment
  const { data: calculatorResults } = useQuery<CalculatorResult[]>({
    queryKey: ['/api/calculator-results', currentAssessmentId],
    enabled: !!currentAssessmentId,
  });

  const handleSaveData = useCallback(async () => {
    try {
      setIsSaving(true);
      
      // Check if we have data to save
      if (!currentAssessment && !currentPatient) {
        toast({
          title: 'No Data to Save',
          description: 'Please complete an assessment before generating a report.',
          variant: 'default',
        });
        return;
      }

      // Prepare data for PDF generation
      const reportData: MedicalReportData = {
        patient: currentPatient,
        assessment: currentAssessment,
        calculatorResults: calculatorResults || [],
        timestamp: new Date().toISOString(),
      };

      // Generate and download PDF
      const filename = createAutoSaveFilename(currentAssessment);
      generateMedicalReportPDF(reportData, filename);

      // Show success message
      toast({
        title: 'Report Generated',
        description: `Medical report saved as ${filename}`,
        variant: 'default',
      });

      // Brief visual feedback
      setTimeout(() => setIsSaving(false), 1000);
    } catch (error) {
      console.error('Failed to generate PDF:', error);
      toast({
        title: 'Export Failed',
        description: 'Failed to generate PDF report. Please try again.',
        variant: 'destructive',
      });
      setIsSaving(false);
    }
  }, [currentPatient, currentAssessment, calculatorResults, toast]);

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
                <PWAInstallButton />
                <ConnectionIndicator />
              </div>
            </div>
          </div>
        </header>

        {/* Tab Navigation */}
        <nav className="bg-white elevation-2 border-t border-gray-200">
          <div className="flex overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`flex-shrink-0 px-4 py-4 text-xs font-medium flex items-center space-x-2 tab-item ${
                activeTab === tab.id
                  ? (tab.id === 'emergency' ? 'active text-red-600' : 'active text-medical-blue')
                  : (tab.id === 'emergency' ? 'text-red-600' : 'text-gray-600')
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

      {/* Floating Action Button - PDF Export */}
      <Button
        className={`fixed bottom-6 right-6 w-14 h-14 rounded-full elevation-8 z-40 btn-medical transition-all duration-200 ${
          isSaving 
            ? 'bg-green-600 hover:bg-green-700' 
            : 'bg-medical-blue hover:bg-blue-700'
        }`}
        style={{ bottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}
        onClick={handleSaveData}
        disabled={isSaving}
        data-testid="fab-save-pdf"
      >
        {isSaving ? (
          <CheckCircle className="h-6 w-6" />
        ) : (
          <Download className="h-6 w-6" />
        )}
      </Button>

      {/* PWA Install Prompt */}
      <InstallPrompt />
    </div>
  );
}
