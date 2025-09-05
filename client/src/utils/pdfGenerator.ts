import jsPDF from 'jspdf';
import 'jspdf-autotable';
import type { Assessment, Patient, CalculatorResult } from '@shared/schema';

// Extend jsPDF type to include autoTable
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

export interface MedicalReportData {
  patient?: Patient;
  assessment?: Assessment;
  calculatorResults?: CalculatorResult[];
  timestamp?: string;
}

export class PDFGenerator {
  private doc: jsPDF;

  constructor() {
    this.doc = new jsPDF();
  }

  generateMedicalReport(data: MedicalReportData): void {
    const { patient, assessment, calculatorResults } = data;
    
    // Document header
    this.addHeader();
    
    // Patient demographics
    if (patient || assessment) {
      this.addPatientInfo(patient, assessment);
    }
    
    // Primary complaint and symptoms
    if (assessment) {
      this.addComplaintInfo(assessment);
      this.addVitalSigns(assessment);
      this.addMedicalHistory(assessment);
      this.addEmergencyParameters(assessment);
      this.addManagement(assessment);
      this.addATMISTReport(assessment);
    }
    
    // Calculator results
    if (calculatorResults && calculatorResults.length > 0) {
      this.addCalculatorResults(calculatorResults);
    }
    
    // Footer
    this.addFooter();
  }

  private addHeader(): void {
    this.doc.setFontSize(20);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('MedRespond - Emergency Medical Report', 105, 20, { align: 'center' });
    
    this.doc.setFontSize(12);
    this.doc.setFont('helvetica', 'normal');
    this.doc.text(`Generated: ${new Date().toLocaleString('en-MY', { timeZone: 'Asia/Kuala_Lumpur' })}`, 105, 30, { align: 'center' });
    
    // Add line separator
    this.doc.line(20, 35, 190, 35);
  }

  private addPatientInfo(patient?: Patient, assessment?: Assessment): void {
    let yPosition = 45;
    
    this.doc.setFontSize(14);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('Patient Information', 20, yPosition);
    
    yPosition += 10;
    this.doc.setFontSize(10);
    this.doc.setFont('helvetica', 'normal');
    
    const patientData = [
      ['Age', (assessment?.age || patient?.age || 'Not specified').toString()],
      ['Gender', assessment?.gender || patient?.gender || 'Not specified'],
      ['Ethnicity', assessment?.ethnic || patient?.ethnic || 'Not specified']
    ];

    this.doc.autoTable({
      startY: yPosition,
      head: [['Field', 'Value']],
      body: patientData,
      theme: 'grid',
      styles: { fontSize: 9 },
      columnStyles: { 0: { cellWidth: 50 }, 1: { cellWidth: 100 } }
    });
  }

  private addComplaintInfo(assessment: Assessment): void {
    const finalY = (this.doc as any).lastAutoTable.finalY || 80;
    let yPosition = finalY + 15;
    
    this.doc.setFontSize(14);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('Chief Complaint & Symptoms', 20, yPosition);
    
    yPosition += 10;
    this.doc.setFontSize(10);
    this.doc.setFont('helvetica', 'normal');
    
    const complaintData = [
      ['Primary Complaint', assessment.primaryComplaint || 'Not specified'],
      ['Details', assessment.complaintDetails || 'Not specified']
    ];

    // Add symptoms
    const symptoms = [];
    if (assessment.symptom1) {
      symptoms.push([
        'Symptom 1', 
        `${assessment.symptom1} (Duration: ${assessment.symptom1Duration || 'N/A'} ${assessment.symptom1DurationUnit || ''})`
      ]);
    }
    if (assessment.symptom2) {
      symptoms.push([
        'Symptom 2', 
        `${assessment.symptom2} (Duration: ${assessment.symptom2Duration || 'N/A'} ${assessment.symptom2DurationUnit || ''})`
      ]);
    }
    if (assessment.symptom3) {
      symptoms.push([
        'Symptom 3', 
        `${assessment.symptom3} (Duration: ${assessment.symptom3Duration || 'N/A'} ${assessment.symptom3DurationUnit || ''})`
      ]);
    }
    if (assessment.symptom4) {
      symptoms.push([
        'Symptom 4', 
        `${assessment.symptom4} (Duration: ${assessment.symptom4Duration || 'N/A'} ${assessment.symptom4DurationUnit || ''})`
      ]);
    }

    this.doc.autoTable({
      startY: yPosition,
      head: [['Field', 'Value']],
      body: [...complaintData, ...symptoms],
      theme: 'grid',
      styles: { fontSize: 9 },
      columnStyles: { 0: { cellWidth: 50 }, 1: { cellWidth: 120 } }
    });
  }

