import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import QuickActions from '@/components/QuickActions';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertTriangle, Clock, Heart, MapPin, Phone, Zap } from 'lucide-react';

// Emergency Mode Schema - Only essential fields
const emergencySchema = z.object({
  // Critical patient info
  age: z.number().min(0).max(120).optional(),
  gender: z.enum(['male', 'female']).optional(),
  
  // Emergency specifics
  emergencyType: z.enum(['cardiac', 'trauma', 'respiratory', 'neurological', 'medical', 'obstetric']),
  priority: z.enum(['critical', 'urgent', 'routine']),
  consciousness: z.enum(['alert', 'voice', 'pain', 'unresponsive']),
  
  // Quick vitals
  systolic: z.number().min(50).max(300).optional(),
  diastolic: z.number().min(20).max(200).optional(),
  pulse: z.number().min(30).max(250).optional(),
  respirations: z.number().min(5).max(60).optional(),
  
  // Critical interventions
  airway: z.boolean().default(false),
  breathing: z.boolean().default(false),
  circulation: z.boolean().default(false),
  
  // Quick notes
  complaint: z.string().min(1, 'Primary complaint required'),
  location: z.string().optional(),
  destination: z.string().min(1, 'Destination required'),
});

type EmergencyForm = z.infer<typeof emergencySchema>;

const emergencyTypes = [
  { id: 'cardiac', label: 'Cardiac Emergency', icon: '💓', color: 'bg-red-500' },
  { id: 'trauma', label: 'Trauma/Injury', icon: '🩹', color: 'bg-orange-500' },
  { id: 'respiratory', label: 'Breathing Issues', icon: '🫁', color: 'bg-blue-500' },
  { id: 'neurological', label: 'Neurological', icon: '🧠', color: 'bg-purple-500' },
  { id: 'medical', label: 'Medical Emergency', icon: '🏥', color: 'bg-green-500' },
  { id: 'obstetric', label: 'Obstetric', icon: '👶', color: 'bg-pink-500' },
];

const priorityLevels = [
  { id: 'critical', label: 'CRITICAL', color: 'bg-red-600 text-white', description: 'Life threatening' },
  { id: 'urgent', label: 'URGENT', color: 'bg-orange-500 text-white', description: 'Time sensitive' },
  { id: 'routine', label: 'ROUTINE', color: 'bg-green-500 text-white', description: 'Stable patient' },
];

const consciousnessLevels = [
  { id: 'alert', label: 'ALERT', description: 'Awake and responsive' },
  { id: 'voice', label: 'VOICE', description: 'Responds to voice' },
  { id: 'pain', label: 'PAIN', description: 'Responds to pain only' },
  { id: 'unresponsive', label: 'UNRESPONSIVE', description: 'No response' },
];

interface EmergencyModeProps {
  onComplete?: (data: any) => void;
}

