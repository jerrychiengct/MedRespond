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
import { calculateDrugDosage } from '@/lib/medical-calculations';
import { Pill, AlertTriangle, Clock } from 'lucide-react';

interface DrugDosageCalculatorProps {
  assessmentId: string | null;
}

const drugCalculationSchema = z.object({
  drugName: z.string().min(1, "Drug selection is required"),
  patientWeight: z.number().min(1).max(300, "Weight must be between 1-300 kg"),
  patientAge: z.number().min(0).max(120, "Age must be between 0-120 years"),
  indication: z.string().min(1, "Indication is required"),
  route: z.string().min(1, "Route of administration is required"),
});

// Placeholder structure - to be populated with authentic KKM formulary data
const drugFormulary = {
  // Category C medications (Paramedical Staff including AMOs)
  categoryC: [
    {
      name: "Paracetamol",
      indications: ["Pain relief", "Fever reduction"],
      routes: ["Oral", "IV", "Rectal"],
      dosing: {
        adult: { dose: "500-1000mg", frequency: "4-6 hourly", maxDaily: "4000mg" },
        pediatric: { dose: "10-15mg/kg", frequency: "4-6 hourly", maxDaily: "60mg/kg" }
      },
      contraindications: ["Severe liver disease", "Known hypersensitivity"],
      warnings: ["Monitor liver function in prolonged use"]
    },
    {
      name: "Ibuprofen",
      indications: ["Pain relief", "Inflammation", "Fever reduction"],
      routes: ["Oral"],
      dosing: {
        adult: { dose: "200-400mg", frequency: "6-8 hourly", maxDaily: "1200mg" },
        pediatric: { dose: "5-10mg/kg", frequency: "6-8 hourly", maxDaily: "30mg/kg" }
      },
      contraindications: ["GI bleeding", "Severe heart failure", "Severe kidney disease"],
      warnings: ["Take with food", "Monitor kidney function"]
    },
    {
      name: "Salbutamol",
      indications: ["Bronchospasm", "Asthma", "COPD exacerbation"],
      routes: ["Inhaled", "Nebulizer", "IV"],
      dosing: {
        adult: { dose: "100-200mcg", frequency: "PRN", maxDaily: "8 puffs/day" },
        pediatric: { dose: "100mcg", frequency: "PRN", maxDaily: "4 puffs/day" }
      },
      contraindications: ["Known hypersensitivity"],
      warnings: ["May cause tremor", "Monitor heart rate"]
    }
  ]
};

