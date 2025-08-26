import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { FileText, Clock, User, MapPin } from 'lucide-react';

const careNotesSchema = z.object({
  incidentTime: z.string().optional(),
  locationDetails: z.string().optional(),
  crewMembers: z.string().optional(),
  initialFindings: z.string().optional(),
  treatmentProvided: z.string().optional(),
  patientResponse: z.string().optional(),
  transportDetails: z.string().optional(),
  handoverNotes: z.string().optional(),
  additionalObservations: z.string().optional(),
});

type CareNotesForm = z.infer<typeof careNotesSchema>;

interface PreHospitalCareNotesProps {
  assessmentId?: string | null;
}

export default function PreHospitalCareNotes({ assessmentId }: PreHospitalCareNotesProps) {
  const { toast } = useToast();
  const [autoSaveTimeout, setAutoSaveTimeout] = useState<NodeJS.Timeout | null>(null);

  const form = useForm<CareNotesForm>({
    resolver: zodResolver(careNotesSchema),
    defaultValues: {
      incidentTime: "",
      locationDetails: "",
      crewMembers: "",
      initialFindings: "",
      treatmentProvided: "",
      patientResponse: "",
      transportDetails: "",
      handoverNotes: "",
      additionalObservations: "",
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (data: CareNotesForm) => {
      if (!assessmentId) {
        throw new Error('Assessment ID is required to save care notes');
      }
      
      const careNotesData = {
        assessmentId,
        calculatorType: 'care-notes',
        results: JSON.stringify(data),
      };

      const response = await apiRequest('POST', '/api/calculator-results', careNotesData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Pre-hospital care notes saved successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save care notes",
        variant: "destructive",
      });
    },
  });

  const handleAutoSave = () => {
    if (autoSaveTimeout) {
      clearTimeout(autoSaveTimeout);
    }

    const timeout = setTimeout(() => {
      const formData = form.getValues();
      // Only auto-save if there's some content
      const hasContent = Object.values(formData).some(value => value && value.trim() !== '');
      if (hasContent && assessmentId) {
        saveMutation.mutate(formData);
      }
    }, 2000); // Auto-save after 2 seconds of inactivity

    setAutoSaveTimeout(timeout);
  };

  useEffect(() => {
    const subscription = form.watch(() => handleAutoSave());
    return () => subscription.unsubscribe();
  }, [assessmentId]);

  const onSubmit = (data: CareNotesForm) => {
    saveMutation.mutate(data);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Pre-Hospital Care Notes</h2>
        <p className="text-gray-600">Detailed documentation of emergency response and patient care</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Incident Details */}
          <Card className="elevation-2">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-medical-blue" />
                <span>Incident Details</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="incidentTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Incident Time & Date</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., 14:30 hrs, 26 Aug 2025 - Emergency call received at 14:25..."
                        className="min-h-[80px]"
                        data-testid="textarea-incident-time"
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="locationDetails"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location & Scene Details</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., Jalan Sultan Ismail, KL - MVA at traffic light junction, 2-vehicle collision..."
                        className="min-h-[100px]"
                        data-testid="textarea-location-details"
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="crewMembers"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Crew Members & Roles</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., EMT Ahmad (Team Leader), EMT Siti (Driver), Student EMT Rahman (Observer)..."
                        className="min-h-[80px]"
                        data-testid="textarea-crew-members"
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Clinical Findings & Treatment */}
          <Card className="elevation-2">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="h-5 w-5 text-medical-blue" />
                <span>Clinical Findings & Treatment</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="initialFindings"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Initial Assessment Findings</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., Patient found conscious but distressed, obvious deformity right forearm, bleeding from forehead laceration, complaining of chest pain..."
                        className="min-h-[120px]"
                        data-testid="textarea-initial-findings"
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="treatmentProvided"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Treatment & Interventions</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., Cervical spine immobilization, wound dressing applied, splint to right forearm, oxygen via nasal cannula at 4L/min, IV access established..."
                        className="min-h-[120px]"
                        data-testid="textarea-treatment-provided"
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="patientResponse"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Patient Response to Treatment</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., Pain reduced from 8/10 to 5/10 after analgesia, breathing improved with oxygen therapy, remained conscious and alert throughout..."
                        className="min-h-[100px]"
                        data-testid="textarea-patient-response"
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Transport & Handover */}
          <Card className="elevation-2">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MapPin className="h-5 w-5 text-medical-blue" />
                <span>Transport & Handover</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="transportDetails"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Transport Details</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., Patient transported to Hospital Kuala Lumpur via lights and sirens, journey time 12 minutes, vital signs monitored en route..."
                        className="min-h-[100px]"
                        data-testid="textarea-transport-details"
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="handoverNotes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hospital Handover Notes</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., Handover to Dr. Lim at Emergency Department 15:45, full ATMIST provided, all documentation transferred, patient stable on arrival..."
                        className="min-h-[100px]"
                        data-testid="textarea-handover-notes"
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="additionalObservations"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Additional Observations</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., Family member contacted and arrived at hospital, police report filed for MVA, equipment restocked and ambulance cleaned post-call..."
                        className="min-h-[100px]"
                        data-testid="textarea-additional-observations"
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex justify-center pt-6">
            <Button 
              type="submit" 
              className="bg-medical-blue hover:bg-blue-700 text-white px-8 py-3"
              disabled={saveMutation.isPending}
              data-testid="button-save-care-notes"
            >
              {saveMutation.isPending ? "Saving..." : "Save Care Notes"}
            </Button>
          </div>
        </form>
      </Form>

      {!assessmentId && (
        <div className="text-center p-8 bg-yellow-50 rounded-lg border border-yellow-200">
          <FileText className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-yellow-800 mb-2">Assessment Required</h3>
          <p className="text-yellow-700">
            Please complete a patient assessment first to save pre-hospital care notes.
          </p>
        </div>
      )}
    </div>
  );
}