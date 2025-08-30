import type { Assessment, Patient } from '@shared/schema';

export interface ATMISTData {
  age: string;
  trauma: string;
  mechanism: string;
  illness: string;
  symptoms: string;
  vitals: string;
  treatment: string;
  triageLevel: string;
  destination: string;
}

export function generateATMISTReport(patient: Patient, assessment: Assessment): ATMISTData {
  const currentTime = new Date();
  const eta = new Date(currentTime.getTime() + 30 * 60000); // 30 minutes from now

  const triageLevelMap: Record<string, string> = {
    'l1': 'L1 - Resuscitation (Red)',
    'l2': 'L2 - Emergency (Red)', 
    'l3': 'L3 - Urgent (Yellow)',
    'l4': 'L4 - Early Care (Green)',
    'l5': 'L5 - Routine (Green)',
    'oscc': 'OSCC',
    'decontamination': 'Decontamination',
    'isolation': 'Isolation'
  };

  const genderText = patient.gender === 'male' ? 'male' : 'female';
  
  // Age & Time
  const age = `${patient.age}-year-old ${genderText} patient. Incident occurred at ${currentTime.toLocaleTimeString('en-MY', { 
    hour12: false, 
    hour: '2-digit', 
    minute: '2-digit' 
  })}, ETA to hospital ${eta.toLocaleTimeString('en-MY', { 
    hour12: false, 
    hour: '2-digit', 
    minute: '2-digit' 
  })}.`;

  // Trauma/Treatment
  const trauma = assessment.majorTrauma 
    ? `Traumatic presentation with major trauma. Primary complaint: ${assessment.primaryComplaint}. ${assessment.complaintDetails || ''}`
    : `Non-traumatic presentation. Primary complaint: ${assessment.primaryComplaint}. ${assessment.complaintDetails || ''}`;

  // Mechanism
  const mechanism = assessment.complaintDetails || 
    `Patient presenting with ${assessment.primaryComplaint}. Detailed mechanism assessment pending.`;

  // Generate medical history
  const generateMedicalHistory = (assessment: Assessment): string => {
    const conditions = [];
    
    if (assessment.hypertension) conditions.push("Hypertension");
    if (assessment.diabetesType1) conditions.push("Diabetes Type 1");
    if (assessment.diabetesType2) conditions.push("Diabetes Type 2");
    if (assessment.dyslipidemia) conditions.push("Dyslipidemia");
    if (assessment.bronchialAsthma) conditions.push("Bronchial Asthma");
    if (assessment.ischemicHeartDisease) conditions.push("Ischemic Heart Disease");
    if (assessment.tripleVesselDisease) conditions.push("Triple Vessel Disease");
    if (assessment.cancer) conditions.push("Cancer");
    if (assessment.hyperthyroidism) conditions.push("Hyperthyroidism");
    if (assessment.heartFailure) conditions.push("Heart Failure");
    if (assessment.chronicKidneyDisease) conditions.push("Chronic Kidney Disease");
    if (assessment.endStageRenalFailure) conditions.push("End Stage Renal Failure");
    if (assessment.stroke) conditions.push("Stroke");
    if (assessment.epilepsy) conditions.push("Epilepsy");
    if (assessment.chronicObstructivePulmonaryDisease) conditions.push("COPD");
    if (assessment.atrialpFibrillation) conditions.push("Atrial Fibrillation");
    if (assessment.hepatitis) conditions.push("Hepatitis");
    if (assessment.tuberculosis) conditions.push("Tuberculosis");
    
    if (assessment.otherMedicalHistory && assessment.otherMedicalHistory.trim()) {
      conditions.push(assessment.otherMedicalHistory.trim());
    }
    
    return conditions.length > 0 ? ` Past medical history: ${conditions.join(", ")}.` : '';
  };

  // Illness/Injury Pattern
  const medicalHistory = generateMedicalHistory(assessment);
  const illness = `Patient conscious and ${assessment.alteredConsciousness ? 'with altered consciousness' : 'alert'}. ${
    assessment.severePain ? 'Experiencing severe pain.' : ''
  } ${assessment.majorTrauma ? 'Signs of trauma noted.' : 'No obvious trauma observed.'}${medicalHistory}`;

  // Signs/Symptoms - structured format
  const generateStructuredSymptoms = (assessment: Assessment): string => {
    const structuredSymptoms = [];
    
    // Helper function to format duration
    const formatDuration = (duration: number | null, unit: string | null) => {
      if (!duration || !unit) return '';
      return ` (${duration} ${unit})`;
    };

    // Add structured symptoms with duration
    if (assessment.symptom1 && assessment.symptom1.trim()) {
      const duration = formatDuration(assessment.symptom1Duration, assessment.symptom1DurationUnit);
      structuredSymptoms.push(`${assessment.symptom1}${duration}`);
    }
    
    if (assessment.symptom2 && assessment.symptom2.trim()) {
      const duration = formatDuration(assessment.symptom2Duration, assessment.symptom2DurationUnit);
      structuredSymptoms.push(`${assessment.symptom2}${duration}`);
    }
    
    if (assessment.symptom3 && assessment.symptom3.trim()) {
      const duration = formatDuration(assessment.symptom3Duration, assessment.symptom3DurationUnit);
      structuredSymptoms.push(`${assessment.symptom3}${duration}`);
    }
    
    if (assessment.symptom4 && assessment.symptom4.trim()) {
      const duration = formatDuration(assessment.symptom4Duration, assessment.symptom4DurationUnit);
      structuredSymptoms.push(`${assessment.symptom4}${duration}`);
    }
    
    // Add emergency parameters
    const emergencySymptoms = [];
    if (assessment.severePain) emergencySymptoms.push('severe pain');
    if (assessment.breathingIssues) emergencySymptoms.push('breathing difficulties');
    if (assessment.alteredConsciousness) emergencySymptoms.push('altered consciousness');
    
    // Combine structured symptoms with emergency parameters
    const allSymptoms = [...structuredSymptoms, ...emergencySymptoms];
    
    return allSymptoms.length > 0 
      ? `Primary complaint: ${assessment.primaryComplaint}. Symptoms: ${allSymptoms.join(', ')}`
      : `Primary symptoms: ${assessment.primaryComplaint}`;
  };

  const symptoms = generateStructuredSymptoms(assessment);

  // Vital Signs
  const vitals = [
    assessment.systolic && assessment.diastolic ? `BP: ${assessment.systolic}/${assessment.diastolic} mmHg` : '',
    assessment.pulse ? `HR: ${assessment.pulse} bpm` : '',
    assessment.spo2 ? `SpO2: ${assessment.spo2}%${assessment.oxygenTherapy ? ' (on oxygen)' : ''}` : '',
    assessment.respiratoryRate ? `RR: ${assessment.respiratoryRate} rpm` : '',
    assessment.bloodGlucose ? `Blood Glucose: ${assessment.bloodGlucose} mmol/L` : ''
  ].filter(Boolean).join(', ');

  // Treatment Given
  const treatments = [
    assessment.ivFluids ? 'IV access established with fluid resuscitation' : '',
    assessment.oxygenTherapy ? 'Oxygen therapy commenced' : '',
    assessment.medications ? 'Medications administered as per protocol' : '',
    assessment.immobilization ? 'Immobilization/splinting applied' : '',
    assessment.woundCare ? 'Wound care and dressing applied' : '',
    assessment.cpr ? 'CPR/resuscitation performed' : '',
    assessment.managementDetails || ''
  ].filter(Boolean);

  const treatment = treatments.length > 0 
    ? treatments.join('. ') + '.'
    : 'No specific interventions performed at this time.';

  // Triage Level
  const triageLevel = triageLevelMap[assessment.triageLevel] || assessment.triageLevel;

  // Destination
  const destination = `Destination: ${assessment.destination}`;

  return {
    age,
    trauma,
    mechanism,
    illness,
    symptoms,
    vitals,
    treatment,
    triageLevel,
    destination
  };
}