  private addVitalSigns(assessment: Assessment): void {
    const finalY = (this.doc as any).lastAutoTable.finalY || 120;
    let yPosition = finalY + 15;
    
    this.doc.setFontSize(14);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('Vital Signs', 20, yPosition);
    
    yPosition += 10;
    
    const vitalsData = [
      ['Blood Pressure', assessment.systolic && assessment.diastolic ? `${assessment.systolic}/${assessment.diastolic} mmHg` : 'Not measured'],
      ['Pulse Rate', assessment.pulse ? `${assessment.pulse} bpm` : 'Not measured'],
      ['SpO2', assessment.spo2 ? `${assessment.spo2}%` : 'Not measured'],
      ['Respiratory Rate', assessment.respiratoryRate ? `${assessment.respiratoryRate} /min` : 'Not measured'],
      ['Blood Glucose', assessment.bloodGlucose ? `${assessment.bloodGlucose} mmol/L` : 'Not measured'],
      ['Pain Score', assessment.painScore ? `${assessment.painScore}/10` : 'Not assessed']
    ];

    this.doc.autoTable({
      startY: yPosition,
      head: [['Parameter', 'Value']],
      body: vitalsData,
      theme: 'grid',
      styles: { fontSize: 9 },
      columnStyles: { 0: { cellWidth: 60 }, 1: { cellWidth: 60 } }
    });
  }

  private addMedicalHistory(assessment: Assessment): void {
    const finalY = (this.doc as any).lastAutoTable.finalY || 160;
    let yPosition = finalY + 15;
    
    this.doc.setFontSize(14);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('Past Medical History', 20, yPosition);
    
    yPosition += 10;
    
    const conditions = [
      { name: 'Hypertension', value: assessment.hypertension },
      { name: 'Diabetes Type 1', value: assessment.diabetesType1 },
      { name: 'Diabetes Type 2', value: assessment.diabetesType2 },
      { name: 'Dyslipidemia', value: assessment.dyslipidemia },
      { name: 'Bronchial Asthma', value: assessment.bronchialAsthma },
      { name: 'Ischemic Heart Disease', value: assessment.ischemicHeartDisease },
      { name: 'Cancer', value: assessment.cancer },
      { name: 'Heart Failure', value: assessment.heartFailure },
      { name: 'Chronic Kidney Disease', value: assessment.chronicKidneyDisease },
      { name: 'Stroke', value: assessment.stroke },
      { name: 'Epilepsy', value: assessment.epilepsy }
    ];

    const activeConditions = conditions.filter(c => c.value).map(c => [c.name, 'Yes']);
    
    if (activeConditions.length === 0) {
      activeConditions.push(['No significant past medical history', '']);
    }

    if (assessment.otherMedicalHistory) {
      activeConditions.push(['Other', assessment.otherMedicalHistory]);
    }

    this.doc.autoTable({
      startY: yPosition,
      head: [['Condition', 'Status']],
      body: activeConditions,
      theme: 'grid',
      styles: { fontSize: 9 },
      columnStyles: { 0: { cellWidth: 80 }, 1: { cellWidth: 40 } }
    });
  }

  private addEmergencyParameters(assessment: Assessment): void {
    const finalY = (this.doc as any).lastAutoTable.finalY || 200;
    let yPosition = finalY + 15;
    
    this.doc.setFontSize(14);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('Emergency Parameters', 20, yPosition);
    
    yPosition += 10;
    
    const emergencyParams = [
      { name: 'Airway Compromise', value: assessment.airwayCompromise },
      { name: 'Breathing Issues', value: assessment.breathingIssues },
      { name: 'Circulatory Shock', value: assessment.circulatoryShock },
      { name: 'Altered Consciousness', value: assessment.alteredConsciousness },
      { name: 'Major Trauma', value: assessment.majorTrauma },
      { name: 'Severe Pain', value: assessment.severePain }
    ];

    const activeParams = emergencyParams.filter(p => p.value).map(p => [p.name, 'Present']);
    
    if (activeParams.length === 0) {
      activeParams.push(['No emergency parameters identified', '']);
    }

    this.doc.autoTable({
      startY: yPosition,
      head: [['Parameter', 'Status']],
      body: activeParams,
      theme: 'grid',
      styles: { fontSize: 9 },
      columnStyles: { 0: { cellWidth: 80 }, 1: { cellWidth: 40 } }
    });
  }

  private addManagement(assessment: Assessment): void {
    const finalY = (this.doc as any).lastAutoTable.finalY || 240;
    let yPosition = finalY + 15;
    
    this.doc.setFontSize(14);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('Management Provided', 20, yPosition);
    
    yPosition += 10;
    
    const managementActions = [
      { name: 'IV Fluids', value: assessment.ivFluids },
      { name: 'Oxygen Therapy', value: assessment.oxygenTherapy },
      { name: 'Medications', value: assessment.medications },
      { name: 'Immobilization', value: assessment.immobilization },
      { name: 'Wound Care', value: assessment.woundCare },
      { name: 'CPR', value: assessment.cpr }
    ];

    const activeManagement = managementActions.filter(m => m.value).map(m => [m.name, 'Provided']);
    
    if (activeManagement.length === 0) {
      activeManagement.push(['No specific management documented', '']);
    }

    if (assessment.managementDetails) {
      activeManagement.push(['Additional Details', assessment.managementDetails]);
    }

    this.doc.autoTable({
      startY: yPosition,
      head: [['Intervention', 'Status']],
      body: activeManagement,
      theme: 'grid',
      styles: { fontSize: 9 },
      columnStyles: { 0: { cellWidth: 80 }, 1: { cellWidth: 90 } }
    });
  }

