import { type Patient, type Assessment, type CalculatorResult, type InsertPatient, type InsertAssessment, type InsertCalculatorResult, type PatientWithAssessment, type ATMISTData } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Patient operations
  createPatient(patient: InsertPatient): Promise<Patient>;
  getPatient(id: string): Promise<Patient | undefined>;
  updatePatient(id: string, patient: Partial<InsertPatient>): Promise<Patient | undefined>;
  
  // Assessment operations
  createAssessment(assessment: InsertAssessment): Promise<Assessment>;
  getAssessment(id: string): Promise<Assessment | undefined>;
  updateAssessment(id: string, assessment: Partial<InsertAssessment>): Promise<Assessment | undefined>;
  getAssessmentByPatientId(patientId: string): Promise<Assessment | undefined>;
  
  // Calculator results
  createCalculatorResult(result: InsertCalculatorResult): Promise<CalculatorResult>;
  getCalculatorResultsByAssessmentId(assessmentId: string): Promise<CalculatorResult[]>;
  
  // Combined operations
  getPatientWithAssessment(patientId: string): Promise<PatientWithAssessment | undefined>;
  generateATMISTReport(assessmentId: string): Promise<ATMISTData | undefined>;
}

export class MemStorage implements IStorage {
  private patients: Map<string, Patient> = new Map();
  private assessments: Map<string, Assessment> = new Map();
  private calculatorResults: Map<string, CalculatorResult> = new Map();

  async createPatient(insertPatient: InsertPatient): Promise<Patient> {
    const id = randomUUID();
    const patient: Patient = {
      id,
      age: insertPatient.age ?? null,
      gender: insertPatient.gender ?? null,
      ethnic: insertPatient.ethnic ?? null,
      createdAt: new Date(),
    };
    this.patients.set(id, patient);
    return patient;
  }

  async getPatient(id: string): Promise<Patient | undefined> {
    return this.patients.get(id);
  }

  async updatePatient(id: string, updateData: Partial<InsertPatient>): Promise<Patient | undefined> {
    const existing = this.patients.get(id);
    if (!existing) return undefined;
    
    const updated: Patient = { ...existing, ...updateData };
    this.patients.set(id, updated);
    return updated;
  }

  async createAssessment(insertAssessment: InsertAssessment): Promise<Assessment> {
    const id = randomUUID();
    const assessment: Assessment = {
      ...insertAssessment,
      id,
      age: insertAssessment.age ?? null,
      gender: insertAssessment.gender ?? null,
      ethnic: insertAssessment.ethnic ?? null,
      createdAt: new Date(),
      patientId: insertAssessment.patientId || null,
      complaintDetails: insertAssessment.complaintDetails || null,
      symptom1: insertAssessment.symptom1 || null,
      symptom1Duration: insertAssessment.symptom1Duration || null,
      symptom1DurationUnit: insertAssessment.symptom1DurationUnit || null,
      symptom2: insertAssessment.symptom2 || null,
      symptom2Duration: insertAssessment.symptom2Duration || null,
      symptom2DurationUnit: insertAssessment.symptom2DurationUnit || null,
      symptom3: insertAssessment.symptom3 || null,
      symptom3Duration: insertAssessment.symptom3Duration || null,
      symptom3DurationUnit: insertAssessment.symptom3DurationUnit || null,
      symptom4: insertAssessment.symptom4 || null,
      symptom4Duration: insertAssessment.symptom4Duration || null,
      symptom4DurationUnit: insertAssessment.symptom4DurationUnit || null,
      otherMedicalHistory: insertAssessment.otherMedicalHistory || null,
      managementDetails: insertAssessment.managementDetails || null,
      // Handle boolean fields with proper defaults
      hypertension: insertAssessment.hypertension ?? false,
      diabetesType1: insertAssessment.diabetesType1 ?? false,
      diabetesType2: insertAssessment.diabetesType2 ?? false,
      dyslipidemia: insertAssessment.dyslipidemia ?? false,
      bronchialAsthma: insertAssessment.bronchialAsthma ?? false,
      ischemicHeartDisease: insertAssessment.ischemicHeartDisease ?? false,
      tripleVesselDisease: insertAssessment.tripleVesselDisease ?? false,
      cancer: insertAssessment.cancer ?? false,
      hyperthyroidism: insertAssessment.hyperthyroidism ?? false,
      heartFailure: insertAssessment.heartFailure ?? false,
      chronicKidneyDisease: insertAssessment.chronicKidneyDisease ?? false,
      endStageRenalFailure: insertAssessment.endStageRenalFailure ?? false,
      stroke: insertAssessment.stroke ?? false,
      epilepsy: insertAssessment.epilepsy ?? false,
      chronicObstructivePulmonaryDisease: insertAssessment.chronicObstructivePulmonaryDisease ?? false,
      atrialpFibrillation: insertAssessment.atrialpFibrillation ?? false,
      hepatitis: insertAssessment.hepatitis ?? false,
      tuberculosis: insertAssessment.tuberculosis ?? false,
      airwayCompromise: insertAssessment.airwayCompromise ?? false,
      breathingIssues: insertAssessment.breathingIssues ?? false,
      circulatoryShock: insertAssessment.circulatoryShock ?? false,
      alteredConsciousness: insertAssessment.alteredConsciousness ?? false,
      majorTrauma: insertAssessment.majorTrauma ?? false,
      severePain: insertAssessment.severePain ?? false,
      ivFluids: insertAssessment.ivFluids ?? false,
      oxygenTherapy: insertAssessment.oxygenTherapy ?? false,
      medications: insertAssessment.medications ?? false,
      immobilization: insertAssessment.immobilization ?? false,
      woundCare: insertAssessment.woundCare ?? false,
      cpr: insertAssessment.cpr ?? false,
      bpUnrecordable: insertAssessment.bpUnrecordable ?? false,
      pulseUnrecordable: insertAssessment.pulseUnrecordable ?? false,
      spo2Unrecordable: insertAssessment.spo2Unrecordable ?? false,
      // Handle numeric fields
      painScore: insertAssessment.painScore ?? null,
      systolic: insertAssessment.systolic ?? null,
      diastolic: insertAssessment.diastolic ?? null,
      pulse: insertAssessment.pulse ?? null,
      spo2: insertAssessment.spo2 ?? null,
      respiratoryRate: insertAssessment.respiratoryRate ?? null,
      bloodGlucose: insertAssessment.bloodGlucose ?? null,
    };
    this.assessments.set(id, assessment);
    return assessment;
  }

