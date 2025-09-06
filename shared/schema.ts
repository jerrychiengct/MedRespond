import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const patients = pgTable("patients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  age: integer("age"),
  gender: text("gender"),
  ethnic: text("ethnic"), // Values: malay, chinese, indian, bumiputera_sarawak, bumiputera_sabah, other
  createdAt: timestamp("created_at").defaultNow(),
});

export const assessments = pgTable("assessments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: varchar("patient_id").references(() => patients.id),
  
  // Patient demographics (duplicated for form handling)
  age: integer("age"),
  gender: text("gender"),
  ethnic: text("ethnic"),
  
  primaryComplaint: text("primary_complaint").notNull(),
  complaintDetails: text("complaint_details"),
  
  // Structured symptom details
  symptom1: text("symptom1"),
  symptom1Duration: integer("symptom1_duration"),
  symptom1DurationUnit: text("symptom1_duration_unit"),
  symptom2: text("symptom2"),
  symptom2Duration: integer("symptom2_duration"),
  symptom2DurationUnit: text("symptom2_duration_unit"),
  symptom3: text("symptom3"),
  symptom3Duration: integer("symptom3_duration"),
  symptom3DurationUnit: text("symptom3_duration_unit"),
  symptom4: text("symptom4"),
  symptom4Duration: integer("symptom4_duration"),
  symptom4DurationUnit: text("symptom4_duration_unit"),
  
  // Past medical history
  hypertension: boolean("hypertension").default(false),
  diabetesType1: boolean("diabetes_type1").default(false),
  diabetesType2: boolean("diabetes_type2").default(false),
  dyslipidemia: boolean("dyslipidemia").default(false),
  bronchialAsthma: boolean("bronchial_asthma").default(false),
  ischemicHeartDisease: boolean("ischemic_heart_disease").default(false),
  tripleVesselDisease: boolean("triple_vessel_disease").default(false),
  cancer: boolean("cancer").default(false),
  hyperthyroidism: boolean("hyperthyroidism").default(false),
  heartFailure: boolean("heart_failure").default(false),
  chronicKidneyDisease: boolean("chronic_kidney_disease").default(false),
  endStageRenalFailure: boolean("end_stage_renal_failure").default(false),
  stroke: boolean("stroke").default(false),
  epilepsy: boolean("epilepsy").default(false),
  chronicObstructivePulmonaryDisease: boolean("chronic_obstructive_pulmonary_disease").default(false),
  atrialpFibrillation: boolean("atrial_fibrillation").default(false),
  hepatitis: boolean("hepatitis").default(false),
  tuberculosis: boolean("tuberculosis").default(false),
  otherMedicalHistory: text("other_medical_history"),
  
  // Emergency parameters
  airwayCompromise: boolean("airway_compromise").default(false),
  breathingIssues: boolean("breathing_issues").default(false),
  circulatoryShock: boolean("circulatory_shock").default(false),
  alteredConsciousness: boolean("altered_consciousness").default(false),
  majorTrauma: boolean("major_trauma").default(false),
  severePain: boolean("severe_pain").default(false),
  
  // Vital signs
  systolic: integer("systolic"),
  diastolic: integer("diastolic"),
  pulse: integer("pulse"),
  spo2: integer("spo2"),
  respiratoryRate: integer("respiratory_rate"),
  bloodGlucose: real("blood_glucose"),
  painScore: integer("pain_score"),
  
  // Unrecordable vital signs flags
  bpUnrecordable: boolean("bp_unrecordable").default(false),
  pulseUnrecordable: boolean("pulse_unrecordable").default(false),
  spo2Unrecordable: boolean("spo2_unrecordable").default(false),
  
  // Management
  ivFluids: boolean("iv_fluids").default(false),
  oxygenTherapy: boolean("oxygen_therapy").default(false),
  medications: boolean("medications").default(false),
  immobilization: boolean("immobilization").default(false),
  woundCare: boolean("wound_care").default(false),
  cpr: boolean("cpr").default(false),
  managementDetails: text("management_details"),
  
  // Triage
  triageLevel: text("triage_level").notNull(),
  destination: text("destination").notNull(),
  
  createdAt: timestamp("created_at").defaultNow(),
});

export const calculatorResults = pgTable("calculator_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  assessmentId: varchar("assessment_id").references(() => assessments.id),
  calculatorType: text("calculator_type").notNull(),
  results: text("results").notNull(), // JSON string
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPatientSchema = createInsertSchema(patients).omit({
  id: true,
  createdAt: true,
});

export const insertAssessmentSchema = createInsertSchema(assessments).omit({
  id: true,
  createdAt: true,
});

export const insertCalculatorResultSchema = createInsertSchema(calculatorResults).omit({
  id: true,
  createdAt: true,
});

export type InsertPatient = z.infer<typeof insertPatientSchema>;
export type InsertAssessment = z.infer<typeof insertAssessmentSchema>;
export type InsertCalculatorResult = z.infer<typeof insertCalculatorResultSchema>;

export type Patient = typeof patients.$inferSelect;
export type Assessment = typeof assessments.$inferSelect;
export type CalculatorResult = typeof calculatorResults.$inferSelect;

// Extended types for frontend
export type PatientWithAssessment = Patient & {
  assessment?: Assessment;
  calculatorResults?: CalculatorResult[];
};

// Photo documentation table for medical images
export const photoDocuments = pgTable("photo_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  imageData: varchar("image_data", { length: 10000000 }), // Base64 image data
  description: varchar("description", { length: 1000 }),
  category: varchar("category", { length: 50 }), // 'injury', 'condition', 'scene', 'treatment'
  patientId: varchar("patient_id"),
  assessmentId: varchar("assessment_id"),
  timestamp: timestamp("timestamp").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export type PhotoDocument = typeof photoDocuments.$inferSelect;
export type UpsertPhotoDocument = typeof photoDocuments.$inferInsert;

export type ATMISTData = {
  age: string;
  trauma: string;
  mechanism: string;
  illness: string;
  symptoms: string;
  vitals: string;
  treatment: string;
  triageLevel: string;
  destination: string;
};
