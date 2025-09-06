import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Clipboard, Truck, Search, FileText, Heart, Zap, Shield, Activity } from 'lucide-react';
import { Link } from 'wouter';

interface PreHospitalCareNotesProps {
  assessmentId?: string | null;
}

type DashboardType = 'basic-medical' | 'pre-hospital' | null;

// Pre-hospital emergency references data

const preHospitalReferences = [
  {
    id: 1,
    title: "Cardiac Arrest Protocol",
    category: "Emergency",
    icon: Heart,
    content: [
      "1. Check responsiveness and breathing",
      "2. Call for help and get AED/defibrillator", 
      "3. Start CPR: 30 chest compressions, 2 rescue breaths",
      "4. Continue CPR cycles until emergency services arrive",
      "5. Follow AED instructions if available"
    ]
  },
  {
    id: 2,
    title: "Trauma Assessment (ABCDE)",
    category: "Trauma",
    icon: Shield,
    content: [
      "A - Airway (with cervical spine control)",
      "B - Breathing and ventilation",
      "C - Circulation with hemorrhage control", 
      "D - Disability (neurological status)",
      "E - Exposure/Environment (prevent hypothermia)"
    ]
  },
  {
    id: 3,
    title: "SAMPLE History",
    category: "Assessment", 
    icon: Clipboard,
    content: [
      "S - Signs and Symptoms",
      "A - Allergies",
      "M - Medications",
      "P - Past medical history",
      "L - Last oral intake",
      "E - Events leading to incident"
    ]
  },
  {
    id: 4,
    title: "ATMIST Handover Format",
    category: "Communication",
    icon: Zap,
    content: [
      "A - Age and gender",
      "T - Time of incident",
      "M - Mechanism of injury/illness",
      "I - Injuries/Illness found",
      "S - Signs (vital signs and observations)",
      "T - Treatment given"
    ]
  }
];

export default function PreHospitalCareNotes({ assessmentId }: PreHospitalCareNotesProps) {
  const [activeDashboard, setActiveDashboard] = useState<DashboardType>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');

  const dashboards = [
    {
      id: 'basic-medical' as const,
      label: 'Basic Medical Notes',
      icon: Clipboard,
      description: 'General Notes',
      status: 'free'
    },
    {
      id: 'pre-hospital' as const, 
      label: 'Pre-Hospital Care Notes',
      icon: Truck,
      description: 'Emergency protocols and field procedures',
      status: 'free'
    }
  ];

  const getCurrentReferences = () => {
    const references = preHospitalReferences;
    if (!searchTerm) return references;
    
    return references.filter(ref => 
      ref.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ref.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ref.content.some(item => item.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  };

  const renderReferenceCard = (reference: any) => {
    const IconComponent = reference.icon;
    return (
      <Card key={reference.id} className="mb-4 hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center space-x-2 text-lg">
            <IconComponent className="h-5 w-5 text-medical-blue" />
            <span>{reference.title}</span>
            <span className="text-xs bg-gray-100 px-2 py-1 rounded-full text-gray-600 ml-auto">
              {reference.category}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {reference.isTable ? (
            <div 
              className="text-sm text-gray-700"
              dangerouslySetInnerHTML={{ 
                __html: reference.content.join('') 
              }}
            />
          ) : (
            <ul className="space-y-1">
              {reference.content.map((item: string, index: number) => (
                <li key={index} className="text-sm text-gray-700 flex items-start">
                  <span className="text-medical-blue mr-2">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    );
  };

  const renderReferencesView = () => {
    const references = getCurrentReferences();
    
    return (
      <div className="space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search references, protocols, or guidelines..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
            data-testid="input-search-references"
          />
        </div>

        {/* References List */}
        <div className="space-y-4">
          {references.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Search className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No references found matching your search.</p>
            </div>
          ) : (
            references.map(renderReferenceCard)
          )}
        </div>

        {/* Footer Info */}
        <div className="text-center text-xs text-gray-500 mt-8 p-4 bg-gray-50 rounded-lg">
          <div className="mb-2">
            Pre-hospital emergency protocols based on Malaysian Emergency Medical Services guidelines
          </div>
          <div className="flex items-center justify-center gap-1 text-green-600">
            <span className="font-medium">✓ Free Access</span>
            <span className="text-gray-400">•</span>
            <span className="text-gray-500">More premium content coming soon for subscribers</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Dashboard Selection */}
      <Card className="elevation-2">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="h-5 w-5" />
            <span>Care Notes Dashboard</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dashboards.map((dashboard) => {
              const IconComponent = dashboard.icon;
              return dashboard.id === 'basic-medical' ? (
                <Link key={dashboard.id} href="/basic-medical-notes">
                  <Button
                    variant="outline"
                    className="h-auto p-4 justify-start hover:bg-gray-50 w-full"
                    data-testid={`button-dashboard-${dashboard.id}`}
                  >
                    <div className="flex items-center space-x-3">
                      <IconComponent className="h-6 w-6 flex-shrink-0" />
                      <div className="text-left flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{dashboard.label}</span>
                          <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full font-medium">
                            Free To Access
                          </span>
                        </div>
                        <div className="text-xs opacity-75 mt-1">
                          {dashboard.description}
                        </div>
                      </div>
                    </div>
                  </Button>
                </Link>
              ) : (
                <Button
                  key={dashboard.id}
                  variant={activeDashboard === dashboard.id ? "default" : "outline"}
                  className={`h-auto p-4 justify-start ${
                    activeDashboard === dashboard.id 
                      ? 'bg-medical-blue text-white border-medical-blue' 
                      : 'hover:bg-gray-50'
                  }`}
                  onClick={() => setActiveDashboard(dashboard.id)}
                  data-testid={`button-dashboard-${dashboard.id}`}
                >
                  <div className="flex items-center space-x-3">
                    <IconComponent className="h-6 w-6 flex-shrink-0" />
                    <div className="text-left flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{dashboard.label}</span>
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full font-medium">
                          Free To Access
                        </span>
                      </div>
                      <div className="text-xs opacity-75 mt-1">
                        {dashboard.description}
                      </div>
                    </div>
                  </div>
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Active Dashboard Content */}
      {activeDashboard === null && (
        <Card className="elevation-2">
          <CardContent className="text-center py-12">
            <Activity className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-700 mb-2">Select a Care Notes Dashboard</h3>
            <p className="text-gray-500 text-sm">
              Choose from Basic Medical Notes or Pre-Hospital Care Notes above to access reference materials and guidelines.
            </p>
          </CardContent>
        </Card>
      )}

      {activeDashboard === 'pre-hospital' && (
        <Card className="elevation-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Truck className="h-5 w-5" />
              <span>Pre-Hospital Care Notes</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {renderReferencesView()}
          </CardContent>
        </Card>
      )}
    </div>
  );
}