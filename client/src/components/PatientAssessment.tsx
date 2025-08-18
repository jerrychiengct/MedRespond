import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, queryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { User, AlertTriangle, Heart, Stethoscope, Pill, Activity } from 'lucide-react';

const patientAssessmentSchema = z.object({
  // Patient demographics
  name: z.string().min(1, "Patient name is required"),
  icNumber: z.string().optional(),
  age: z.number().min(0, "Age must be positive").max(150, "Age must be realistic"),
  gender: z.enum(['male', 'female']),
  
  // Presenting complaint
  primaryComplaint: z.string().min(1, "Primary complaint is required"),
  complaintDetails: z.string().optional(),
  
  // Emergency parameters
  airwayCompromise: z.boolean().default(false),
  breathingIssues: z.boolean().default(false), 
  circulatoryShock: z.boolean().default(false),
  alteredConsciousness: z.boolean().default(false),
  majorTrauma: z.boolean().default(false),
  severePain: z.boolean().default(false),
  
  // Vital signs
  systolic: z.number().min(50).max(300).optional(),
  diastolic: z.number().min(20).max(200).optional(),
  pulse: z.number().min(30).max(250).optional(),
  spo2: z.number().min(0).max(100).optional(),
  respiratoryRate: z.number().min(5).max(60).optional(),
  bloodGlucose: z.number().min(0).max(50).optional(),
  
  // Management
  ivFluids: z.boolean().default(false),
  oxygenTherapy: z.boolean().default(false),
  medications: z.boolean().default(false),
  immobilization: z.boolean().default(false),
  woundCare: z.boolean().default(false),
  cpr: z.boolean().default(false),
  managementDetails: z.string().optional(),
  
  // Triage
  triageLevel: z.string().min(1, "Triage level is required"),
  destination: z.string().min(1, "Destination is required"),
});

type PatientAssessmentForm = z.infer<typeof patientAssessmentSchema>;

interface PatientAssessmentProps {
  onPatientCreated?: (patientId: string) => void;
  onAssessmentCreated?: (assessmentId: string) => void;
}

