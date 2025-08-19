import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { calculateGCS, calculatePregnancyAge, calculateNIHSS, calculateBodyWeights } from '@/lib/medical-calculations';
import { Brain, Baby, Zap, Weight } from 'lucide-react';

interface ClinicalCalculatorsProps {
  assessmentId: string | null;
}

const gcsSchema = z.object({
  eyeOpening: z.number().min(1).max(4),
  verbalResponse: z.number().min(1).max(5),
  motorResponse: z.number().min(1).max(6),
});

const pregnancySchema = z.object({
  lmp: z.string().min(1, "Last menstrual period is required"),
});

const nihssSchema = z.object({
  consciousness: z.number().min(0).max(3),
  gaze: z.number().min(0).max(2),
  facialPalsy: z.number().min(0).max(3),
});

const bodyWeightSchema = z.object({
  height: z.number().min(100).max(250),
  actualWeight: z.number().min(20).max(300),
  gender: z.enum(['male', 'female']),
});

export default function ClinicalCalculators({ assessmentId }: ClinicalCalculatorsProps) {
  const { toast } = useToast();
  const [activeCalculator, setActiveCalculator] = useState<string>('gcs');

  // GCS Calculator
  const gcsForm = useForm<z.infer<typeof gcsSchema>>({
    resolver: zodResolver(gcsSchema),
    defaultValues: { eyeOpening: 4, verbalResponse: 5, motorResponse: 6 },
  });

  const [gcsScore, setGcsScore] = useState(15);

  const handleGCSCalculation = (data: z.infer<typeof gcsSchema>) => {
    const score = calculateGCS(data.eyeOpening, data.verbalResponse, data.motorResponse);
    setGcsScore(score);
  };

  // Pregnancy Calculator
  const pregnancyForm = useForm<z.infer<typeof pregnancySchema>>({
    resolver: zodResolver(pregnancySchema),
    defaultValues: { lmp: '' },
  });

  const [pregnancyResults, setPregnancyResults] = useState<{
    gestationalAge: string;
    dueDate: string;
  } | null>(null);

  const handlePregnancyCalculation = (data: z.infer<typeof pregnancySchema>) => {
    const results = calculatePregnancyAge(new Date(data.lmp));
    setPregnancyResults(results);
  };

  // NIHSS Calculator
  const nihssForm = useForm<z.infer<typeof nihssSchema>>({
    resolver: zodResolver(nihssSchema),
    defaultValues: { consciousness: 0, gaze: 0, facialPalsy: 0 },
  });

  const [nihssScore, setNihssScore] = useState(0);

  const handleNIHSSCalculation = (data: z.infer<typeof nihssSchema>) => {
    const score = calculateNIHSS(data.consciousness, data.gaze, data.facialPalsy);
    setNihssScore(score);
  };

  // Body Weight Calculator
  const bodyWeightForm = useForm<z.infer<typeof bodyWeightSchema>>({
    resolver: zodResolver(bodyWeightSchema),
    defaultValues: { height: 170, actualWeight: 70, gender: 'male' },
  });

  const [bodyWeightResults, setBodyWeightResults] = useState<{
    idealWeight: number;
    adjustedWeight: number;
  } | null>(null);

  const handleBodyWeightCalculation = (data: z.infer<typeof bodyWeightSchema>) => {
    const results = calculateBodyWeights(data.height, data.actualWeight, data.gender);
    setBodyWeightResults(results);
  };

  // Save calculator result
  const saveResultMutation = useMutation({
    mutationFn: async (resultData: { calculatorType: string; results: any }) => {
      if (!assessmentId) {
        throw new Error("No assessment ID available");
      }
      
      const response = await apiRequest('POST', '/api/calculator-results', {
        assessmentId,
        calculatorType: resultData.calculatorType,
        results: JSON.stringify(resultData.results),
      });
      
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Result Saved",
        description: "Calculator result has been saved to the assessment.",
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

  const calculators = [
    { id: 'gcs', label: 'Glasgow Coma Scale', icon: Brain },
    { id: 'pregnancy', label: 'Pregnancy Calculator', icon: Baby },
    { id: 'nihss', label: 'NIH Stroke Scale', icon: Zap },
    { id: 'bodyweight', label: 'Body Weight Calculator', icon: Weight },
  ];

  return (
    <div className="space-y-6">
      {/* Calculator Selection */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {calculators.map((calc) => {
          const Icon = calc.icon;
          return (
            <Button
              key={calc.id}
              variant={activeCalculator === calc.id ? "default" : "outline"}
              className={`p-4 h-auto flex-col space-y-2 ${
                activeCalculator === calc.id ? "bg-medical-blue" : ""
              }`}
              onClick={() => setActiveCalculator(calc.id)}
              data-testid={`button-calculator-${calc.id}`}
            >
              <Icon className="h-6 w-6" />
              <span className="text-xs text-center">{calc.label}</span>
            </Button>
          );
        })}
      </div>
      {/* Glasgow Coma Scale Calculator */}
      {activeCalculator === 'gcs' && (
        <Card className="elevation-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Brain className="h-5 w-5" />
              <span>Glasgow Coma Scale (GCS)</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...gcsForm}>
              <form onSubmit={gcsForm.handleSubmit(handleGCSCalculation)} className="space-y-4">
                <FormField
                  control={gcsForm.control}
                  name="eyeOpening"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Eye Opening Response</FormLabel>
                      <Select onValueChange={(value) => field.onChange(parseInt(value))}>
                        <FormControl>
                          <SelectTrigger data-testid="select-eye-opening">
                            <SelectValue placeholder="Select response" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="4">Spontaneous (4)</SelectItem>
                          <SelectItem value="3">To verbal command (3)</SelectItem>
                          <SelectItem value="2">To pain (2)</SelectItem>
                          <SelectItem value="1">None (1)</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={gcsForm.control}
                  name="verbalResponse"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Verbal Response</FormLabel>
                      <Select onValueChange={(value) => field.onChange(parseInt(value))}>
                        <FormControl>
                          <SelectTrigger data-testid="select-verbal-response">
                            <SelectValue placeholder="Select response" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="5">Oriented (5)</SelectItem>
                          <SelectItem value="4">Confused (4)</SelectItem>
                          <SelectItem value="3">Inappropriate words (3)</SelectItem>
                          <SelectItem value="2">Incomprehensible sounds (2)</SelectItem>
                          <SelectItem value="1">None (1)</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={gcsForm.control}
                  name="motorResponse"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Motor Response</FormLabel>
                      <Select onValueChange={(value) => field.onChange(parseInt(value))}>
                        <FormControl>
                          <SelectTrigger data-testid="select-motor-response">
                            <SelectValue placeholder="Select response" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="6">Obeys commands (6)</SelectItem>
                          <SelectItem value="5">Localizes pain (5)</SelectItem>
                          <SelectItem value="4">Withdraws from pain (4)</SelectItem>
                          <SelectItem value="3">Flexion to pain (3)</SelectItem>
                          <SelectItem value="2">Extension to pain (2)</SelectItem>
                          <SelectItem value="1">None (1)</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border-2 border-medical-blue shadow-sm">
                  <div className="text-center">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Total GCS Score</span>
                    <div className="text-4xl font-bold text-medical-blue dark:text-blue-400 my-2" data-testid="text-gcs-score">
                      {gcsScore}
                    </div>
                    <span className="text-lg font-medium text-gray-700 dark:text-gray-300">/ 15</span>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Button type="submit" className="flex-1" data-testid="button-calculate-gcs">
                    Calculate GCS
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => saveResultMutation.mutate({
                      calculatorType: 'gcs',
                      results: { score: gcsScore, ...gcsForm.getValues() }
                    })}
                    disabled={saveResultMutation.isPending || !assessmentId}
                    data-testid="button-save-gcs"
                  >
                    Save Result
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}
      {/* Pregnancy Calculator */}
      {activeCalculator === 'pregnancy' && (
        <Card className="elevation-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Baby className="h-5 w-5" />
              <span>Pregnancy Age Calculator</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...pregnancyForm}>
              <form onSubmit={pregnancyForm.handleSubmit(handlePregnancyCalculation)} className="space-y-4">
                <FormField
                  control={pregnancyForm.control}
                  name="lmp"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Last Menstrual Period (LMP)</FormLabel>
                      <FormControl>
                        <Input type="date" data-testid="input-lmp" {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />

                {pregnancyResults && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Gestational Age</span>
                      <div className="text-xl font-medium text-gray-900 dark:text-gray-100" data-testid="text-gestational-age">
                        {pregnancyResults.gestationalAge}
                      </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Expected Due Date</span>
                      <div className="text-xl font-medium text-gray-900 dark:text-gray-100" data-testid="text-due-date">
                        {pregnancyResults.dueDate}
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex space-x-2">
                  <Button type="submit" className="flex-1" data-testid="button-calculate-pregnancy">
                    Calculate Pregnancy Age
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => pregnancyResults && saveResultMutation.mutate({
                      calculatorType: 'pregnancy',
                      results: { ...pregnancyResults, lmp: pregnancyForm.getValues().lmp }
                    })}
                    disabled={saveResultMutation.isPending || !assessmentId || !pregnancyResults}
                    data-testid="button-save-pregnancy"
                  >
                    Save Result
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}
      {/* NIHSS Calculator */}
      {activeCalculator === 'nihss' && (
        <Card className="elevation-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Zap className="h-5 w-5" />
              <span>NIH Stroke Scale (NIHSS)</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...nihssForm}>
              <form onSubmit={nihssForm.handleSubmit(handleNIHSSCalculation)} className="space-y-4">
                <FormField
                  control={nihssForm.control}
                  name="consciousness"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Level of Consciousness</FormLabel>
                      <Select onValueChange={(value) => field.onChange(parseInt(value))}>
                        <FormControl>
                          <SelectTrigger data-testid="select-consciousness">
                            <SelectValue placeholder="Select level" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="0">Alert (0)</SelectItem>
                          <SelectItem value="1">Not alert but arousable (1)</SelectItem>
                          <SelectItem value="2">Not alert, requires repeated stimulation (2)</SelectItem>
                          <SelectItem value="3">Responds only with reflex (3)</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={nihssForm.control}
                  name="gaze"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Best Gaze</FormLabel>
                      <Select onValueChange={(value) => field.onChange(parseInt(value))}>
                        <FormControl>
                          <SelectTrigger data-testid="select-gaze">
                            <SelectValue placeholder="Select response" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="0">Normal (0)</SelectItem>
                          <SelectItem value="1">Partial gaze palsy (1)</SelectItem>
                          <SelectItem value="2">Forced deviation (2)</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={nihssForm.control}
                  name="facialPalsy"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Facial Palsy</FormLabel>
                      <Select onValueChange={(value) => field.onChange(parseInt(value))}>
                        <FormControl>
                          <SelectTrigger data-testid="select-facial-palsy">
                            <SelectValue placeholder="Select response" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="0">Normal (0)</SelectItem>
                          <SelectItem value="1">Minor paralysis (1)</SelectItem>
                          <SelectItem value="2">Partial paralysis (2)</SelectItem>
                          <SelectItem value="3">Complete paralysis (3)</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border-2 border-emergency-red shadow-sm">
                  <div className="text-center">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">NIHSS Score (Partial)</span>
                    <div className="text-4xl font-bold text-emergency-red dark:text-red-400 my-2" data-testid="text-nihss-score">
                      {nihssScore}
                    </div>
                    <span className="text-lg font-medium text-gray-700 dark:text-gray-300">/ 42</span>
                  </div>
                </div>

                <p className="text-xs text-gray-500">*This is a simplified version. Full assessment includes all 11 items.</p>

                <div className="flex space-x-2">
                  <Button type="submit" className="flex-1" data-testid="button-calculate-nihss">
                    Calculate NIHSS
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => saveResultMutation.mutate({
                      calculatorType: 'nihss',
                      results: { score: nihssScore, ...nihssForm.getValues() }
                    })}
                    disabled={saveResultMutation.isPending || !assessmentId}
                    data-testid="button-save-nihss"
                  >
                    Save Result
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}
      {/* Body Weight Calculator */}
      {activeCalculator === 'bodyweight' && (
        <Card className="elevation-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Weight className="h-5 w-5" />
              <span>Body Weight Calculator</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...bodyWeightForm}>
              <form onSubmit={bodyWeightForm.handleSubmit(handleBodyWeightCalculation)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={bodyWeightForm.control}
                    name="height"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Height (cm)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="e.g. 170"
                            data-testid="input-height"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={bodyWeightForm.control}
                    name="actualWeight"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Actual Weight (kg)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="e.g. 70"
                            data-testid="input-actual-weight"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={bodyWeightForm.control}
                    name="gender"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Gender</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-gender-weight">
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
                </div>

                {bodyWeightResults && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Ideal Body Weight</span>
                      <div className="text-xl font-medium text-gray-900 dark:text-gray-100" data-testid="text-ideal-weight">
                        {bodyWeightResults.idealWeight} kg
                      </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Adjusted Body Weight</span>
                      <div className="text-xl font-medium text-gray-900 dark:text-gray-100" data-testid="text-adjusted-weight">
                        {bodyWeightResults.adjustedWeight} kg
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex space-x-2">
                  <Button type="submit" className="flex-1" data-testid="button-calculate-weight">
                    Calculate Body Weights
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => bodyWeightResults && saveResultMutation.mutate({
                      calculatorType: 'bodyweight',
                      results: { ...bodyWeightResults, ...bodyWeightForm.getValues() }
                    })}
                    disabled={saveResultMutation.isPending || !assessmentId || !bodyWeightResults}
                    data-testid="button-save-weight"
                  >
                    Save Result
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
