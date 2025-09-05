import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Clipboard, Truck, Search, FileText, Heart, Zap, Shield, Activity } from 'lucide-react';

interface PreHospitalCareNotesProps {
  assessmentId?: string | null;
}

type DashboardType = 'basic-medical' | 'pre-hospital';

// Sample medical references data
const basicMedicalReferences = [
  {
    id: 1,
    title: "Adult Vital Signs",
    category: "Adults",
    icon: Heart,
    content: [
      "Heart Rate: 60-100 bpm",
      "Blood Pressure: 120/80 mmHg (normal)",
      "Respiratory Rate: 12-20 breaths/min",
      "Temperature: 36.1-37.2°C",
      "Oxygen Saturation: >95%",
      "Pain Score: 0-10 scale (0=no pain, 10=worst possible)"
    ]
  },
  {
    id: 2,
    title: "Pediatric Vital Signs",
    category: "Pediatrics", 
    icon: Heart,
    isTable: true,
    content: [
      "<div class='text-sm font-semibold mb-3 text-blue-800'>PALS Guidelines 2015</div>",
      "<div class='overflow-x-auto'>",
      "<table class='min-w-full border border-gray-300 text-xs'>",
      "<thead class='bg-blue-50'>",
      "<tr>",
      "<th class='border border-gray-300 px-2 py-1 text-left font-semibold'>Age</th>",
      "<th class='border border-gray-300 px-2 py-1 text-left font-semibold'>Heart Rate (bpm)</th>",
      "<th class='border border-gray-300 px-2 py-1 text-left font-semibold'>Respiratory Rate</th>",
      "<th class='border border-gray-300 px-2 py-1 text-left font-semibold'>Blood Pressure (mmHg)</th>",
      "<th class='border border-gray-300 px-2 py-1 text-left font-semibold'>Hypotension</th>",
      "</tr>",
      "</thead>",
      "<tbody class='bg-white'>",
      "<tr class='hover:bg-gray-50'>",
      "<td class='border border-gray-300 px-2 py-1 font-medium'>Birth (12h) <1kg</td>",
      "<td class='border border-gray-300 px-2 py-1'>-</td>",
      "<td class='border border-gray-300 px-2 py-1'>-</td>",
      "<td class='border border-gray-300 px-2 py-1'>39-59 / 16-36</td>",
      "<td class='border border-gray-300 px-2 py-1'><40-50</td>",
      "</tr>",
      "<tr class='hover:bg-gray-50'>",
      "<td class='border border-gray-300 px-2 py-1 font-medium'>Birth (12h) 3kg</td>",
      "<td class='border border-gray-300 px-2 py-1'>-</td>",
      "<td class='border border-gray-300 px-2 py-1'>-</td>",
      "<td class='border border-gray-300 px-2 py-1'>60-76 / 31-45</td>",
      "<td class='border border-gray-300 px-2 py-1'><50</td>",
      "</tr>",
      "<tr class='hover:bg-gray-50'>",
      "<td class='border border-gray-300 px-2 py-1 font-medium'>Neonate (<28d)</td>",
      "<td class='border border-gray-300 px-2 py-1'>100-205 awake<br>90-160 asleep</td>",
      "<td class='border border-gray-300 px-2 py-1'>-</td>",
      "<td class='border border-gray-300 px-2 py-1'>67-84 / 35-53</td>",
      "<td class='border border-gray-300 px-2 py-1'><60</td>",
      "</tr>",
      "<tr class='hover:bg-gray-50'>",
      "<td class='border border-gray-300 px-2 py-1 font-medium'>Infant (1-12 mos)</td>",
      "<td class='border border-gray-300 px-2 py-1'>100-190 awake</td>",
      "<td class='border border-gray-300 px-2 py-1'>30-53</td>",
      "<td class='border border-gray-300 px-2 py-1'>72-104 / 37-56</td>",
      "<td class='border border-gray-300 px-2 py-1'><70</td>",
      "</tr>",
      "<tr class='hover:bg-gray-50'>",
      "<td class='border border-gray-300 px-2 py-1 font-medium'>Toddler (1-2y)</td>",
      "<td class='border border-gray-300 px-2 py-1'>98-140 awake<br>80-120 asleep</td>",
      "<td class='border border-gray-300 px-2 py-1'>22-37</td>",
      "<td class='border border-gray-300 px-2 py-1'>86-106 / 42-63</td>",
      "<td class='border border-gray-300 px-2 py-1'>-</td>",
      "</tr>",
      "<tr class='hover:bg-gray-50'>",
      "<td class='border border-gray-300 px-2 py-1 font-medium'>Preschool (3-5y)</td>",
      "<td class='border border-gray-300 px-2 py-1'>80-120 awake<br>65-100 asleep</td>",
      "<td class='border border-gray-300 px-2 py-1'>20-28</td>",
      "<td class='border border-gray-300 px-2 py-1'>89-112 / 46-72</td>",
      "<td class='border border-gray-300 px-2 py-1'><70 + (age × 2)</td>",
      "</tr>",
      "<tr class='hover:bg-gray-50'>",
      "<td class='border border-gray-300 px-2 py-1 font-medium'>School-age (6-11y)</td>",
      "<td class='border border-gray-300 px-2 py-1'>75-118 awake<br>58-90 asleep</td>",
      "<td class='border border-gray-300 px-2 py-1'>18-25</td>",
      "<td class='border border-gray-300 px-2 py-1'>97-115 / 57-76</td>",
      "<td class='border border-gray-300 px-2 py-1'>-</td>",
      "</tr>",
      "<tr class='hover:bg-gray-50'>",
      "<td class='border border-gray-300 px-2 py-1 font-medium'>Preadolescent (10-11y)</td>",
      "<td class='border border-gray-300 px-2 py-1'>-</td>",
      "<td class='border border-gray-300 px-2 py-1'>-</td>",
      "<td class='border border-gray-300 px-2 py-1'>102-120 / 61-80</td>",
      "<td class='border border-gray-300 px-2 py-1'>-</td>",
      "</tr>",
      "<tr class='hover:bg-gray-50'>",
      "<td class='border border-gray-300 px-2 py-1 font-medium'>Adolescent (12-15y)</td>",
      "<td class='border border-gray-300 px-2 py-1'>60-100 awake<br>50-90 asleep</td>",
      "<td class='border border-gray-300 px-2 py-1'>12-20</td>",
      "<td class='border border-gray-300 px-2 py-1'>110-131 / 64-83</td>",
      "<td class='border border-gray-300 px-2 py-1'><90</td>",
      "</tr>",
      "</tbody>",
      "</table>",
      "</div>",
      "",
      "<div class='mt-4 space-y-2 text-xs'>",
      "<div class='font-semibold text-gray-700'>Temperature (°C) - All Ages:</div>",
      "<div class='grid grid-cols-2 gap-2 text-xs'>",
      "<div>• Rectal: 36.6-38.0</div>",
      "<div>• Tympanic: 35.8-38.0</div>",
      "<div>• Oral: 35.5-37.5</div>",
      "<div>• Axillary: 36.5-37.5</div>",
      "</div>",
      "<div class='font-semibold text-gray-700 mt-3'>Oxygen Saturation (SpO2):</div>",
      "<div>• Lower in immediate newborn period</div>",
      "<div>• Beyond newborn: SpO2 <90-92% may suggest respiratory condition or cyanotic heart disease</div>",
      "</div>"
    ]
  },
  {
    id: 3,
    title: "Adult Pain Assessment",
    category: "Adults",
    icon: Activity,
    content: [
      "0: No pain",
      "1-3: Mild pain",
      "4-6: Moderate pain", 
      "7-9: Severe pain",
      "10: Worst possible pain"
    ]
  },
  {
    id: 4,
    title: "Pediatric Pain Assessment",
    category: "Pediatrics",
    icon: Activity,
    content: [
      "Ages 0-3: FLACC Scale (Face, Legs, Activity, Cry, Consolability)",
      "Ages 3-7: Wong-Baker FACES Scale",
      "Ages 8+: Numeric Rating Scale (0-10)",
      "Behavioral indicators: Crying, restlessness, guarding",
      "Physiological signs: Increased HR, BP, RR"
    ]
  },
  {
    id: 5,
    title: "Glasgow Coma Scale (GCS)",
    category: "Assessment",
    icon: Shield,
    content: [
      "Eye Opening: Spontaneous (4), To voice (3), To pain (2), None (1)",
      "Verbal Response: Oriented (5), Confused (4), Inappropriate (3), Incomprehensible (2), None (1)",
      "Motor Response: Obeys commands (6), Localizes pain (5), Withdraws (4), Flexion (3), Extension (2), None (1)",
      "Total Score: 15 (normal) to 3 (lowest)",
      "Pediatric modifications available for children <5 years"
    ]
  }
];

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
  const [activeDashboard, setActiveDashboard] = useState<DashboardType>('basic-medical');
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
    const references = activeDashboard === 'basic-medical' ? basicMedicalReferences : preHospitalReferences;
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
            {activeDashboard === 'basic-medical' 
              ? "Basic medical references for general patient care and assessment"
              : "Pre-hospital emergency protocols based on Malaysian Emergency Medical Services guidelines"
            }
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
              return (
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
      <Card className="elevation-2">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            {activeDashboard === 'basic-medical' ? (
              <>
                <Clipboard className="h-5 w-5" />
                <span>Basic Medical Notes</span>
              </>
            ) : (
              <>
                <Truck className="h-5 w-5" />
                <span>Pre-Hospital Care Notes</span>
              </>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {renderReferencesView()}
        </CardContent>
      </Card>
    </div>
  );
}