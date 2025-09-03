import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { User, AlertTriangle, Heart, Stethoscope, Pill, Activity, FileText, Share, Download } from 'lucide-react';
import { insertAssessmentSchema, type InsertAssessment } from '@shared/schema';

// Malaysian Government Hospitals List (organized by state)
const malaysianHospitals = [
  // Federal Territories
  { value: "hospital-kuala-lumpur", label: "Hospital Kuala Lumpur", state: "Kuala Lumpur" },
  { value: "hctm-ukm", label: "Hospital Canselor Tuanku Muhriz UKM", state: "Kuala Lumpur" },
  { value: "ummc", label: "University Malaya Medical Centre", state: "Kuala Lumpur" },
  { value: "hospital-angkatan-tentera-tuanku-mizan", label: "Hospital Angkatan Tentera Tuanku Mizan", state: "Kuala Lumpur" },
  { value: "tunku-azizah-hospital", label: "Tunku Azizah Hospital", state: "Kuala Lumpur" },
  { value: "putrajaya-hospital", label: "Putrajaya Hospital", state: "Putrajaya" },
  { value: "national-cancer-institute", label: "National Cancer Institute", state: "Putrajaya" },
  { value: "hospital-nukleus-labuan", label: "Hospital Nukleus Labuan", state: "Labuan" },
  
  // Johor
  { value: "hospital-sultanah-aminah", label: "Hospital Sultanah Aminah", state: "Johor" },
  { value: "sultan-ismail-hospital", label: "Sultan Ismail Hospital", state: "Johor" },
  { value: "hospital-sultanah-nora-ismail", label: "Hospital Sultanah Nora Ismail", state: "Johor" },
  { value: "sultanah-fatimah-hospital", label: "Sultanah Fatimah Specialist Hospital", state: "Johor" },
  { value: "hospital-enche-besar-hajjah-kalsom", label: "Hospital Enche Besar Hajjah Kalsom", state: "Johor" },
  { value: "hospital-segamat", label: "Hospital Segamat", state: "Johor" },
  { value: "hospital-pontian", label: "Hospital Pontian", state: "Johor" },
  { value: "hospital-kota-tinggi", label: "Hospital Kota Tinggi", state: "Johor" },
  { value: "hospital-mersing", label: "Hospital Mersing", state: "Johor" },
  { value: "hospital-tangkak", label: "Hospital Tangkak", state: "Johor" },
  { value: "hospital-temenggung-seri-maharaja", label: "Hospital Temenggung Seri Maharaja Tun Ibrahim", state: "Johor" },
  { value: "hospital-permai-johor-bahru", label: "Hospital Permai Johor Bahru", state: "Johor" },
  
  // Kedah
  { value: "sultanah-bahiyah-hospital", label: "Sultanah Bahiyah Hospital", state: "Kedah" },
  { value: "sultan-abdul-halim-hospital", label: "Sultan Abdul Halim Hospital", state: "Kedah" },
  { value: "hospital-pendang", label: "Pendang Hospital", state: "Kedah" },
  { value: "hospital-kulim", label: "Kulim Hospital", state: "Kedah" },
  { value: "hospital-baling", label: "Baling Hospital", state: "Kedah" },
  { value: "hospital-sik", label: "Sik Hospital", state: "Kedah" },
  { value: "hospital-sultanah-maliha", label: "Hospital Sultanah Maliha", state: "Kedah" },
  { value: "hospital-yan", label: "Hospital Yan", state: "Kedah" },
  { value: "hospital-jitra", label: "Hospital Jitra", state: "Kedah" },
  { value: "hospital-kuala-nerang", label: "Hospital Kuala Nerang", state: "Kedah" },
  
  // Kelantan
  { value: "hospital-raja-perempuan-zainab-ii", label: "Hospital Raja Perempuan Zainab II", state: "Kelantan" },
  { value: "hospital-pasir-mas", label: "Hospital Pasir Mas", state: "Kelantan" },
  { value: "hospital-tumpat", label: "Hospital Tumpat", state: "Kelantan" },
  { value: "hospital-machang", label: "Hospital Machang", state: "Kelantan" },
  { value: "hospital-jeli", label: "Hospital Jeli", state: "Kelantan" },
  { value: "hospital-tanah-merah", label: "Hospital Tanah Merah", state: "Kelantan" },
  { value: "hospital-tengku-anis", label: "Hospital Tengku Anis", state: "Kelantan" },
  { value: "hospital-gua-musang", label: "Hospital Gua Musang", state: "Kelantan" },
  { value: "hospital-kuala-krai", label: "Hospital Kuala Krai", state: "Kelantan" },
  { value: "husm", label: "Hospital Universiti Sains Malaysia (HUSM)", state: "Kelantan" },
  { value: "hospital-bachok", label: "Hospital Bachok", state: "Kelantan" },
  
  // Melaka
  { value: "malacca-general-hospital", label: "Malacca General Hospital", state: "Melaka" },
  { value: "hospital-alor-gajah", label: "Hospital Alor Gajah", state: "Melaka" },
  { value: "hospital-jasin", label: "Hospital Jasin", state: "Melaka" },
  { value: "hospital-angkatan-tentera-terendak", label: "Hospital Angkatan Tentera Terendak", state: "Melaka" },
  
  // Negeri Sembilan
  { value: "tuanku-jaafar-hospital", label: "Tuanku Ja'afar Hospital", state: "Negeri Sembilan" },
  { value: "hospital-tuanku-ampuan-najihah", label: "Hospital Tuanku Ampuan Najihah", state: "Negeri Sembilan" },
  { value: "hospital-port-dickson", label: "Hospital Port Dickson", state: "Negeri Sembilan" },
  { value: "hospital-tampin", label: "Hospital Tampin", state: "Negeri Sembilan" },
  { value: "hospital-jelebu", label: "Hospital Jelebu", state: "Negeri Sembilan" },
  { value: "hospital-jempol", label: "Hospital Jempol", state: "Negeri Sembilan" },
  { value: "hospital-rembau", label: "Hospital Rembau", state: "Negeri Sembilan" },
  
  // Pahang
  { value: "tengku-ampuan-afzan-hospital", label: "Tengku Ampuan Afzan Hospital", state: "Pahang" },
  { value: "hospital-pekan", label: "Hospital Pekan", state: "Pahang" },
  { value: "hospital-kuala-lipis", label: "Hospital Kuala Lipis", state: "Pahang" },
  { value: "hospital-raub", label: "Hospital Raub", state: "Pahang" },
  { value: "hospital-bentong", label: "Hospital Bentong", state: "Pahang" },
  { value: "hospital-jerantut", label: "Hospital Jerantut", state: "Pahang" },
  { value: "hospital-jengka", label: "Hospital Jengka", state: "Pahang" },
  { value: "hospital-muadzam-shah", label: "Hospital Muadzam Shah", state: "Pahang" },
  { value: "hospital-sultan-haji-ahmad-shah", label: "Hospital Sultan Haji Ahmad Shah", state: "Pahang" },
  { value: "hospital-cameron-highlands", label: "Hospital Cameron Highlands", state: "Pahang" },
  { value: "hospital-rompin", label: "Hospital Rompin", state: "Pahang" },
  { value: "hospital-uia", label: "Hospital Universiti Islam Antabangsa (UIA)", state: "Pahang" },
  { value: "hospital-bera", label: "Hospital Bera", state: "Pahang" },
  
  // Penang
  { value: "penang-general-hospital", label: "Penang General Hospital", state: "Penang" },
  { value: "hospital-sungai-bakap", label: "Hospital Sungai Bakap", state: "Penang" },
  { value: "hospital-bukit-mertajam", label: "Hospital Bukit Mertajam", state: "Penang" },
  { value: "hospital-balik-pulau", label: "Hospital Balik Pulau", state: "Penang" },
  { value: "hospital-seberang-jaya", label: "Hospital Seberang Jaya", state: "Penang" },
  { value: "hospital-kepala-batas", label: "Hospital Kepala Batas", state: "Penang" },
  
  // Perak
  { value: "hospital-raja-permaisuri-bainun", label: "Hospital Raja Permaisuri Bainun", state: "Perak" },
  { value: "hospital-taiping", label: "Hospital Taiping", state: "Perak" },
  { value: "hospital-batu-gajah", label: "Batu Gajah Hospital", state: "Perak" },
  { value: "hospital-bahagia-ulu-kinta", label: "Hospital Bahagia Ulu Kinta", state: "Perak" },
  { value: "hospital-changkat-melintang", label: "Hospital Changkat Melintang", state: "Perak" },
  { value: "hospital-grik", label: "Hospital Grik", state: "Perak" },
  { value: "hospital-kampar", label: "Hospital Kampar", state: "Perak" },
  { value: "hospital-kuala-kangsar", label: "Hospital Kuala Kangsar", state: "Perak" },
  { value: "hospital-parit-buntar", label: "Hospital Parit Buntar", state: "Perak" },
  { value: "hospital-selama", label: "Hospital Selama", state: "Perak" },
  { value: "hospital-seri-manjung", label: "Hospital Seri Manjung", state: "Perak" },
  { value: "hospital-sungai-siput", label: "Hospital Sungai Siput", state: "Perak" },
  { value: "hospital-slim-river", label: "Hospital Slim River", state: "Perak" },
  { value: "hospital-tapah", label: "Hospital Tapah", state: "Perak" },
  { value: "teluk-intan-hospital", label: "Teluk Intan Hospital", state: "Perak" },
  
  // Perlis
  { value: "hospital-tuanku-fauziah", label: "Hospital Tuanku Fauziah", state: "Perlis" },
  
  // Sabah
  { value: "queen-elizabeth-hospital", label: "Queen Elizabeth Hospital", state: "Sabah" },
  { value: "duchess-of-kent-hospital", label: "Duchess of Kent Hospital", state: "Sabah" },
  { value: "hospital-beaufort", label: "Hospital Beaufort", state: "Sabah" },
  { value: "hospital-beluran", label: "Hospital Beluran", state: "Sabah" },
  { value: "hospital-keningau", label: "Hospital Keningau", state: "Sabah" },
  { value: "hospital-kinabatangan", label: "Hospital Kinabatangan", state: "Sabah" },
  { value: "hospital-kota-belud", label: "Hospital Kota Belud", state: "Sabah" },
  { value: "hospital-kota-marudu", label: "Hospital Kota Marudu", state: "Sabah" },
  { value: "hospital-kuala-penyu", label: "Hospital Kuala Penyu", state: "Sabah" },
  { value: "hospital-kudat", label: "Hospital Kudat", state: "Sabah" },
  { value: "hospital-lahad-datu", label: "Hospital Lahad Datu", state: "Sabah" },
  { value: "hospital-mesra-bukit-padang", label: "Hospital Mesra Bukit Padang", state: "Sabah" },
  { value: "hospital-papar", label: "Hospital Papar", state: "Sabah" },
  { value: "hospital-ranau", label: "Hospital Ranau", state: "Sabah" },
  { value: "hospital-semporna", label: "Hospital Semporna", state: "Sabah" },
  { value: "hospital-sipitang", label: "Hospital Sipitang", state: "Sabah" },
  { value: "hospital-tambunan", label: "Hospital Tambunan", state: "Sabah" },
  { value: "hospital-tawau", label: "Hospital Tawau", state: "Sabah" },
  { value: "hospital-tenom", label: "Hospital Tenom", state: "Sabah" },
  { value: "hospital-wanita-kanak-sabah", label: "Hospital Wanita dan Kanak-Kanak Sabah", state: "Sabah" },
  
  // Sarawak
  { value: "sarawak-general-hospital", label: "Sarawak General Hospital", state: "Sarawak" },
  { value: "sarawak-general-hospital-cardiac", label: "Sarawak General Hospital (Cardiac Services)", state: "Sarawak" },
  { value: "hospital-bau", label: "Hospital Bau", state: "Sarawak" },
  { value: "hospital-sibu", label: "Hospital Sibu", state: "Sarawak" },
  { value: "miri-hospital", label: "Miri Hospital", state: "Sarawak" },
  { value: "hospital-sarikei", label: "Hospital Sarikei", state: "Sarawak" },
  { value: "hospital-sri-aman", label: "Hospital Sri Aman", state: "Sarawak" },
  { value: "hospital-limbang", label: "Hospital Limbang", state: "Sarawak" },
  { value: "hospital-lawas", label: "Hospital Lawas", state: "Sarawak" },
  { value: "hospital-kapit", label: "Hospital Kapit", state: "Sarawak" },
  { value: "hospital-sentosa", label: "Hospital Sentosa", state: "Sarawak" },
  { value: "hospital-mukah", label: "Hospital Mukah", state: "Sarawak" },
  { value: "hospital-marudi", label: "Hospital Marudi", state: "Sarawak" },
  { value: "hospital-lundu", label: "Hospital Lundu", state: "Sarawak" },
  { value: "hospital-bintulu", label: "Hospital Bintulu", state: "Sarawak" },
  { value: "hospital-betong", label: "Hospital Betong", state: "Sarawak" },
  { value: "hospital-serian", label: "Hospital Serian", state: "Sarawak" },
  { value: "hospital-simunjan", label: "Hospital Simunjan", state: "Sarawak" },
  { value: "rajah-charles-brooke-hospital", label: "Rajah Charles Brooke Memorial Hospital", state: "Sarawak" },
  { value: "hospital-kanowit", label: "Hospital Kanowit", state: "Sarawak" },
  { value: "hospital-saratok", label: "Hospital Saratok", state: "Sarawak" },
  { value: "hospital-dalat", label: "Hospital Dalat", state: "Sarawak" },
  
  // Selangor
  { value: "hospital-shah-alam", label: "Hospital Shah Alam", state: "Selangor" },
  { value: "hospital-ampang", label: "Hospital Ampang", state: "Selangor" },
  { value: "hospital-banting", label: "Hospital Banting", state: "Selangor" },
  { value: "tengku-permaisuri-norashikin-hospital", label: "Tengku Permaisuri Norashikin Hospital", state: "Selangor" },
  { value: "hospital-kuala-kubu-baru", label: "Hospital Kuala Kubu Baru", state: "Selangor" },
  { value: "hospital-selayang", label: "Hospital Selayang", state: "Selangor" },
  { value: "sultan-idris-shah-serdang-hospital", label: "Sultan Idris Shah Serdang Hospital", state: "Selangor" },
  { value: "sungai-buloh-hospital", label: "Sungai Buloh Hospital", state: "Selangor" },
  { value: "hospital-tanjung-karang", label: "Hospital Tanjung Karang", state: "Selangor" },
  { value: "hospital-tengku-ampuan-jemaah", label: "Hospital Tengku Ampuan Jemaah", state: "Selangor" },
  { value: "tengku-ampuan-rahimah-hospital", label: "Tengku Ampuan Rahimah Hospital", state: "Selangor" },
  { value: "sultan-abdul-aziz-shah-hospital", label: "Sultan Abdul Aziz Shah Hospital", state: "Selangor" },
  { value: "al-sultan-abdullah-hospital", label: "Al-Sultan Abdullah Hospital", state: "Selangor" },
  { value: "cyberjaya-hospital", label: "Cyberjaya Hospital", state: "Selangor" },
  
  // Terengganu
  { value: "hospital-sultanah-nur-zahirah", label: "Hospital Sultanah Nur Zahirah", state: "Terengganu" },
  { value: "hospital-dungun", label: "Hospital Dungun", state: "Terengganu" },
  { value: "hospital-kemaman", label: "Hospital Kemaman", state: "Terengganu" },
  { value: "hospital-besut", label: "Hospital Besut", state: "Terengganu" },
  { value: "hospital-hulu-terengganu", label: "Hospital Hulu Terengganu", state: "Terengganu" },
  { value: "hospital-setiu", label: "Hospital Setiu", state: "Terengganu" }
];