export default function PatientAssessment({ onPatientCreated, onAssessmentCreated }: PatientAssessmentProps) {
  const { toast } = useToast();
  const [autoSaveTimeout, setAutoSaveTimeout] = useState<NodeJS.Timeout | null>(null);

  const form = useForm<PatientAssessmentForm>({
    resolver: zodResolver(patientAssessmentSchema),
    defaultValues: {
      name: "",
      icNumber: "",
      age: 0,
      gender: 'male',
      primaryComplaint: "",
      complaintDetails: "",
      airwayCompromise: false,
      breathingIssues: false,
      circulatoryShock: false,
      alteredConsciousness: false,
      majorTrauma: false,
      severePain: false,
      ivFluids: false,
      oxygenTherapy: false,
      medications: false,
      immobilization: false,
      woundCare: false,
      cpr: false,
      managementDetails: "",
      triageLevel: "",
      destination: "",
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (data: PatientAssessmentForm) => {
      const patientData = {
        name: data.name,
        icNumber: data.icNumber,
        age: data.age,
        gender: data.gender,
      };

      const assessmentData = {
        primaryComplaint: data.primaryComplaint,
        complaintDetails: data.complaintDetails,
        airwayCompromise: data.airwayCompromise,
        breathingIssues: data.breathingIssues,
        circulatoryShock: data.circulatoryShock,
        alteredConsciousness: data.alteredConsciousness,
        majorTrauma: data.majorTrauma,
        severePain: data.severePain,
        systolic: data.systolic,
        diastolic: data.diastolic,
        pulse: data.pulse,
        spo2: data.spo2,
        respiratoryRate: data.respiratoryRate,
        bloodGlucose: data.bloodGlucose,
        ivFluids: data.ivFluids,
        oxygenTherapy: data.oxygenTherapy,
        medications: data.medications,
        immobilization: data.immobilization,
        woundCare: data.woundCare,
        cpr: data.cpr,
        managementDetails: data.managementDetails,
        triageLevel: data.triageLevel,
        destination: data.destination,
        patientId: null, // Will be set by backend
      };

      const response = await apiRequest('POST', '/api/quick-save', {
        patientData,
        assessmentData,
      });
      
      return await response.json();
    },
    onSuccess: (data) => {
      if (data.patient && onPatientCreated) {
        onPatientCreated(data.patient.id);
      }
      if (data.assessment && onAssessmentCreated) {
        onAssessmentCreated(data.assessment.id);
      }
      toast({
        title: "Assessment Saved",
        description: "Patient assessment has been saved successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Save Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Auto-save functionality
  useEffect(() => {
    const subscription = form.watch(() => {
      if (autoSaveTimeout) {
        clearTimeout(autoSaveTimeout);
      }
      const timeout = setTimeout(() => {
        const data = form.getValues();
        if (data.name && data.age && data.primaryComplaint && data.triageLevel && data.destination) {
          saveMutation.mutate(data);
        }
      }, 3000);
      setAutoSaveTimeout(timeout);
    });

    return () => {
      subscription.unsubscribe();
      if (autoSaveTimeout) {
        clearTimeout(autoSaveTimeout);
      }
    };
  }, [form, autoSaveTimeout, saveMutation]);

  const onSubmit = (data: PatientAssessmentForm) => {
    saveMutation.mutate(data);
  };

  const complaintOptions = [
    { value: "chest-pain", label: "Chest Pain" },
    { value: "difficulty-breathing", label: "Difficulty Breathing" },
    { value: "unconscious", label: "Unconscious/Unresponsive" },
    { value: "trauma", label: "Trauma/Injury" },
    { value: "abdominal-pain", label: "Abdominal Pain" },
    { value: "cardiac-arrest", label: "Cardiac Arrest" },
    { value: "stroke", label: "Possible Stroke" },
    { value: "seizure", label: "Seizure" },
    { value: "allergic-reaction", label: "Allergic Reaction" },
    { value: "other", label: "Other" },
  ];

  const triageOptions = [
    { value: "l1", label: "L1 - Resuscitation (Red)", color: "triage-red" },
    { value: "l2", label: "L2 - Emergency (Red)", color: "triage-red" },
    { value: "l3", label: "L3 - Urgent (Yellow)", color: "triage-yellow" },
    { value: "l4", label: "L4 - Early Care (Green)", color: "triage-green" },
    { value: "l5", label: "L5 - Routine (Green)", color: "triage-green" },
    { value: "oscc", label: "OSCC", color: "bg-gray-600" },
    { value: "decontamination", label: "Decontamination", color: "bg-gray-600" },
    { value: "isolation", label: "Isolation", color: "bg-gray-600" },
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        
        {/* Demographics Section */}
        <Card className="elevation-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <User className="h-5 w-5" />
              <span>Patient Demographics</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name *</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter patient name" data-testid="input-name" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="icNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>IC Number</FormLabel>
                  <FormControl>
                    <Input placeholder="XXXXXX-XX-XXXX" data-testid="input-ic" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="age"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Age *</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      placeholder="Age" 
                      data-testid="input-age"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="gender"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Gender *</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-gender">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Presenting Complaint Section */}
        <Card className="elevation-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5" />
              <span>Presenting Complaint</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="primaryComplaint"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Primary Complaint *</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-complaint">
                        <SelectValue placeholder="Select primary complaint" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {complaintOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="complaintDetails"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Additional Details</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describe symptoms, onset, duration..." 
                      data-testid="textarea-complaint-details"
                      {...field} 
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Emergency Parameters Section */}
        <Card className="elevation-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-emergency-red" />
              <span>Emergency Parameters</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {[
                { name: 'airwayCompromise', label: 'Airway Compromise' },
                { name: 'breathingIssues', label: 'Breathing Issues' },
                { name: 'circulatoryShock', label: 'Circulatory Shock' },
                { name: 'alteredConsciousness', label: 'Altered Consciousness' },
                { name: 'majorTrauma', label: 'Major Trauma' },
                { name: 'severePain', label: 'Severe Pain' },
              ].map((param) => (
                <FormField
                  key={param.name}
                  control={form.control}
                  name={param.name as keyof PatientAssessmentForm}
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center space-x-2 p-3 border border-gray-300 rounded-lg hover:bg-gray-50">
                        <FormControl>
                          <Checkbox
                            checked={field.value as boolean}
                            onCheckedChange={field.onChange}
                            data-testid={`checkbox-${param.name}`}
                          />
                        </FormControl>
                        <FormLabel className="text-sm cursor-pointer">
                          {param.label}
                        </FormLabel>
                      </div>
                    </FormItem>
                  )}
                />
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Vital Signs Section */}
        <Card className="elevation-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Heart className="h-5 w-5 text-red-500" />
              <span>Vital Signs</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="col-span-1 md:col-span-2 lg:col-span-1">
              <FormLabel>Blood Pressure (mmHg)</FormLabel>
              <div className="flex space-x-2 mt-2">
                <FormField
                  control={form.control}
                  name="systolic"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="Systolic" 
                          data-testid="input-systolic"
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <span className="flex items-center text-gray-500">/</span>
                <FormField
                  control={form.control}
                  name="diastolic"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="Diastolic" 
                          data-testid="input-diastolic"
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </div>
            
            <FormField
              control={form.control}
              name="pulse"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pulse Rate (bpm)</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      placeholder="e.g. 72" 
                      data-testid="input-pulse"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="spo2"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>SpO2 (%)</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      placeholder="e.g. 98" 
                      min="0" 
                      max="100" 
                      data-testid="input-spo2"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="respiratoryRate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Respiratory Rate (rpm)</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      placeholder="e.g. 16" 
                      data-testid="input-respiratory-rate"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="bloodGlucose"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Blood Glucose (mmol/L)</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      step="0.1" 
                      placeholder="e.g. 5.5" 
                      data-testid="input-blood-glucose"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Management Section */}
        <Card className="elevation-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Pill className="h-5 w-5" />
              <span>Management</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <FormLabel>Interventions Performed</FormLabel>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                {[
                  { name: 'ivFluids', label: 'IV Fluids (Normal Saline/RL)' },
                  { name: 'oxygenTherapy', label: 'Oxygen Therapy' },
                  { name: 'medications', label: 'Medications' },
                  { name: 'immobilization', label: 'Immobilization/Splinting' },
                  { name: 'woundCare', label: 'Wound Care/Dressing' },
                  { name: 'cpr', label: 'CPR/Resuscitation' },
                ].map((intervention) => (
                  <FormField
                    key={intervention.name}
                    control={form.control}
                    name={intervention.name as keyof PatientAssessmentForm}
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center space-x-2 p-3 border border-gray-300 rounded-lg hover:bg-gray-50">
                          <FormControl>
                            <Checkbox
                              checked={field.value as boolean}
                              onCheckedChange={field.onChange}
                              data-testid={`checkbox-${intervention.name}`}
                            />
                          </FormControl>
                          <FormLabel className="text-sm cursor-pointer">
                            {intervention.label}
                          </FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />
                ))}
              </div>
            </div>
            
            <FormField
              control={form.control}
              name="managementDetails"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Additional Management Details</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Medication names, dosages, specific procedures..." 
                      data-testid="textarea-management-details"
                      {...field} 
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Triage Section */}
        <Card className="elevation-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5" />
              <span>Malaysian Triage Scale 2022</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="triageLevel"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Triage Level *</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="space-y-2"
                      data-testid="radio-group-triage"
                    >
                      {triageOptions.map((option) => (
                        <div key={option.value} className="flex items-center space-x-3 p-3 border border-gray-300 rounded-lg hover:bg-gray-50">
                          <RadioGroupItem value={option.value} id={option.value} />
                          <div className="flex items-center space-x-2">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium text-white ${option.color}`}>
                              {option.value.toUpperCase()}
                            </span>
                            <FormLabel htmlFor={option.value} className="text-sm font-medium cursor-pointer">
                              {option.label}
                            </FormLabel>
                          </div>
                        </div>
                      ))}
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="destination"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Destination Health Facility *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Hospital name or health facility" 
                      data-testid="input-destination"
                      {...field} 
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Button 
          type="submit" 
          className="w-full bg-medical-blue hover:bg-blue-700"
          disabled={saveMutation.isPending}
          data-testid="button-submit-assessment"
        >
          {saveMutation.isPending ? "Saving..." : "Save Assessment"}
        </Button>
      </form>
    </Form>
  );
}
