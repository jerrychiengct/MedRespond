import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Clipboard, Truck, Plus, Save, FileText } from 'lucide-react';

interface PreHospitalCareNotesProps {
  assessmentId?: string | null;
}

type DashboardType = 'basic-medical' | 'pre-hospital';

export default function PreHospitalCareNotes({ assessmentId }: PreHospitalCareNotesProps) {
  const [activeDashboard, setActiveDashboard] = useState<DashboardType>('basic-medical');
  const [basicNotes, setBasicNotes] = useState<string>('');
  const [preHospitalNotes, setPreHospitalNotes] = useState<string>('');
  const [noteTitle, setNoteTitle] = useState<string>('');

  const dashboards = [
    {
      id: 'basic-medical' as const,
      label: 'Basic Medical Notes',
      icon: Clipboard,
      description: 'General medical observations and notes'
    },
    {
      id: 'pre-hospital' as const, 
      label: 'Pre-Hospital Care Notes',
      icon: Truck,
      description: 'Emergency response protocols and field notes'
    }
  ];

  const handleSaveNote = () => {
    // TODO: Implement save functionality
    console.log('Saving note:', { title: noteTitle, content: activeDashboard === 'basic-medical' ? basicNotes : preHospitalNotes });
  };

  const renderBasicMedicalNotes = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Note Title
        </label>
        <Input
          placeholder="e.g., Patient Observation, Treatment Notes..."
          value={noteTitle}
          onChange={(e) => setNoteTitle(e.target.value)}
          data-testid="input-note-title"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Medical Notes
        </label>
        <Textarea
          placeholder="Enter your medical observations, patient interactions, treatment notes, or general medical comments here..."
          value={basicNotes}
          onChange={(e) => setBasicNotes(e.target.value)}
          rows={8}
          className="resize-none"
          data-testid="textarea-basic-notes"
        />
      </div>

      <div className="flex gap-2">
        <Button onClick={handleSaveNote} className="flex items-center gap-2" data-testid="button-save-basic">
          <Save className="h-4 w-4" />
          Save Note
        </Button>
        <Button variant="outline" onClick={() => { setBasicNotes(''); setNoteTitle(''); }} data-testid="button-clear-basic">
          Clear
        </Button>
      </div>
    </div>
  );

  const renderPreHospitalNotes = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Protocol Reference / Title
        </label>
        <Input
          placeholder="e.g., Cardiac Arrest Protocol, Trauma Assessment..."
          value={noteTitle}
          onChange={(e) => setNoteTitle(e.target.value)}
          data-testid="input-protocol-title"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Pre-Hospital Care Notes
        </label>
        <Textarea
          placeholder="Enter emergency response protocols, field assessment notes, treatment procedures, or pre-hospital care guidelines here..."
          value={preHospitalNotes}
          onChange={(e) => setPreHospitalNotes(e.target.value)}
          rows={8}
          className="resize-none"
          data-testid="textarea-prehospital-notes"
        />
      </div>

      <div className="flex gap-2">
        <Button onClick={handleSaveNote} className="flex items-center gap-2" data-testid="button-save-prehospital">
          <Save className="h-4 w-4" />
          Save Protocol Note
        </Button>
        <Button variant="outline" onClick={() => { setPreHospitalNotes(''); setNoteTitle(''); }} data-testid="button-clear-prehospital">
          Clear
        </Button>
      </div>
    </div>
  );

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
                    <div className="text-left">
                      <div className="font-semibold">{dashboard.label}</div>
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
          {activeDashboard === 'basic-medical' ? renderBasicMedicalNotes() : renderPreHospitalNotes()}
        </CardContent>
      </Card>
    </div>
  );
}