// Template for manual ATMIST report creation
export function createATMISTTemplate(): ATMISTData {
  return {
    age: '[Age]-year-old [Gender] patient. Incident occurred at [Time], ETA to hospital [ETA].',
    trauma: '[Trauma/Non-trauma] presentation. Primary complaint: [Complaint]. [Additional details]',
    mechanism: '[Mechanism of injury/onset details]',
    illness: 'Patient [conscious state]. [Additional clinical observations]',
    symptoms: 'Primary symptoms: [List symptoms]',
    vitals: 'BP: [Systolic/Diastolic] mmHg, HR: [Rate] bpm, SpO2: [Percentage]%, RR: [Rate] rpm',
    treatment: '[List all interventions and treatments provided]',
    triageLevel: '[Triage level and color]',
    destination: 'Destination: [Hospital/Facility name]'
  };
}

// Validation for ATMIST completeness
export function validateATMISTCompleteness(atmistData: ATMISTData): {
  isComplete: boolean;
  missingFields: string[];
} {
  const requiredFields: (keyof ATMISTData)[] = [
    'age', 'trauma', 'mechanism', 'illness', 'symptoms', 'vitals', 'treatment', 'triageLevel', 'destination'
  ];

  const missingFields: string[] = [];

  requiredFields.forEach(field => {
    if (!atmistData[field] || atmistData[field].trim() === '') {
      missingFields.push(field);
    }
  });

  return {
    isComplete: missingFields.length === 0,
    missingFields
  };
}