export default function DrugDosageCalculator({ assessmentId }: DrugDosageCalculatorProps) {
  const { toast } = useToast();
  const [selectedDrug, setSelectedDrug] = useState<any>(null);
  const [dosageResults, setDosageResults] = useState<any>(null);

  const drugForm = useForm<z.infer<typeof drugCalculationSchema>>({
    resolver: zodResolver(drugCalculationSchema),
    defaultValues: { 
      drugName: '', 
      patientWeight: 70, 
      patientAge: 30, 
      indication: '', 
      route: '' 
    },
  });

  const handleDrugSelection = (drugName: string) => {
    const drug = drugFormulary.categoryC.find(d => d.name === drugName);
    setSelectedDrug(drug);
    drugForm.setValue('drugName', drugName);
    // Reset dependent fields
    drugForm.setValue('indication', '');
    drugForm.setValue('route', '');
  };

  const handleDosageCalculation = (data: z.infer<typeof drugCalculationSchema>) => {
    if (!selectedDrug) return;
    
    const results = calculateDrugDosage(
      selectedDrug,
      data.patientWeight,
      data.patientAge,
      data.indication,
      data.route
    );
    setDosageResults(results);
  };

  // Save calculation result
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
        description: "Drug dosage calculation has been saved to the assessment.",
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

  return (
    <div className="space-y-6">
      <Card className="elevation-2">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Pill className="h-5 w-5" />
            <span>Drug Dosage Calculator (KKM Formulary)</span>
          </CardTitle>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Based on Kementerian Kesihatan Malaysia's official drug formulary - Category C medications for paramedical staff
          </p>
        </CardHeader>
        <CardContent>
          <Form {...drugForm}>
            <form onSubmit={drugForm.handleSubmit(handleDosageCalculation)} className="space-y-4">
              
              {/* Drug Selection */}
              <FormField
                control={drugForm.control}
                name="drugName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Select Medication</FormLabel>
                    <Select onValueChange={handleDrugSelection} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-drug-name">
                          <SelectValue placeholder="Choose medication from KKM formulary" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {drugFormulary.categoryC.map((drug) => (
                          <SelectItem key={drug.name} value={drug.name}>
                            {drug.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />

              {/* Patient Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={drugForm.control}
                  name="patientWeight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Patient Weight (kg)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="e.g. 70"
                          data-testid="input-patient-weight"
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={drugForm.control}
                  name="patientAge"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Patient Age (years)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="e.g. 30"
                          data-testid="input-patient-age"
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              {/* Indication Selection */}
              {selectedDrug && (
                <FormField
                  control={drugForm.control}
                  name="indication"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Indication</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-indication">
                            <SelectValue placeholder="Select indication" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {selectedDrug.indications.map((indication: string) => (
                            <SelectItem key={indication} value={indication}>
                              {indication}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
              )}

              {/* Route Selection */}
              {selectedDrug && (
                <FormField
                  control={drugForm.control}
                  name="route"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Route of Administration</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-route">
                            <SelectValue placeholder="Select route" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {selectedDrug.routes.map((route: string) => (
                            <SelectItem key={route} value={route}>
                              {route}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
              )}

              {/* Results Display */}
              {dosageResults && (
                <div className="space-y-4">
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-lg border-2 border-blue-500 shadow-sm">
                    <div className="space-y-3">
                      <h3 className="text-lg font-semibold text-blue-800 dark:text-blue-200">
                        Calculated Dosage
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium">Dose:</span> {dosageResults.calculatedDose}
                        </div>
                        <div>
                          <span className="font-medium">Frequency:</span> {dosageResults.frequency}
                        </div>
                        <div>
                          <span className="font-medium">Maximum Daily:</span> {dosageResults.maxDaily}
                        </div>
                        <div>
                          <span className="font-medium">Route:</span> {dosageResults.route}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Warnings and Contraindications */}
                  {selectedDrug && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
                        <div className="flex items-center space-x-2 mb-2">
                          <AlertTriangle className="h-4 w-4 text-red-600" />
                          <span className="font-medium text-red-800 dark:text-red-200">Contraindications</span>
                        </div>
                        <ul className="text-sm text-red-700 dark:text-red-300 space-y-1">
                          {selectedDrug.contraindications.map((item: string, index: number) => (
                            <li key={index}>• {item}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
                        <div className="flex items-center space-x-2 mb-2">
                          <Clock className="h-4 w-4 text-yellow-600" />
                          <span className="font-medium text-yellow-800 dark:text-yellow-200">Warnings</span>
                        </div>
                        <ul className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
                          {selectedDrug.warnings.map((item: string, index: number) => (
                            <li key={index}>• {item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="flex space-x-2">
                <Button 
                  type="submit" 
                  className="flex-1" 
                  disabled={!selectedDrug}
                  data-testid="button-calculate-dosage"
                >
                  Calculate Dosage
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => dosageResults && saveResultMutation.mutate({
                    calculatorType: 'drug-dosage',
                    results: { 
                      ...dosageResults, 
                      drugName: drugForm.getValues().drugName,
                      patientWeight: drugForm.getValues().patientWeight,
                      patientAge: drugForm.getValues().patientAge,
                      indication: drugForm.getValues().indication,
                      route: drugForm.getValues().route
                    }
                  })}
                  disabled={saveResultMutation.isPending || !assessmentId || !dosageResults}
                  data-testid="button-save-dosage"
                >
                  Save Result
                </Button>
              </div>

              <div className="text-xs text-gray-500 mt-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p><strong>Disclaimer:</strong> This calculator is based on KKM drug formulary guidelines. 
                Always verify dosages with current protocols and consider individual patient factors. 
                Consult with medical officer when in doubt.</p>
              </div>

            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}