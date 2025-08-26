import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Construction, FileText } from 'lucide-react';

interface PreHospitalCareNotesProps {
  assessmentId?: string | null;
}

export default function PreHospitalCareNotes({ assessmentId }: PreHospitalCareNotesProps) {
  return (
    <Card className="elevation-2">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <FileText className="h-5 w-5" />
          <span>Pre-Hospital Care Notes</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="text-center py-16">
        <Construction className="h-16 w-16 mx-auto text-orange-500 mb-6" />
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Under Construction</h3>
        <p className="text-gray-600 max-w-md mx-auto">
          This section will contain reference notes and guidelines for paramedics to use during emergency responses. 
          We're working on developing comprehensive clinical protocols and decision support tools.
        </p>
        <div className="mt-6 text-sm text-gray-500">
          Coming soon: Clinical protocols, drug dosage guidelines, and emergency procedures reference
        </div>
      </CardContent>
    </Card>
  );
}