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

// Malaysian Triage Scale 2022 Implementation
export function calculateMalaysianTriageScale(vitals: {
  systolic?: number;
  diastolic?: number;
  pulse?: number;
  spo2?: number;
  respiratoryRate?: number;
  bloodGlucose?: number;
  painScore?: number;
}, emergencyParams: {
  airwayCompromise: boolean;
  breathingIssues: boolean;
  circulatoryShock: boolean;
  alteredConsciousness: boolean;
  majorTrauma: boolean;
  severePain: boolean;
}): { level: 1 | 2 | 3 | 4 | 5; description: string; color: string; timeTarget: string } {
  
  // Level 1 - Immediate (Red Zone)
  if (emergencyParams.airwayCompromise || 
      emergencyParams.circulatoryShock ||
      (vitals.systolic && vitals.systolic < 70) ||
      (vitals.pulse && vitals.pulse > 150) ||
      (vitals.spo2 && vitals.spo2 < 85) ||
      (vitals.respiratoryRate && (vitals.respiratoryRate < 8 || vitals.respiratoryRate > 35))) {
    return {
      level: 1,
      description: "Immediate - Life threatening condition",
      color: "red",
      timeTarget: "Immediate"
    };
  }
  
  // Level 2 - Urgent (Orange Zone)
  if (emergencyParams.breathingIssues ||
      emergencyParams.alteredConsciousness ||
      emergencyParams.majorTrauma ||
      (vitals.systolic && (vitals.systolic < 90 || vitals.systolic > 200)) ||
      (vitals.pulse && (vitals.pulse < 50 || vitals.pulse > 120)) ||
      (vitals.spo2 && vitals.spo2 < 90) ||
      (vitals.painScore && vitals.painScore >= 8)) {
    return {
      level: 2,
      description: "Urgent - Potentially life threatening",
      color: "orange", 
      timeTarget: "Within 15 minutes"
    };
  }
  
  // Level 3 - Less Urgent (Yellow Zone)
  if (emergencyParams.severePain ||
      (vitals.systolic && (vitals.systolic < 100 || vitals.systolic > 180)) ||
      (vitals.pulse && (vitals.pulse < 60 || vitals.pulse > 100)) ||
      (vitals.spo2 && vitals.spo2 < 95) ||
      (vitals.painScore && vitals.painScore >= 5)) {
    return {
      level: 3,
      description: "Less Urgent - Stable condition requiring treatment",
      color: "yellow",
      timeTarget: "Within 60 minutes"
    };
  }
  
  // Level 4 - Non-urgent (Green Zone)  
  if ((vitals.painScore && vitals.painScore >= 3) ||
      (vitals.pulse && (vitals.pulse < 70 || vitals.pulse > 90))) {
    return {
      level: 4,
      description: "Non-urgent - Stable condition",
      color: "green",
      timeTarget: "Within 2 hours"
    };
  }
  
  // Level 5 - Self Care (Blue Zone)
  return {
    level: 5,
    description: "Self Care - Minor condition",
    color: "blue",
    timeTarget: "Within 4 hours"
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
}): { isValid: boolean; warnings: string[]; criticalAlerts: string[] } {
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

  // Separate critical alerts for immediate attention
  const criticalAlerts: string[] = [];
  warnings.forEach(warning => {
    if (warning.includes('Severe') || warning.includes('Critical')) {
      criticalAlerts.push(warning);
    }
  });

  return { isValid, warnings, criticalAlerts };
}

// ATMIST Report Generator - Malaysian Standard
export function generateATMISTReport(patientData: {
  age?: number;
  gender?: string;
  primaryComplaint: string;
  vitals: {
    systolic?: number;
    diastolic?: number;
    pulse?: number;
    spo2?: number;
    respiratoryRate?: number;
    bloodGlucose?: number;
    painScore?: number;
  };
  emergencyParams: {
    airwayCompromise: boolean;
    breathingIssues: boolean;
    circulatoryShock: boolean;
    alteredConsciousness: boolean;
    majorTrauma: boolean;
    severePain: boolean;
  };
  management: {
    ivFluids: boolean;
    oxygenTherapy: boolean;
    medications: boolean;
    immobilization: boolean;
    woundCare: boolean;
    cpr: boolean;
    managementDetails?: string;
  };
  triageLevel: string;
  destination: string;
}): string {
  
  const triage = calculateMalaysianTriageScale(patientData.vitals, patientData.emergencyParams);
  
  const report = [
    "=== ATMIST HANDOVER REPORT ===",
    "",
    `AGE & GENDER: ${patientData.age || 'Unknown'} years old ${patientData.gender || 'Unknown'}`,
    "",
    `TRAUMA: ${patientData.emergencyParams.majorTrauma ? 'YES - Major trauma suspected' : 'NO - No significant trauma'}`,
    "",
    `MECHANISM: ${patientData.primaryComplaint}`,
    "",
    `ILLNESS: ${patientData.primaryComplaint}`,
    "",
    "SYMPTOMS & SIGNS:",
    `• Primary Complaint: ${patientData.primaryComplaint}`,
    `• Consciousness: ${patientData.emergencyParams.alteredConsciousness ? 'ALTERED' : 'Alert'}`,
    `• Airway: ${patientData.emergencyParams.airwayCompromise ? 'COMPROMISED' : 'Patent'}`,
    `• Breathing: ${patientData.emergencyParams.breathingIssues ? 'COMPROMISED' : 'Adequate'}`,
    `• Circulation: ${patientData.emergencyParams.circulatoryShock ? 'SHOCK PRESENT' : 'Stable'}`,
    "",
    "VITAL SIGNS:",
    `• BP: ${patientData.vitals.systolic || 'Not recorded'}/${patientData.vitals.diastolic || 'Not recorded'} mmHg`,
    `• HR: ${patientData.vitals.pulse || 'Not recorded'} bpm`,
    `• SpO2: ${patientData.vitals.spo2 || 'Not recorded'}%`,
    `• RR: ${patientData.vitals.respiratoryRate || 'Not recorded'} rpm`,
    `• BGL: ${patientData.vitals.bloodGlucose || 'Not recorded'} mmol/L`,
    `• Pain Score: ${patientData.vitals.painScore || 'Not recorded'}/10`,
    "",
    "TREATMENT:",
    `• IV Access: ${patientData.management.ivFluids ? 'YES' : 'NO'}`,
    `• Oxygen: ${patientData.management.oxygenTherapy ? 'YES' : 'NO'}`,
    `• Medications: ${patientData.management.medications ? 'YES' : 'NO'}`,
    `• Immobilization: ${patientData.management.immobilization ? 'YES' : 'NO'}`,
    `• Wound Care: ${patientData.management.woundCare ? 'YES' : 'NO'}`,
    `• CPR: ${patientData.management.cpr ? 'YES' : 'NO'}`,
    ...(patientData.management.managementDetails ? [`• Additional: ${patientData.management.managementDetails}`] : []),
    "",
    `TRIAGE: ${triage.description} (Level ${triage.level})`,
    `DESTINATION: ${patientData.destination}`,
    "",
    `Report generated: ${new Date().toLocaleString('en-MY', { 
      timeZone: 'Asia/Kuala_Lumpur',
      day: '2-digit',
      month: '2-digit', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })} MYT`,
    "",
    "=== END ATMIST REPORT ==="
  ];
  
  return report.join('\n');
}
