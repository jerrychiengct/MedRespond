import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPatientSchema, insertAssessmentSchema, insertCalculatorResultSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Patient routes
  app.post("/api/patients", async (req, res) => {
    try {
      const validatedData = insertPatientSchema.parse(req.body);
      const patient = await storage.createPatient(validatedData);
      res.json(patient);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid patient data" });
    }
  });

  app.get("/api/patients/:id", async (req, res) => {
    try {
      const patient = await storage.getPatient(req.params.id);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }
      res.json(patient);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve patient" });
    }
  });

  app.get("/api/patients/:id/full", async (req, res) => {
    try {
      const patientWithAssessment = await storage.getPatientWithAssessment(req.params.id);
      if (!patientWithAssessment) {
        return res.status(404).json({ message: "Patient not found" });
      }
      res.json(patientWithAssessment);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve patient data" });
    }
  });

  // Assessment routes
  app.post("/api/assessments", async (req, res) => {
    try {
      const validatedData = insertAssessmentSchema.parse(req.body);
      const assessment = await storage.createAssessment(validatedData);
      res.json(assessment);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid assessment data" });
    }
  });

  app.get("/api/assessments/:id", async (req, res) => {
    try {
      const assessment = await storage.getAssessment(req.params.id);
      if (!assessment) {
        return res.status(404).json({ message: "Assessment not found" });
      }
      res.json(assessment);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve assessment" });
    }
  });

  app.patch("/api/assessments/:id", async (req, res) => {
    try {
      const validatedData = insertAssessmentSchema.partial().parse(req.body);
      const assessment = await storage.updateAssessment(req.params.id, validatedData);
      if (!assessment) {
        return res.status(404).json({ message: "Assessment not found" });
      }
      res.json(assessment);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid assessment data" });
    }
  });

  // Calculator results routes
  app.post("/api/calculator-results", async (req, res) => {
    try {
      const validatedData = insertCalculatorResultSchema.parse(req.body);
      const result = await storage.createCalculatorResult(validatedData);
      res.json(result);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid calculator result data" });
    }
  });

  // ATMIST report generation
  app.get("/api/assessments/:id/atmist", async (req, res) => {
    try {
      const atmistData = await storage.generateATMISTReport(req.params.id);
      if (!atmistData) {
        return res.status(404).json({ message: "Assessment not found or insufficient data for ATMIST report" });
      }
      res.json(atmistData);
    } catch (error) {
      res.status(500).json({ message: "Failed to generate ATMIST report" });
    }
  });

  // Emergency save endpoint for critical situations
  app.post("/api/emergency-save", async (req, res) => {
    try {
      const emergencyData = req.body;
      
      // Create simplified patient record
      const patient = await storage.createPatient({
        age: emergencyData.age,
        gender: emergencyData.gender,
        ethnic: 'other', // Default for emergency mode
      });

      // Create emergency assessment record
      const assessment = await storage.createAssessment({
        primaryComplaint: emergencyData.complaint,
        complaintDetails: `Emergency Type: ${emergencyData.emergencyType}, Priority: ${emergencyData.priority}`,
        systolic: emergencyData.systolic,
        diastolic: emergencyData.diastolic,
        pulse: emergencyData.pulse,
        respiratoryRate: emergencyData.respirations,
        alteredConsciousness: emergencyData.consciousness !== 'alert',
        airwayCompromise: emergencyData.airway,
        breathingIssues: emergencyData.breathing,
        circulatoryShock: emergencyData.circulation,
        triageLevel: emergencyData.priority === 'critical' ? 'l1' : emergencyData.priority === 'urgent' ? 'l3' : 'l4',
        destination: emergencyData.destination,
        patientId: patient.id,
      });

      res.json({ 
        success: true, 
        patient, 
        assessment,
        emergencyData: {
          timestamp: emergencyData.timestamp,
          mode: 'emergency',
          type: emergencyData.emergencyType,
          priority: emergencyData.priority
        }
      });
    } catch (error) {
      // Emergency save error (details not logged for privacy)
      res.status(500).json({ error: 'Failed to save emergency data' });
    }
  });

  // Quick save endpoint for auto-save functionality
  app.post("/api/quick-save", async (req, res) => {
    try {
      const { patientData, assessmentData } = req.body;
      
      let patient;
      if (patientData) {
        const validatedPatient = insertPatientSchema.parse(patientData);
        patient = await storage.createPatient(validatedPatient);
      }

      let assessment;
      if (assessmentData && patient) {
        const validatedAssessment = insertAssessmentSchema.parse({
          ...assessmentData,
          patientId: patient.id
        });
        assessment = await storage.createAssessment(validatedAssessment);
      }

      res.json({ patient, assessment });
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data for quick save" });
    }
  });

  // Individual data retrieval endpoints for PDF generation
  app.get("/api/patients/:id", async (req, res) => {
    try {
      const patient = await storage.getPatient(req.params.id);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }
      res.json(patient);
    } catch (error) {
      res.status(500).json({ message: error instanceof Error ? error.message : "Failed to fetch patient" });
    }
  });

  app.get("/api/assessments/:id", async (req, res) => {
    try {
      const assessment = await storage.getAssessment(req.params.id);
      if (!assessment) {
        return res.status(404).json({ message: "Assessment not found" });
      }
      res.json(assessment);
    } catch (error) {
      res.status(500).json({ message: error instanceof Error ? error.message : "Failed to fetch assessment" });
    }
  });

  app.get("/api/calculator-results/:assessmentId", async (req, res) => {
    try {
      const results = await storage.getCalculatorResultsByAssessmentId(req.params.assessmentId);
      res.json(results);
    } catch (error) {
      res.status(500).json({ message: error instanceof Error ? error.message : "Failed to fetch calculator results" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