// Extend the database schema with additional frontend-only fields
const patientAssessmentSchema = insertAssessmentSchema.extend({
  // Additional fields for duration units
  symptom1DurationUnit: z.string().optional(),
  symptom2DurationUnit: z.string().optional(),
  symptom3DurationUnit: z.string().optional(),
  symptom4DurationUnit: z.string().optional(),
}).partial();

type PatientAssessmentForm = z.infer<typeof patientAssessmentSchema>;

interface PatientAssessmentProps {
  onPatientCreated?: (patientId: string) => void;
  onAssessmentCreated?: (assessmentId: string) => void;
}

export default function PatientAssessment({ onPatientCreated, onAssessmentCreated }: PatientAssessmentProps) {
  const { toast } = useToast();
  const [autoSaveTimeout, setAutoSaveTimeout] = useState<NodeJS.Timeout | null>(null);
  const [currentAssessmentId, setCurrentAssessmentId] = useState<string | null>(null);
  const [atmistGenerated, setAtmistGenerated] = useState(false);
  const [selectedState, setSelectedState] = useState<string>('');

  // Get unique states for the state filter
  const malaysianStates = Array.from(new Set(malaysianHospitals.map(h => h.state))).sort();
  
  // Debug logging
  console.log('Malaysian states:', malaysianStates);
  console.log('Selected state:', selectedState);
  console.log('Filtered hospitals:', filteredHospitals.length);
  
  // Filter hospitals based on selected state
  const filteredHospitals = selectedState 
    ? malaysianHospitals.filter(hospital => hospital.state === selectedState)
    : malaysianHospitals;

  const form = useForm<PatientAssessmentForm>({
    resolver: zodResolver(patientAssessmentSchema),
    defaultValues: {
      hypertension: false,
      diabetesType1: false,
      diabetesType2: false,
      dyslipidemia: false,
      bronchialAsthma: false,
      ischemicHeartDisease: false,
      tripleVesselDisease: false,
      cancer: false,
      hyperthyroidism: false,
      heartFailure: false,
      chronicKidneyDisease: false,
      endStageRenalFailure: false,
      stroke: false,
      epilepsy: false,
      chronicObstructivePulmonaryDisease: false,
      atrialpFibrillation: false,
      hepatitis: false,
      tuberculosis: false,
      otherMedicalHistory: "",
      primaryComplaint: "",
      complaintDetails: "",
      symptom1: "",
      symptom1Duration: undefined,
      symptom1DurationUnit: "",
      symptom2: "",
      symptom2Duration: undefined,
      symptom2DurationUnit: "",
      symptom3: "",
      symptom3Duration: undefined,
      symptom3DurationUnit: "",
      symptom4: "",
      symptom4Duration: undefined,
      symptom4DurationUnit: "",
      airwayCompromise: false,
      breathingIssues: false,
      circulatoryShock: false,
      alteredConsciousness: false,
      majorTrauma: false,
      severePain: false,
      ivFluids: false,
      oxygenTherapy: false,
      medications: false,
      immobilization: false,
      woundCare: false,
      cpr: false,
      managementDetails: "",
      triageLevel: "",
      destination: "",
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (data: PatientAssessmentForm) => {
      const patientData = {
        age: data.age,
        gender: data.gender,
        ethnic: data.ethnic,
      };

      const assessmentData = {
        primaryComplaint: data.primaryComplaint,
        complaintDetails: data.complaintDetails,
        symptom1: data.symptom1,
        symptom1Duration: data.symptom1Duration,
        symptom1DurationUnit: data.symptom1DurationUnit,
        symptom2: data.symptom2,
        symptom2Duration: data.symptom2Duration,
        symptom2DurationUnit: data.symptom2DurationUnit,
        symptom3: data.symptom3,
        symptom3Duration: data.symptom3Duration,
        symptom3DurationUnit: data.symptom3DurationUnit,
        symptom4: data.symptom4,
        symptom4Duration: data.symptom4Duration,
        symptom4DurationUnit: data.symptom4DurationUnit,
        hypertension: data.hypertension,
        diabetesType1: data.diabetesType1,
        diabetesType2: data.diabetesType2,
        dyslipidemia: data.dyslipidemia,
        bronchialAsthma: data.bronchialAsthma,
        ischemicHeartDisease: data.ischemicHeartDisease,
        tripleVesselDisease: data.tripleVesselDisease,
        cancer: data.cancer,
        hyperthyroidism: data.hyperthyroidism,
        heartFailure: data.heartFailure,
        chronicKidneyDisease: data.chronicKidneyDisease,
        endStageRenalFailure: data.endStageRenalFailure,
        stroke: data.stroke,
        epilepsy: data.epilepsy,
        chronicObstructivePulmonaryDisease: data.chronicObstructivePulmonaryDisease,
        atrialpFibrillation: data.atrialpFibrillation,
        hepatitis: data.hepatitis,
        tuberculosis: data.tuberculosis,
        otherMedicalHistory: data.otherMedicalHistory,
        airwayCompromise: data.airwayCompromise,
        breathingIssues: data.breathingIssues,
        circulatoryShock: data.circulatoryShock,
        alteredConsciousness: data.alteredConsciousness,
        majorTrauma: data.majorTrauma,
        severePain: data.severePain,
        systolic: data.systolic,
        diastolic: data.diastolic,
        pulse: data.pulse,
        spo2: data.spo2,
        respiratoryRate: data.respiratoryRate,
        bloodGlucose: data.bloodGlucose,
        painScore: data.painScore,
        ivFluids: data.ivFluids,
        oxygenTherapy: data.oxygenTherapy,
        medications: data.medications,
        immobilization: data.immobilization,
        woundCare: data.woundCare,
        cpr: data.cpr,
        managementDetails: data.managementDetails,
        triageLevel: data.triageLevel,
        destination: data.destination,
        patientId: null, // Will be set by backend
      };

      const response = await apiRequest('POST', '/api/quick-save', {
        patientData,
        assessmentData,
      });
      
      return await response.json();
    },
    onSuccess: (data) => {
      if (data.patient && onPatientCreated) {
        onPatientCreated(data.patient.id);
      }
      if (data.assessment) {
        setCurrentAssessmentId(data.assessment.id);
        if (onAssessmentCreated) {
          onAssessmentCreated(data.assessment.id);
        }
      }
      toast({
        title: "Assessment Saved",
        description: "Patient assessment has been saved successfully.",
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

  // Auto-save functionality
  useEffect(() => {
    const subscription = form.watch(() => {
      if (autoSaveTimeout) {
        clearTimeout(autoSaveTimeout);
      }
      const timeout = setTimeout(() => {
        const data = form.getValues();
        if (data.age && data.primaryComplaint && data.triageLevel && data.destination) {
          saveMutation.mutate(data);
        }
      }, 3000);
      setAutoSaveTimeout(timeout);
    });

    return () => {
      subscription.unsubscribe();
      if (autoSaveTimeout) {
        clearTimeout(autoSaveTimeout);
      }
    };
  }, [form, autoSaveTimeout, saveMutation]);

  const onSubmit = (data: PatientAssessmentForm) => {
    saveMutation.mutate(data);
  };

  // Generate ATMIST Report based on current form data
  const generateAtmistReport = () => {
    const formData = form.getValues();
    
    const age = formData.age ? `Age: ${formData.age} years` : 'Age: Not specified';
    const gender = formData.gender ? `, Gender: ${formData.gender}` : '';
    const ethnic = formData.ethnic ? `, Ethnicity: ${formData.ethnic.replace('_', ' ')}` : '';
    
    const medicalHistory = [];
    if (formData.hypertension) medicalHistory.push('Hypertension');
    if (formData.diabetesType1) medicalHistory.push('Type 1 Diabetes');
    if (formData.diabetesType2) medicalHistory.push('Type 2 Diabetes');
    if (formData.ischemicHeartDisease) medicalHistory.push('Ischemic Heart Disease');
    if (formData.bronchialAsthma) medicalHistory.push('Bronchial Asthma');
    if (formData.heartFailure) medicalHistory.push('Heart Failure');
    if (formData.stroke) medicalHistory.push('Stroke');
    if (formData.epilepsy) medicalHistory.push('Epilepsy');
    
    const symptoms = [];
    if (formData.symptom1) symptoms.push(`${formData.symptom1}${formData.symptom1Duration ? ` (${formData.symptom1Duration})` : ''}`);
    if (formData.symptom2) symptoms.push(`${formData.symptom2}${formData.symptom2Duration ? ` (${formData.symptom2Duration})` : ''}`);
    if (formData.symptom3) symptoms.push(`${formData.symptom3}${formData.symptom3Duration ? ` (${formData.symptom3Duration})` : ''}`);
    if (formData.symptom4) symptoms.push(`${formData.symptom4}${formData.symptom4Duration ? ` (${formData.symptom4Duration})` : ''}`);
    
    const vitals = [];
    if (formData.systolic && formData.diastolic) vitals.push(`BP: ${formData.systolic}/${formData.diastolic} mmHg`);
    if (formData.pulse) vitals.push(`Pulse: ${formData.pulse} bpm`);
    if (formData.spo2) vitals.push(`SpO2: ${formData.spo2}%`);
    if (formData.respiratoryRate) vitals.push(`RR: ${formData.respiratoryRate}/min`);
    if (formData.bloodGlucose) vitals.push(`BGL: ${formData.bloodGlucose} mmol/L`);
    if (formData.painScore !== undefined) vitals.push(`Pain: ${formData.painScore}/10`);
    
    const treatments = [];
    if (formData.oxygenTherapy) treatments.push('Oxygen therapy');
    if (formData.ivFluids) treatments.push('IV fluids');
    if (formData.medications) treatments.push('Medications');
    if (formData.immobilization) treatments.push('Immobilization');
    if (formData.woundCare) treatments.push('Wound care');
    if (formData.cpr) treatments.push('CPR');
    
    // Get current time for ATMIST
    const currentTime = new Date();
    const timeInfo = `Time of assessment: ${currentTime.toLocaleTimeString('en-MY', { hour12: false })}`;
    
    return {
      age: age + gender + ethnic,
      time: `${timeInfo}. ${symptoms.length > 0 ? 'Onset of symptoms: ' + symptoms.join(', ') : 'Time of symptom onset: Not specified'}`,
      mechanism: formData.complaintDetails || 'Not specified',
      illness: formData.primaryComplaint || 'Not specified',
      symptoms: symptoms.length > 0 ? symptoms.join(', ') : 'No specific symptoms documented',
      vitals: vitals.length > 0 ? vitals.join(', ') : 'Vitals not recorded',
      treatment: treatments.length > 0 ? treatments.join(', ') : 'No treatments administered',
      triageLevel: formData.triageLevel || 'Not assigned',
      destination: formData.destination || 'Not specified'
    };
  };

  const shareAtmistReport = async () => {
    const atmistData = generateAtmistReport();
    
    const reportText = `
ATMIST HANDOVER REPORT
======================

AGE:
${atmistData.age}

TIME:
${atmistData.time}

MECHANISM:
${atmistData.mechanism}

ILLNESS/INJURY PATTERN:
${atmistData.illness}

SIGNS/SYMPTOMS:
${atmistData.symptoms}

VITAL SIGNS:
${atmistData.vitals}

TREATMENT GIVEN:
${atmistData.treatment}

TRIAGE: ${atmistData.triageLevel}
DESTINATION: ${atmistData.destination}

Generated by Malaysian EMTS Assist Tool
    `.trim();

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'ATMIST Handover Report',
          text: reportText,
        });
      } catch (error) {
        console.log('Share failed:', error);
      }
    } else {
      try {
        await navigator.clipboard.writeText(reportText);
        toast({
          title: "Report Copied",
          description: "ATMIST report has been copied to clipboard.",
        });
      } catch (error) {
        toast({
          title: "Copy Failed",
          description: "Failed to copy report to clipboard.",
          variant: "destructive",
        });
      }
    }
  };

  const complaintOptions = [
    { value: "chest-pain", label: "Chest Pain" },
    { value: "difficulty-breathing", label: "Difficulty Breathing" },
    { value: "unconscious", label: "Unconscious/Unresponsive" },
    { value: "trauma", label: "Trauma/Injury" },
    { value: "abdominal-pain", label: "Abdominal Pain" },
    { value: "cardiac-arrest", label: "Cardiac Arrest" },
    { value: "stroke", label: "Possible Stroke" },
    { value: "seizure", label: "Seizure" },
    { value: "allergic-reaction", label: "Allergic Reaction" },
    { value: "other", label: "Other" },
  ];

  const triageOptions = [
    { value: "l1", label: "L1 - Resuscitation (Red)", color: "triage-red" },
    { value: "l2", label: "L2 - Emergency (Red)", color: "triage-red" },
    { value: "l3", label: "L3 - Urgent (Yellow)", color: "triage-yellow" },
    { value: "l4", label: "L4 - Early Care (Green)", color: "triage-green" },
    { value: "l5", label: "L5 - Routine (Green)", color: "triage-green" },
    { value: "oscc", label: "OSCC", color: "bg-gray-600" },
    { value: "decontamination", label: "Decontamination", color: "bg-gray-600" },
    { value: "isolation", label: "Isolation", color: "bg-gray-600" },
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        
        {/* Demographics Section */}
        <Card className="elevation-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <User className="h-5 w-5" />
              <span>Patient Demographics</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="age"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Age</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      placeholder="Age" 
                      data-testid="input-age"
                      {...field}
                      value={field.value || ''}
                      onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="gender"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Gender</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || ''}>
                    <FormControl>
                      <SelectTrigger data-testid="select-gender">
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
            <FormField
              control={form.control}
              name="ethnic"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ethnic</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || ''}>
                    <FormControl>
                      <SelectTrigger data-testid="select-ethnic">
                        <SelectValue placeholder="Select ethnicity" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="malay">Malay</SelectItem>
                      <SelectItem value="chinese">Chinese</SelectItem>
                      <SelectItem value="indian">Indian</SelectItem>
                      <SelectItem value="bumiputera_sarawak">Bumiputera Sarawak</SelectItem>
                      <SelectItem value="bumiputera_sabah">Bumiputera Sabah</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Past Medical History */}
        <Card className="elevation-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Heart className="h-5 w-5 text-medical-blue" />
              <span>Past Medical History</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="hypertension"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-hypertension"
                      />
                    </FormControl>
                    <FormLabel className="font-normal text-sm">Hypertension</FormLabel>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="diabetesType1"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-diabetes-type1"
                      />
                    </FormControl>
                    <FormLabel className="font-normal text-sm">Diabetes Type 1</FormLabel>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="diabetesType2"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-diabetes-type2"
                      />
                    </FormControl>
                    <FormLabel className="font-normal text-sm">Diabetes Type 2</FormLabel>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dyslipidemia"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-dyslipidemia"
                      />
                    </FormControl>
                    <FormLabel className="font-normal text-sm">Dyslipidemia</FormLabel>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="bronchialAsthma"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-bronchial-asthma"
                      />
                    </FormControl>
                    <FormLabel className="font-normal text-sm">Bronchial Asthma</FormLabel>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="ischemicHeartDisease"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-ischemic-heart-disease"
                      />
                    </FormControl>
                    <FormLabel className="font-normal text-sm">Ischemic Heart Disease</FormLabel>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="tripleVesselDisease"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-triple-vessel-disease"
                      />
                    </FormControl>
                    <FormLabel className="font-normal text-sm">Triple Vessel Disease</FormLabel>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="cancer"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-cancer"
                      />
                    </FormControl>
                    <FormLabel className="font-normal text-sm">Cancer</FormLabel>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="hyperthyroidism"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-hyperthyroidism"
                      />
                    </FormControl>
                    <FormLabel className="font-normal text-sm">Hyperthyroidism</FormLabel>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="heartFailure"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-heart-failure"
                      />
                    </FormControl>
                    <FormLabel className="font-normal text-sm">Heart Failure</FormLabel>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="chronicKidneyDisease"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-chronic-kidney-disease"
                      />
                    </FormControl>
                    <FormLabel className="font-normal text-sm">Chronic Kidney Disease</FormLabel>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="endStageRenalFailure"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-end-stage-renal-failure"
                      />
                    </FormControl>
                    <FormLabel className="font-normal text-sm">End Stage Renal Failure</FormLabel>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="stroke"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-stroke"
                      />
                    </FormControl>
                    <FormLabel className="font-normal text-sm">Stroke</FormLabel>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="epilepsy"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-epilepsy"
                      />
                    </FormControl>
                    <FormLabel className="font-normal text-sm">Epilepsy</FormLabel>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="chronicObstructivePulmonaryDisease"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-copd"
                      />
                    </FormControl>
                    <FormLabel className="font-normal text-sm">COPD</FormLabel>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="atrialpFibrillation"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-atrial-fibrillation"
                      />
                    </FormControl>
                    <FormLabel className="font-normal text-sm">Atrial Fibrillation</FormLabel>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="hepatitis"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-hepatitis"
                      />
                    </FormControl>
                    <FormLabel className="font-normal text-sm">Hepatitis</FormLabel>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="tuberculosis"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-tuberculosis"
                      />
                    </FormControl>
                    <FormLabel className="font-normal text-sm">Tuberculosis</FormLabel>
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="otherMedicalHistory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Other Medical History</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Please specify any other relevant medical conditions..."
                      className="min-h-[100px]"
                      data-testid="textarea-other-medical-history"
                      {...field}
                      value={field.value ?? ""}
                      
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Presenting Complaint Section */}
        <Card className="elevation-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5" />
              <span>Presenting Complaint</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="primaryComplaint"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Primary Complaint *</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-complaint">
                        <SelectValue placeholder="Select primary complaint" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {complaintOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
            <div className="space-y-4">
              <div>
                <FormLabel className="text-base font-semibold">Symptom Details</FormLabel>
                <p className="text-sm text-gray-600 mb-3">Please specify individual symptoms and their duration for clearer ATMIST reporting</p>
                
                <div className="space-y-3">
                  {/* Symptom 1 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="symptom1"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm">Symptom 1</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="e.g., Chest pain, Shortness of breath"
                              data-testid="input-symptom1"
                              {...field}
                              value={field.value ?? ""}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <FormField
                        control={form.control}
                        name="symptom1Duration"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm">Duration</FormLabel>
                            <FormControl>
                              <Input 
                                type="number"
                                placeholder="e.g., 2"
                                data-testid="input-symptom1-duration"
                                {...field}
                                value={field.value ?? ""}
                                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="symptom1DurationUnit"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm">Time Unit</FormLabel>
                            <FormControl>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <SelectTrigger data-testid="select-symptom1-duration-unit">
                                  <SelectValue placeholder="Select unit" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="minutes">Minutes</SelectItem>
                                  <SelectItem value="hours">Hours</SelectItem>
                                  <SelectItem value="days">Days</SelectItem>
                                  <SelectItem value="weeks">Weeks</SelectItem>
                                  <SelectItem value="months">Months</SelectItem>
                                  <SelectItem value="years">Years</SelectItem>
                                </SelectContent>
                              </Select>
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  {/* Symptom 2 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="symptom2"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm">Symptom 2</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="e.g., Nausea, Dizziness"
                              data-testid="input-symptom2"
                              {...field}
                              value={field.value ?? ""}
                              
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <FormField
                        control={form.control}
                        name="symptom2Duration"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm">Duration</FormLabel>
                            <FormControl>
                              <Input 
                                type="number"
                                placeholder="e.g., 30"
                                data-testid="input-symptom2-duration"
                                {...field}
                              value={field.value ?? ""}
                              
                                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="symptom2DurationUnit"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm">Time Unit</FormLabel>
                            <FormControl>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <SelectTrigger data-testid="select-symptom2-duration-unit">
                                  <SelectValue placeholder="Select unit" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="minutes">Minutes</SelectItem>
                                  <SelectItem value="hours">Hours</SelectItem>
                                  <SelectItem value="days">Days</SelectItem>
                                  <SelectItem value="weeks">Weeks</SelectItem>
                                  <SelectItem value="months">Months</SelectItem>
                                  <SelectItem value="years">Years</SelectItem>
                                </SelectContent>
                              </Select>
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  {/* Symptom 3 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="symptom3"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm">Symptom 3</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="e.g., Fatigue, Headache"
                              data-testid="input-symptom3"
                              {...field}
                              value={field.value ?? ""}
                              
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <FormField
                        control={form.control}
                        name="symptom3Duration"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm">Duration</FormLabel>
                            <FormControl>
                              <Input 
                                type="number"
                                placeholder="e.g., 1"
                                data-testid="input-symptom3-duration"
                                {...field}
                              value={field.value ?? ""}
                              
                                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="symptom3DurationUnit"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm">Time Unit</FormLabel>
                            <FormControl>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <SelectTrigger data-testid="select-symptom3-duration-unit">
                                  <SelectValue placeholder="Select unit" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="minutes">Minutes</SelectItem>
                                  <SelectItem value="hours">Hours</SelectItem>
                                  <SelectItem value="days">Days</SelectItem>
                                  <SelectItem value="weeks">Weeks</SelectItem>
                                  <SelectItem value="months">Months</SelectItem>
                                  <SelectItem value="years">Years</SelectItem>
                                </SelectContent>
                              </Select>
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  {/* Symptom 4 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="symptom4"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm">Symptom 4</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="e.g., Fever, Sweating"
                              data-testid="input-symptom4"
                              {...field}
                              value={field.value ?? ""}
                              
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <FormField
                        control={form.control}
                        name="symptom4Duration"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm">Duration</FormLabel>
                            <FormControl>
                              <Input 
                                type="number"
                                placeholder="e.g., 3"
                                data-testid="input-symptom4-duration"
                                {...field}
                              value={field.value ?? ""}
                              
                                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="symptom4DurationUnit"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm">Time Unit</FormLabel>
                            <FormControl>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <SelectTrigger data-testid="select-symptom4-duration-unit">
                                  <SelectValue placeholder="Select unit" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="minutes">Minutes</SelectItem>
                                  <SelectItem value="hours">Hours</SelectItem>
                                  <SelectItem value="days">Days</SelectItem>
                                  <SelectItem value="weeks">Weeks</SelectItem>
                                  <SelectItem value="months">Months</SelectItem>
                                  <SelectItem value="years">Years</SelectItem>
                                </SelectContent>
                              </Select>
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <FormField
                control={form.control}
                name="complaintDetails"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Additional Details</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Any additional context, triggers, or relevant information..." 
                        className="min-h-[80px]"
                        data-testid="textarea-complaint-details"
                        {...field}
                      value={field.value ?? ""} 
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        {/* Emergency Parameters Section */}
        <Card className="elevation-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-emergency-red" />
              <span>Emergency Parameters</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {[
                { name: 'airwayCompromise', label: 'Airway Compromise' },
                { name: 'breathingIssues', label: 'Breathing Issues' },
                { name: 'circulatoryShock', label: 'Circulatory Shock' },
                { name: 'alteredConsciousness', label: 'Altered Consciousness' },
                { name: 'majorTrauma', label: 'Major Trauma' },
                { name: 'severePain', label: 'Severe Pain' },
              ].map((param) => (
                <FormField
                  key={param.name}
                  control={form.control}
                  name={param.name as keyof PatientAssessmentForm}
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center space-x-2 p-3 border border-gray-300 rounded-lg hover:bg-gray-50">
                        <FormControl>
                          <Checkbox
                            checked={field.value as boolean}
                            onCheckedChange={field.onChange}
                            data-testid={`checkbox-${param.name}`}
                          />
                        </FormControl>
                        <FormLabel className="text-sm cursor-pointer">
                          {param.label}
                        </FormLabel>
                      </div>
                    </FormItem>
                  )}
                />
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Vital Signs Section */}
        <Card className="elevation-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Heart className="h-5 w-5 text-red-500" />
              <span>Vital Signs</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="col-span-1 md:col-span-2 lg:col-span-1">
              <FormLabel>Blood Pressure (mmHg)</FormLabel>
              <div className="flex space-x-2 mt-2">
                <FormField
                  control={form.control}
                  name="systolic"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="Systolic" 
                          data-testid="input-systolic"
                          {...field}
                              value={field.value ?? ""}
                              
                          onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <span className="flex items-center text-gray-500">/</span>
                <FormField
                  control={form.control}
                  name="diastolic"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="Diastolic" 
                          data-testid="input-diastolic"
                          {...field}
                              value={field.value ?? ""}
                              
                          onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </div>
            
            <FormField
              control={form.control}
              name="pulse"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pulse Rate (bpm)</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      placeholder="e.g. 72" 
                      data-testid="input-pulse"
                      {...field}
                              value={field.value ?? ""}
                              
                      onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="spo2"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>SpO2 (%)</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      placeholder="e.g. 98" 
                      min="0" 
                      max="100" 
                      data-testid="input-spo2"
                      {...field}
                              value={field.value ?? ""}
                              
                      onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="respiratoryRate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Respiratory Rate (rpm)</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      placeholder="e.g. 16" 
                      data-testid="input-respiratory-rate"
                      {...field}
                              value={field.value ?? ""}
                              
                      onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="bloodGlucose"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Blood Glucose (mmol/L)</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      step="0.1" 
                      placeholder="e.g. 5.5" 
                      data-testid="input-blood-glucose"
                      {...field}
                              value={field.value ?? ""}
                              
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="painScore"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pain Score (0-10)</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      min="0" 
                      max="10" 
                      placeholder="e.g. 7" 
                      data-testid="input-pain-score"
                      {...field}
                              value={field.value ?? ""}
                              
                      onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Management Section */}
        <Card className="elevation-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Pill className="h-5 w-5" />
              <span>Management</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <FormLabel>Interventions Performed</FormLabel>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                {[
                  { name: 'ivFluids', label: 'IV Fluids (Normal Saline/RL)' },
                  { name: 'oxygenTherapy', label: 'Oxygen Therapy' },
                  { name: 'medications', label: 'Medications' },
                  { name: 'immobilization', label: 'Immobilization/Splinting' },
                  { name: 'woundCare', label: 'Wound Care/Dressing' },
                  { name: 'cpr', label: 'CPR/Resuscitation' },
                ].map((intervention) => (
                  <FormField
                    key={intervention.name}
                    control={form.control}
                    name={intervention.name as keyof PatientAssessmentForm}
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center space-x-2 p-3 border border-gray-300 rounded-lg hover:bg-gray-50">
                          <FormControl>
                            <Checkbox
                              checked={field.value as boolean}
                              onCheckedChange={field.onChange}
                              data-testid={`checkbox-${intervention.name}`}
                            />
                          </FormControl>
                          <FormLabel className="text-sm cursor-pointer">
                            {intervention.label}
                          </FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />
                ))}
              </div>
            </div>
            
            <FormField
              control={form.control}
              name="managementDetails"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Additional Management Details</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Medication names, dosages, specific procedures..." 
                      data-testid="textarea-management-details"
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Triage Section */}
        <Card className="elevation-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5" />
              <span>Malaysian Triage Scale 2022</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="triageLevel"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Triage Level *</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="space-y-2"
                      data-testid="radio-group-triage"
                    >
                      {triageOptions.map((option) => (
                        <div key={option.value} className="flex items-center space-x-3 p-3 border border-gray-300 rounded-lg hover:bg-gray-50">
                          <RadioGroupItem value={option.value} id={option.value} />
                          <div className="flex items-center space-x-2">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium text-white ${option.color}`}>
                              {option.value.toUpperCase()}
                            </span>
                            <FormLabel htmlFor={option.value} className="text-sm font-medium cursor-pointer">
                              {option.label}
                            </FormLabel>
                          </div>
                        </div>
                      ))}
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />
            
            {/* Step 1: Select State */}
            <div>
              <FormLabel className="text-sm font-medium text-gray-700 mb-2 block">
                Step 1: Select State *
              </FormLabel>
              <Select value={selectedState} onValueChange={(value) => {
                setSelectedState(value);
                // Clear destination when state changes
                form.setValue('destination', '');
              }}>
                <SelectTrigger data-testid="select-state" className="mb-3">
                  <SelectValue placeholder="Choose state first" />
                </SelectTrigger>
                <SelectContent>
                  {malaysianStates.map((state) => (
                    <SelectItem key={state} value={state}>
                      {state}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Step 2: Select Hospital (only after state is selected) */}
            <FormField
              control={form.control}
              name="destination"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Step 2: Select Destination Hospital *
                    {selectedState && (
                      <span className="text-xs text-blue-600 ml-2">
                        ({filteredHospitals.length} hospitals in {selectedState})
                      </span>
                    )}
                  </FormLabel>
                  <FormControl>
                    <Select 
                      onValueChange={field.onChange} 
                      value={field.value || ''}
                      disabled={!selectedState}
                    >
                      <SelectTrigger data-testid="select-destination">
                        <SelectValue placeholder={
                          !selectedState 
                            ? "Please select state first" 
                            : `Select hospital in ${selectedState}`
                        } />
                      </SelectTrigger>
                      <SelectContent className="max-h-60">
                        {selectedState && filteredHospitals.length > 0 ? (
                          filteredHospitals.map((hospital) => (
                            <SelectItem key={hospital.value} value={hospital.label}>
                              <div className="flex flex-col">
                                <span className="font-medium">{hospital.label}</span>
                                <span className="text-xs text-gray-500">{hospital.state}</span>
                              </div>
                            </SelectItem>
                          ))
                        ) : selectedState ? (
                          <div className="p-2 text-sm text-gray-500 text-center">
                            No hospitals found in {selectedState}
                          </div>
                        ) : (
                          <div className="p-2 text-sm text-gray-500 text-center">
                            Please select a state first
                          </div>
                        )}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  {!selectedState && (
                    <p className="text-xs text-amber-600 mt-1">
                      Select a state above to see available hospitals
                    </p>
                  )}
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* ATMIST Report Section */}
        <Card className="elevation-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="h-5 w-5" />
              <span>ATMIST Handover Report</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-600">
              Generate a structured handover report based on your assessment. Complete the assessment form above to generate an accurate ATMIST report.
            </p>
            
            {currentAssessmentId || form.getValues().primaryComplaint ? (
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-sm mb-3">Report Preview:</h4>
                  {(() => {
                    const atmistData = generateAtmistReport();
                    return (
                      <div className="space-y-2 text-sm">
                        <div><strong>AGE:</strong> {atmistData.age}</div>
                        <div><strong>TIME:</strong> {atmistData.time}</div>
                        <div><strong>MECHANISM:</strong> {atmistData.mechanism}</div>
                        <div><strong>ILLNESS:</strong> {atmistData.illness}</div>
                        <div><strong>SYMPTOMS:</strong> {atmistData.symptoms}</div>
                        <div><strong>VITALS:</strong> {atmistData.vitals}</div>
                        <div><strong>TREATMENT:</strong> {atmistData.treatment}</div>
                        <div><strong>TRIAGE:</strong> {atmistData.triageLevel}</div>
                        <div><strong>DESTINATION:</strong> {atmistData.destination}</div>
                      </div>
                    );
                  })()}
                </div>
                
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={shareAtmistReport}
                    className="flex items-center space-x-2"
                    data-testid="button-share-atmist"
                  >
                    <Share className="h-4 w-4" />
                    <span>Share Report</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setAtmistGenerated(true)}
                    className="flex items-center space-x-2"
                    data-testid="button-generate-atmist"
                  >
                    <Download className="h-4 w-4" />
                    <span>Generate Full Report</span>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Assessment Data</h3>
                <p className="text-gray-600">Complete the assessment form above to generate an ATMIST report.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Button 
          type="submit" 
          className="w-full bg-medical-blue hover:bg-blue-700"
          disabled={saveMutation.isPending}
          data-testid="button-submit-assessment"
        >
          {saveMutation.isPending ? "Saving..." : "Save Assessment"}
        </Button>
      </form>
    </Form>
  );
}