  async getAssessment(id: string): Promise<Assessment | undefined> {
    return this.assessments.get(id);
  }

  async updateAssessment(id: string, updateData: Partial<InsertAssessment>): Promise<Assessment | undefined> {
    const existing = this.assessments.get(id);
    if (!existing) return undefined;
    
    const updated: Assessment = { ...existing, ...updateData };
    this.assessments.set(id, updated);
    return updated;
  }

  async getAssessmentByPatientId(patientId: string): Promise<Assessment | undefined> {
    return Array.from(this.assessments.values()).find(
      assessment => assessment.patientId === patientId
    );
  }

  async createCalculatorResult(insertResult: InsertCalculatorResult): Promise<CalculatorResult> {
    const id = randomUUID();
    const result: CalculatorResult = {
      ...insertResult,
      id,
      createdAt: new Date(),
      assessmentId: insertResult.assessmentId || null,
    };
    this.calculatorResults.set(id, result);
    return result;
  }

  async getCalculatorResultsByAssessmentId(assessmentId: string): Promise<CalculatorResult[]> {
    return Array.from(this.calculatorResults.values()).filter(
      result => result.assessmentId === assessmentId
    );
  }

  async getPatientWithAssessment(patientId: string): Promise<PatientWithAssessment | undefined> {
    const patient = this.patients.get(patientId);
    if (!patient) return undefined;

    const assessment = await this.getAssessmentByPatientId(patientId);
    const calculatorResults = assessment 
      ? await this.getCalculatorResultsByAssessmentId(assessment.id)
      : [];

    return {
      ...patient,
      assessment,
      calculatorResults,
    };
  }

  async generateATMISTReport(assessmentId: string): Promise<ATMISTData | undefined> {
    const assessment = this.assessments.get(assessmentId);
    if (!assessment) return undefined;

    const patient = assessment.patientId ? this.patients.get(assessment.patientId) : undefined;
    if (!patient) return undefined;

    // Generate ATMIST report data
    const currentTime = new Date();
    const eta = new Date(currentTime.getTime() + 30 * 60000); // 30 mins from now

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
    
    return {
      age: `${patient.age}-year-old ${genderText} patient. Incident occurred at ${currentTime.toLocaleTimeString('en-MY', { hour12: false, hour: '2-digit', minute: '2-digit' })}, ETA to hospital ${eta.toLocaleTimeString('en-MY', { hour12: false, hour: '2-digit', minute: '2-digit' })}.`,
      
      trauma: assessment.majorTrauma 
        ? `Traumatic presentation with major trauma. Primary complaint: ${assessment.primaryComplaint}. ${assessment.complaintDetails || ''}`
        : `Non-traumatic presentation. Primary complaint: ${assessment.primaryComplaint}. ${assessment.complaintDetails || ''}`,
      
      mechanism: assessment.complaintDetails || `Patient presenting with ${assessment.primaryComplaint}. Detailed mechanism assessment pending.`,
      
      illness: `Patient conscious and ${assessment.alteredConsciousness ? 'with altered consciousness' : 'alert'}. ${assessment.severePain ? 'Experiencing severe pain.' : ''} ${assessment.majorTrauma ? 'Signs of trauma noted.' : 'No obvious trauma observed.'}`,
      
      symptoms: `Primary symptoms: ${assessment.primaryComplaint}${assessment.severePain ? ', severe pain' : ''}${assessment.breathingIssues ? ', breathing difficulties' : ''}${assessment.alteredConsciousness ? ', altered consciousness' : ''}`,
      
      vitals: [
        assessment.systolic && assessment.diastolic ? `BP: ${assessment.systolic}/${assessment.diastolic} mmHg` : '',
        assessment.pulse ? `HR: ${assessment.pulse} bpm` : '',
        assessment.spo2 ? `SpO2: ${assessment.spo2}%${assessment.oxygenTherapy ? ' (on oxygen)' : ''}` : '',
        assessment.respiratoryRate ? `RR: ${assessment.respiratoryRate} rpm` : '',
        assessment.bloodGlucose ? `Blood Glucose: ${assessment.bloodGlucose} mmol/L` : ''
      ].filter(Boolean).join(', '),
      
      treatment: [
        assessment.ivFluids ? 'IV access established with fluid resuscitation' : '',
        assessment.oxygenTherapy ? 'Oxygen therapy commenced' : '',
        assessment.medications ? 'Medications administered as per protocol' : '',
        assessment.immobilization ? 'Immobilization/splinting applied' : '',
        assessment.woundCare ? 'Wound care and dressing applied' : '',
        assessment.cpr ? 'CPR/resuscitation performed' : '',
        assessment.managementDetails || ''
      ].filter(Boolean).join('. ') + '.',
      
      triageLevel: triageLevelMap[assessment.triageLevel] || assessment.triageLevel,
      destination: `Destination: ${assessment.destination}`
    };
  }
}

export const storage = new MemStorage();
