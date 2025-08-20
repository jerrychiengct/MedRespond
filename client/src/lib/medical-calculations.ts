// Glasgow Coma Scale Calculator
export function calculateGCS(eyeOpening: number, verbalResponse: number, motorResponse: number): number {
  return eyeOpening + verbalResponse + motorResponse;
}

// Pregnancy Age Calculator
export function calculatePregnancyAge(lmpDate: Date): { gestationalAge: string; dueDate: string } {
  const currentDate = new Date();
  const timeDiff = currentDate.getTime() - lmpDate.getTime();
  const daysDiff = Math.floor(timeDiff / (1000 * 3600 * 24));
  
  // Calculate gestational age
  const weeks = Math.floor(daysDiff / 7);
  const days = daysDiff % 7;
  const gestationalAge = `${weeks} weeks, ${days} days`;
  
  // Calculate due date (280 days from LMP)
  const dueDate = new Date(lmpDate);
  dueDate.setDate(dueDate.getDate() + 280);
  const dueDateString = dueDate.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
  
  return {
    gestationalAge,
    dueDate: dueDateString
  };
}

// Drug Dosage Calculator
export function calculateDrugDosage(
  drug: any,
  weight: number,
  age: number,
  indication: string,
  route: string
): {
  calculatedDose: string;
  frequency: string;
  maxDaily: string;
  route: string;
  patientCategory: string;
} {
  const isAdult = age >= 18;
  const dosing = isAdult ? drug.dosing.adult : drug.dosing.pediatric;
  
  let calculatedDose = dosing.dose;
  
  // Calculate weight-based dosing for pediatric patients
  if (!isAdult && dosing.dose.includes('mg/kg')) {
    const baseValue = parseFloat(dosing.dose.match(/(\d+(?:\.\d+)?)/)?.[1] || '0');
    const calculatedValue = (baseValue * weight).toFixed(1);
    calculatedDose = `${calculatedValue}mg`;
  }
  
  // Calculate weight-based dosing for adult patients if dose contains mg/kg
  if (isAdult && dosing.dose.includes('mg/kg')) {
    const baseValue = parseFloat(dosing.dose.match(/(\d+(?:\.\d+)?)/)?.[1] || '0');
    const calculatedValue = (baseValue * weight).toFixed(1);
    calculatedDose = `${calculatedValue}mg`;
  }
  
  return {
    calculatedDose,
    frequency: dosing.frequency,
    maxDaily: dosing.maxDaily,
    route,
    patientCategory: isAdult ? 'Adult' : 'Pediatric'
  };
}

// Body Weight Calculators
export function calculateBodyWeights(height: number, actualWeight: number, gender: 'male' | 'female'): {
  idealWeight: number;
  adjustedWeight: number;
} {
  // Ideal Body Weight calculation (Devine formula)
  let idealWeight: number;
  if (gender === 'male') {
    idealWeight = 50 + (2.3 * ((height - 152.4) / 2.54));
  } else {
    idealWeight = 45.5 + (2.3 * ((height - 152.4) / 2.54));
  }
  
  // Round to 1 decimal place
  idealWeight = Math.round(idealWeight * 10) / 10;
  
  // Adjusted Body Weight calculation
  // AdjBW = IBW + 0.4 * (Actual Weight - IBW)
  let adjustedWeight: number;
  if (actualWeight > idealWeight) {
    adjustedWeight = idealWeight + 0.4 * (actualWeight - idealWeight);
  } else {
    adjustedWeight = actualWeight;
  }
  
  // Round to 1 decimal place
  adjustedWeight = Math.round(adjustedWeight * 10) / 10;
  
  return {
    idealWeight,
    adjustedWeight
  };
}

// Validation functions for medical ranges
export function validateVitalSigns(vitals: {
  systolic?: number;
  diastolic?: number;
  pulse?: number;
  spo2?: number;
  respiratoryRate?: number;
  bloodGlucose?: number;
}): { isValid: boolean; warnings: string[] } {
  const warnings: string[] = [];
  let isValid = true;

  // Blood pressure validation
  if (vitals.systolic && vitals.diastolic) {
    if (vitals.systolic <= vitals.diastolic) {
      warnings.push('Systolic pressure should be higher than diastolic pressure');
      isValid = false;
    }
    if (vitals.systolic < 70 || vitals.systolic > 250) {
      warnings.push('Systolic pressure outside normal range (70-250 mmHg)');
    }
    if (vitals.diastolic < 40 || vitals.diastolic > 150) {
      warnings.push('Diastolic pressure outside normal range (40-150 mmHg)');
    }
  }

  // Heart rate validation
  if (vitals.pulse) {
    if (vitals.pulse < 30) {
      warnings.push('Severe bradycardia detected (HR < 30 bpm)');
    } else if (vitals.pulse < 50) {
      warnings.push('Bradycardia detected (HR < 50 bpm)');
    } else if (vitals.pulse > 150) {
      warnings.push('Severe tachycardia detected (HR > 150 bpm)');
    } else if (vitals.pulse > 100) {
      warnings.push('Tachycardia detected (HR > 100 bpm)');
    }
  }

  // SpO2 validation
  if (vitals.spo2) {
    if (vitals.spo2 < 90) {
      warnings.push('Critical hypoxemia detected (SpO2 < 90%)');
    } else if (vitals.spo2 < 95) {
      warnings.push('Hypoxemia detected (SpO2 < 95%)');
    }
  }

  // Respiratory rate validation
  if (vitals.respiratoryRate) {
    if (vitals.respiratoryRate < 8) {
      warnings.push('Severe hypoventilation detected (RR < 8 rpm)');
    } else if (vitals.respiratoryRate < 12) {
      warnings.push('Hypoventilation detected (RR < 12 rpm)');
    } else if (vitals.respiratoryRate > 30) {
      warnings.push('Severe hyperventilation detected (RR > 30 rpm)');
    } else if (vitals.respiratoryRate > 20) {
      warnings.push('Hyperventilation detected (RR > 20 rpm)');
    }
  }

  // Blood glucose validation
  if (vitals.bloodGlucose) {
    if (vitals.bloodGlucose < 3.0) {
      warnings.push('Severe hypoglycemia detected (BGL < 3.0 mmol/L)');
    } else if (vitals.bloodGlucose < 4.0) {
      warnings.push('Hypoglycemia detected (BGL < 4.0 mmol/L)');
    } else if (vitals.bloodGlucose > 15.0) {
      warnings.push('Severe hyperglycemia detected (BGL > 15.0 mmol/L)');
    } else if (vitals.bloodGlucose > 11.0) {
      warnings.push('Hyperglycemia detected (BGL > 11.0 mmol/L)');
    }
  }

  return { isValid, warnings };
}