  private addATMISTReport(assessment: Assessment): void {
    const finalY = (this.doc as any).lastAutoTable.finalY || 260;
    let yPosition = finalY + 15;
    
    this.doc.setFontSize(14);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('ATMIST Handover Report', 20, yPosition);
    
    yPosition += 10;
    
    const atmistData = [
      ['Age', (assessment.age || 'Unknown').toString()],
      ['Trauma', assessment.majorTrauma ? 'Yes - Major trauma identified' : 'No significant trauma'],
      ['Mechanism', this.getMechanismText(assessment)],
      ['Illness', assessment.primaryComplaint || 'Not specified'],
      ['Signs/Symptoms', this.getSymptomsText(assessment)],
      ['Treatment', this.getTreatmentText(assessment)],
      ['Triage Level', assessment.triageLevel || 'Not assigned'],
      ['Destination', assessment.destination || 'Not specified']
    ];

    this.doc.autoTable({
      startY: yPosition,
      head: [['ATMIST Component', 'Details']],
      body: atmistData,
      theme: 'grid',
      styles: { fontSize: 9 },
      columnStyles: { 0: { cellWidth: 40 }, 1: { cellWidth: 130 } }
    });
  }

  private getMechanismText(assessment: Assessment): string {
    if (assessment.majorTrauma) {
      return 'Trauma mechanism - further details in assessment';
    }
    return 'Non-traumatic presentation';
  }

  private getSymptomsText(assessment: Assessment): string {
    const symptoms = [];
    if (assessment.symptom1) symptoms.push(assessment.symptom1);
    if (assessment.symptom2) symptoms.push(assessment.symptom2);
    if (assessment.symptom3) symptoms.push(assessment.symptom3);
    if (assessment.symptom4) symptoms.push(assessment.symptom4);
    
    return symptoms.length > 0 ? symptoms.join(', ') : 'See vital signs and assessment details';
  }

  private getTreatmentText(assessment: Assessment): string {
    const treatments = [];
    if (assessment.ivFluids) treatments.push('IV fluids');
    if (assessment.oxygenTherapy) treatments.push('Oxygen therapy');
    if (assessment.medications) treatments.push('Medications');
    if (assessment.immobilization) treatments.push('Immobilization');
    if (assessment.woundCare) treatments.push('Wound care');
    if (assessment.cpr) treatments.push('CPR');
    
    let treatmentText = treatments.length > 0 ? treatments.join(', ') : 'Supportive care';
    
    if (assessment.managementDetails) {
      treatmentText += `. Additional: ${assessment.managementDetails}`;
    }
    
    return treatmentText;
  }

  private addCalculatorResults(results: CalculatorResult[]): void {
    const finalY = (this.doc as any).lastAutoTable.finalY || 280;
    let yPosition = finalY + 15;
    
    this.doc.setFontSize(14);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('Clinical Calculator Results', 20, yPosition);
    
    yPosition += 10;
    
    const calculatorData = results.map(result => [
      result.calculatorType,
      result.results,
      new Date(result.createdAt!).toLocaleString('en-MY')
    ]);

    this.doc.autoTable({
      startY: yPosition,
      head: [['Calculator', 'Results', 'Calculated At']],
      body: calculatorData,
      theme: 'grid',
      styles: { fontSize: 8 },
      columnStyles: { 0: { cellWidth: 40 }, 1: { cellWidth: 80 }, 2: { cellWidth: 50 } }
    });
  }

  private addFooter(): void {
    const pageHeight = this.doc.internal.pageSize.height;
    
    this.doc.setFontSize(8);
    this.doc.setFont('helvetica', 'italic');
    this.doc.text('Generated by MedRespond - Malaysian Emergency Medical Services Assistant', 105, pageHeight - 15, { align: 'center' });
    this.doc.text('This report is for medical professionals only. Confidential patient information.', 105, pageHeight - 10, { align: 'center' });
  }

  public save(filename: string = 'medical-report.pdf'): void {
    this.doc.save(filename);
  }

  public getBlob(): Blob {
    return this.doc.output('blob');
  }
}

// Helper function to generate medical report PDF
export const generateMedicalReportPDF = (data: MedicalReportData, filename?: string): void => {
  const generator = new PDFGenerator();
  generator.generateMedicalReport(data);
  
  const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
  const defaultFilename = `MedRespond_Report_${timestamp}.pdf`;
  
  generator.save(filename || defaultFilename);
};

// Helper function to create auto-save filename
export const createAutoSaveFilename = (assessment?: Assessment): string => {
  const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
  const patientInfo = assessment?.age ? `Age${assessment.age}` : 'Patient';
  return `MedRespond_${patientInfo}_${timestamp}.pdf`;
};