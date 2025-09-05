import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useMalaysianTime } from '@/hooks/useMalaysianTime';
import { 
  Heart, 
  Zap, 
  Thermometer, 
  Baby, 
  Car, 
  AlertTriangle,
  Timer,
  Phone,
  Wifi,
  WifiOff
} from 'lucide-react';

interface QuickActionsProps {
  onTemplateSelect: (template: EmergencyTemplate) => void;
}

interface EmergencyTemplate {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  type: string;
  priority: string;
  consciousness: string;
  complaint: string;
  vitals?: {
    systolic?: number;
    diastolic?: number;
    pulse?: number;
    respirations?: number;
  };
  interventions: {
    airway: boolean;
    breathing: boolean;
    circulation: boolean;
  };
}

const emergencyTemplates: EmergencyTemplate[] = [
  {
    id: 'cardiac-arrest',
    name: 'Cardiac Arrest',
    icon: <Heart className="h-6 w-6" />,
    color: 'bg-red-600',
    type: 'cardiac',
    priority: 'critical',
    consciousness: 'unresponsive',
    complaint: 'Sudden cardiac arrest, witnessed collapse, no pulse detected, CPR in progress',
    vitals: { pulse: 0, respirations: 0 },
    interventions: { airway: true, breathing: true, circulation: true }
  },
  {
    id: 'trauma-major',
    name: 'Major Trauma',
    icon: <Car className="h-6 w-6" />,
    color: 'bg-orange-600',
    type: 'trauma',
    priority: 'critical',
    consciousness: 'voice',
    complaint: 'High-speed motor vehicle collision, multiple trauma, significant mechanism of injury',
    interventions: { airway: true, breathing: false, circulation: true }
  },
  {
    id: 'respiratory-distress',
    name: 'Respiratory Distress',
    icon: <Zap className="h-6 w-6" />,
    color: 'bg-blue-600',
    type: 'respiratory',
    priority: 'urgent',
    consciousness: 'alert',
    complaint: 'Acute respiratory failure, severe dyspnea, possible respiratory pathology',
    vitals: { respirations: 28 },
    interventions: { airway: false, breathing: true, circulation: false }
  },
  {
    id: 'stroke-alert',
    name: 'Stroke Alert',
    icon: <AlertTriangle className="h-6 w-6" />,
    color: 'bg-purple-600',
    type: 'neurological',
    priority: 'critical',
    consciousness: 'voice',
    complaint: 'Acute neurological event, sudden onset FAST positive symptoms, suspected CVA',
    interventions: { airway: true, breathing: false, circulation: false }
  },
  {
    id: 'obstetric-emergency',
    name: 'Obstetric Emergency',
    icon: <Baby className="h-6 w-6" />,
    color: 'bg-pink-600',
    type: 'obstetric',
    priority: 'urgent',
    consciousness: 'alert',
    complaint: 'Obstetric complications, emergency delivery or maternal/fetal distress',
    interventions: { airway: false, breathing: false, circulation: true }
  },
  {
    id: 'medical-emergency',
    name: 'Medical Emergency',
    icon: <Thermometer className="h-6 w-6" />,
    color: 'bg-green-600',
    type: 'medical',
    priority: 'urgent',
    consciousness: 'alert',
    complaint: 'Acute medical condition requiring immediate evaluation and treatment',
    interventions: { airway: false, breathing: false, circulation: false }
  }
];

export default function QuickActions({ onTemplateSelect }: QuickActionsProps) {
  const [showCriticalOnly, setShowCriticalOnly] = useState(false);
  const { time, date, isOfficial, syncNow } = useMalaysianTime();
  
  const filteredTemplates = showCriticalOnly 
    ? emergencyTemplates.filter(t => t.priority === 'critical')
    : emergencyTemplates;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-600 to-orange-600 text-white p-4 rounded-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Timer className="h-6 w-6" />
            <div>
              <h2 className="text-lg font-bold">Quick Emergency Templates</h2>
              <p className="text-red-100 text-sm">Pre-configured for common Malaysian emergencies</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-mono font-bold flex items-center space-x-2">
              <span>{time}</span>
              {isOfficial ? (
                <span title="Synced with SIRIM MST">
                  <Wifi className="h-4 w-4 text-green-300" />
                </span>
              ) : (
                <span title="Local time (SIRIM sync unavailable)">
                  <WifiOff className="h-4 w-4 text-yellow-300" />
                </span>
              )}
            </div>
            <div className="text-xs text-red-100">
              {isOfficial ? 'Official MST (SIRIM)' : 'Local Malaysian Time'}
            </div>
            <button 
              onClick={syncNow}
              className="text-xs text-red-200 hover:text-white underline mt-1"
              title="Sync with SIRIM now"
            >
              Sync Now
            </button>
          </div>
        </div>
      </div>

      {/* Filter Toggle */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Select Emergency Type:</h3>
        <Button
          variant={showCriticalOnly ? "default" : "outline"}
          size="sm"
          onClick={() => setShowCriticalOnly(!showCriticalOnly)}
          className={showCriticalOnly ? "bg-red-600 hover:bg-red-700" : ""}
          data-testid="filter-critical"
        >
          {showCriticalOnly ? "Show All" : "Critical Only"}
        </Button>
      </div>

      {/* Emergency Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTemplates.map((template) => (
          <Card 
            key={template.id} 
            className={`cursor-pointer hover:shadow-lg transition-all border-2 hover:border-gray-400 ${
              template.priority === 'critical' ? 'border-red-200' : 'border-gray-200'
            }`}
            onClick={() => onTemplateSelect(template)}
            data-testid={`template-${template.id}`}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${template.color} text-white`}>
                  {template.icon}
                </div>
                <div className="flex-1">
                  <CardTitle className="text-sm font-semibold">
                    {template.name}
                  </CardTitle>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className={`px-2 py-1 rounded text-xs font-bold text-white ${
                      template.priority === 'critical' ? 'bg-red-600' : 
                      template.priority === 'urgent' ? 'bg-orange-500' : 'bg-green-500'
                    }`}>
                      {template.priority.toUpperCase()}
                    </span>
                    <span className="text-xs text-gray-600">
                      {template.consciousness.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-xs text-gray-700 leading-relaxed line-clamp-2">
                {template.complaint}
              </p>
              
              <div className="mt-3 flex items-center space-x-1">
                <span className="text-xs text-gray-500">ABC:</span>
                {template.interventions.airway && (
                  <span className="bg-red-100 text-red-700 px-1 py-0.5 rounded text-xs font-medium">A</span>
                )}
                {template.interventions.breathing && (
                  <span className="bg-blue-100 text-blue-700 px-1 py-0.5 rounded text-xs font-medium">B</span>
                )}
                {template.interventions.circulation && (
                  <span className="bg-green-100 text-green-700 px-1 py-0.5 rounded text-xs font-medium">C</span>
                )}
                {!template.interventions.airway && !template.interventions.breathing && !template.interventions.circulation && (
                  <span className="text-xs text-gray-400">None required</span>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Malaysian Emergency Numbers */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center space-x-2">
            <Phone className="h-4 w-4 text-blue-600" />
            <span>Malaysian Emergency Number</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center p-6 bg-blue-100 rounded-lg">
            <div className="font-bold text-3xl text-blue-700 mb-2">999</div>
            <div className="text-lg font-medium text-blue-800 mb-1">NG999</div>
            <div className="text-sm text-gray-700">All Emergency Services</div>
            <div className="text-xs text-gray-600 mt-2">Police • Fire & Rescue • Medical Emergency</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}