export default function EmergencyMode({ onComplete }: EmergencyModeProps) {
  const [currentTime] = useState(new Date().toLocaleTimeString('en-MY', { hour12: false }));
  const [showQuickActions, setShowQuickActions] = useState(true);
  const { toast } = useToast();
  
  const form = useForm<EmergencyForm>({
    resolver: zodResolver(emergencySchema),
    defaultValues: {
      emergencyType: 'medical',
      priority: 'urgent',
      consciousness: 'alert',
      airway: false,
      breathing: false,
      circulation: false,
      complaint: '',
      location: '',
      destination: '',
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (data: EmergencyForm) => {
      const emergencyData = {
        ...data,
        timestamp: new Date().toISOString(),
        mode: 'emergency',
      };
      
      const response = await apiRequest('POST', '/api/emergency-save', emergencyData);
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Emergency Report Saved",
        description: "Quick assessment has been saved successfully.",
      });
      if (onComplete) onComplete(data);
    },
    onError: (error: Error) => {
      toast({
        title: "Save Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: EmergencyForm) => {
    saveMutation.mutate(data);
  };

  const handleTemplateSelect = (template: any) => {
    form.setValue('emergencyType', template.type);
    form.setValue('priority', template.priority);
    form.setValue('consciousness', template.consciousness);
    form.setValue('complaint', template.complaint);
    form.setValue('airway', template.interventions.airway);
    form.setValue('breathing', template.interventions.breathing);
    form.setValue('circulation', template.interventions.circulation);
    
    if (template.vitals) {
      if (template.vitals.systolic) form.setValue('systolic', template.vitals.systolic);
      if (template.vitals.diastolic) form.setValue('diastolic', template.vitals.diastolic);
      if (template.vitals.pulse) form.setValue('pulse', template.vitals.pulse);
      if (template.vitals.respirations) form.setValue('respirations', template.vitals.respirations);
    }
    
    setShowQuickActions(false);
    toast({
      title: "Template Applied",
      description: `${template.name} template loaded successfully.`,
    });
  };

  const generateQuickReport = () => {
    const formData = form.getValues();
    const timeStamp = new Date().toLocaleTimeString('en-MY', { hour12: false });
    
    return `EMERGENCY REPORT - ${timeStamp}
Priority: ${formData.priority?.toUpperCase()}
Type: ${formData.emergencyType}
Consciousness: ${formData.consciousness?.toUpperCase()}
Complaint: ${formData.complaint}
Destination: ${formData.destination}
ABC: ${formData.airway ? 'A' : ''}${formData.breathing ? 'B' : ''}${formData.circulation ? 'C' : ''}`;
  };

  // Show quick actions first, then assessment form
  if (showQuickActions) {
    return (
      <div className="space-y-4 max-w-4xl mx-auto">
        <QuickActions onTemplateSelect={handleTemplateSelect} />
        <div className="text-center">
          <Button
            variant="outline"
            onClick={() => setShowQuickActions(false)}
            data-testid="button-manual-entry"
          >
            Manual Entry Instead
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      {/* Back to Templates Button */}
      <div className="flex justify-between items-center mb-4">
        <Button
          variant="outline"
          onClick={() => setShowQuickActions(true)}
          className="flex items-center space-x-2 text-blue-600 border-blue-300 hover:bg-blue-50"
          data-testid="button-back-templates"
        >
          <span>← Back to Templates</span>
        </Button>
      </div>

      {/* Emergency Header */}
      <div className="bg-red-600 text-white p-4 rounded-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Zap className="h-6 w-6" />
            <div>
              <h2 className="text-lg font-bold">EMERGENCY MODE</h2>
              <p className="text-red-100 text-sm">Quick Assessment & Response</p>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4" />
              <span className="font-mono font-bold">{currentTime}</span>
            </div>
          </div>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          
          {/* Emergency Type Selection */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Emergency Type</CardTitle>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="emergencyType"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <div className="grid grid-cols-2 gap-2">
                        {emergencyTypes.map((type) => (
                          <button
                            key={type.id}
                            type="button"
                            className={`p-3 rounded-lg border-2 text-sm font-medium transition-all ${
                              field.value === type.id
                                ? `${type.color} text-white border-transparent`
                                : 'border-gray-300 hover:border-gray-400 bg-white'
                            }`}
                            onClick={() => field.onChange(type.id)}
                            data-testid={`emergency-type-${type.id}`}
                          >
                            <div className="text-lg mb-1">{type.icon}</div>
                            <div>{type.label}</div>
                          </button>
                        ))}
                      </div>
                    </FormControl>
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Priority & Consciousness */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center space-x-2">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Priority</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="priority"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="space-y-2"
                        >
                          {priorityLevels.map((level) => (
                            <div key={level.id} className="flex items-center space-x-2">
                              <RadioGroupItem value={level.id} id={level.id} />
                              <div className="flex-1">
                                <div className={`inline-block px-2 py-1 rounded text-xs font-bold ${level.color}`}>
                                  {level.label}
                                </div>
                                <p className="text-xs text-gray-600 mt-1">{level.description}</p>
                              </div>
                            </div>
                          ))}
                        </RadioGroup>
                      </FormControl>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Consciousness (AVPU)</CardTitle>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="consciousness"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="space-y-2"
                        >
                          {consciousnessLevels.map((level) => (
                            <div key={level.id} className="flex items-center space-x-2">
                              <RadioGroupItem value={level.id} id={level.id} />
                              <div>
                                <div className="font-medium text-sm">{level.label}</div>
                                <p className="text-xs text-gray-600">{level.description}</p>
                              </div>
                            </div>
                          ))}
                        </RadioGroup>
                      </FormControl>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </div>

          {/* Quick Vitals */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center space-x-2">
                <Heart className="h-4 w-4" />
                <span>Quick Vitals</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                <div>
                  <FormLabel className="text-xs">BP Systolic</FormLabel>
                  <FormField
                    control={form.control}
                    name="systolic"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="120"
                            className="text-center"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                            data-testid="input-systolic-emergency"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
                <div>
                  <FormLabel className="text-xs">BP Diastolic</FormLabel>
                  <FormField
                    control={form.control}
                    name="diastolic"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="80"
                            className="text-center"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                            data-testid="input-diastolic-emergency"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
                <div>
                  <FormLabel className="text-xs">Pulse</FormLabel>
                  <FormField
                    control={form.control}
                    name="pulse"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="72"
                            className="text-center"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                            data-testid="input-pulse-emergency"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
                <div>
                  <FormLabel className="text-xs">Respirations</FormLabel>
                  <FormField
                    control={form.control}
                    name="respirations"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="16"
                            className="text-center"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                            data-testid="input-respirations-emergency"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
                <div>
                  <FormLabel className="text-xs">SPO2 (%)</FormLabel>
                  <FormField
                    control={form.control}
                    name="spo2"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="98"
                            className="text-center"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                            data-testid="input-spo2-emergency"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* ABC Assessment */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">ABC Assessment & Interventions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="airway"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center space-x-2 p-3 border-2 border-red-200 rounded-lg">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="checkbox-airway"
                          />
                        </FormControl>
                        <div>
                          <FormLabel className="font-bold text-red-600">AIRWAY</FormLabel>
                          <p className="text-xs text-gray-600">Management needed</p>
                        </div>
                      </div>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="breathing"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center space-x-2 p-3 border-2 border-blue-200 rounded-lg">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="checkbox-breathing"
                          />
                        </FormControl>
                        <div>
                          <FormLabel className="font-bold text-blue-600">BREATHING</FormLabel>
                          <p className="text-xs text-gray-600">Support provided</p>
                        </div>
                      </div>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="circulation"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center space-x-2 p-3 border-2 border-green-200 rounded-lg">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="checkbox-circulation"
                          />
                        </FormControl>
                        <div>
                          <FormLabel className="font-bold text-green-600">CIRCULATION</FormLabel>
                          <p className="text-xs text-gray-600">IV/Bleeding control</p>
                        </div>
                      </div>
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Essential Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardContent className="pt-4">
                <FormField
                  control={form.control}
                  name="complaint"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Primary Complaint *</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Brief description of the emergency..."
                          className="min-h-[80px]"
                          data-testid="textarea-complaint-emergency"
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-4 space-y-3">
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center space-x-2">
                        <MapPin className="h-4 w-4" />
                        <span>Location</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Scene location"
                          data-testid="input-location-emergency"
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="destination"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center space-x-2">
                        <Phone className="h-4 w-4" />
                        <span>Destination *</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Hospital name"
                          data-testid="input-destination-emergency"
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </div>

          {/* Quick Report Preview */}
          {form.watch('complaint') && (
            <Card className="bg-blue-50">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Quick Report</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-xs whitespace-pre-wrap font-mono bg-white p-3 rounded border">
                  {generateQuickReport()}
                </pre>
              </CardContent>
            </Card>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            size="lg"
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4"
            disabled={saveMutation.isPending}
            data-testid="button-save-emergency"
          >
            {saveMutation.isPending ? "SAVING..." : "SAVE EMERGENCY REPORT"}
          </Button>
        </form>
      </Form>
    </div>
  );
}