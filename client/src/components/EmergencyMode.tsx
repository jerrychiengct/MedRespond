import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import QuickActions from '@/components/QuickActions';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertTriangle, Clock, Heart, MapPin, Phone, Zap, Camera } from 'lucide-react';
import PhotoCapture, { type PhotoDocument } from '@/components/PhotoCapture';
import TouchFeedback from '@/components/TouchFeedback';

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

// Emergency Mode Schema - Only essential fields
const emergencySchema = z.object({
  // Critical patient info
  age: z.number().min(0).max(120).optional(),
  gender: z.enum(['male', 'female']).optional(),
  
  // Emergency specifics
  emergencyType: z.enum(['cardiac', 'trauma', 'respiratory', 'neurological', 'medical', 'obstetric']),
  priority: z.enum(['critical', 'urgent', 'routine']),
  consciousness: z.enum(['alert', 'voice', 'pain', 'unresponsive']),
  
  // Quick vitals
  systolic: z.number().min(50).max(300).optional(),
  diastolic: z.number().min(20).max(200).optional(),
  pulse: z.number().min(30).max(250).optional(),
  respirations: z.number().min(5).max(60).optional(),
  spo2: z.number().min(0).max(100).optional(),
  
  // Unrecordable vital signs flags
  bpUnrecordable: z.boolean().default(false),
  pulseUnrecordable: z.boolean().default(false),
  spo2Unrecordable: z.boolean().default(false),
  
  // Critical interventions
  airway: z.boolean().default(false),
  breathing: z.boolean().default(false),
  circulation: z.boolean().default(false),
  
  // Quick notes
  complaint: z.string().min(1, 'Primary complaint required'),
  location: z.string().optional(),
  destination: z.string().min(1, 'Destination required'),
  
  // Photo documentation
  photos: z.array(z.any()).optional(),
});

type EmergencyForm = z.infer<typeof emergencySchema>;

const emergencyTypes = [
  { id: 'cardiac', label: 'Cardiac Emergency', icon: '💓', color: 'bg-red-500' },
  { id: 'trauma', label: 'Trauma/Injury', icon: '🩹', color: 'bg-orange-500' },
  { id: 'respiratory', label: 'Breathing Issues', icon: '🫁', color: 'bg-blue-500' },
  { id: 'neurological', label: 'Neurological', icon: '🧠', color: 'bg-purple-500' },
  { id: 'medical', label: 'Medical Emergency', icon: '🏥', color: 'bg-green-500' },
  { id: 'obstetric', label: 'Obstetric', icon: '👶', color: 'bg-pink-500' },
];

const priorityLevels = [
  { id: 'critical', label: 'CRITICAL', color: 'bg-red-600 text-white', description: 'Life threatening' },
  { id: 'urgent', label: 'URGENT', color: 'bg-orange-500 text-white', description: 'Time sensitive' },
  { id: 'routine', label: 'ROUTINE', color: 'bg-green-500 text-white', description: 'Stable patient' },
];

const consciousnessLevels = [
  { id: 'alert', label: 'ALERT', description: 'Awake and responsive' },
  { id: 'voice', label: 'VOICE', description: 'Responds to voice' },
  { id: 'pain', label: 'PAIN', description: 'Responds to pain only' },
  { id: 'unresponsive', label: 'UNRESPONSIVE', description: 'No response' },
];

interface EmergencyModeProps {
  onComplete?: (data: any) => void;
}

export default function EmergencyMode({ onComplete }: EmergencyModeProps) {
  const [currentTime] = useState(new Date().toLocaleTimeString('en-MY', { hour12: false }));
  const [showQuickActions, setShowQuickActions] = useState(true);
  const [selectedState, setSelectedState] = useState<string>('');
  const [photos, setPhotos] = useState<PhotoDocument[]>([]);
  const { toast } = useToast();

  // Get unique states for the state filter
  const malaysianStates = Array.from(new Set(malaysianHospitals.map(h => h.state))).sort();
  
  // Filter hospitals based on selected state
  const filteredHospitals = selectedState 
    ? malaysianHospitals.filter(hospital => hospital.state === selectedState)
    : malaysianHospitals;
  
  const form = useForm<EmergencyForm>({
    resolver: zodResolver(emergencySchema),
    defaultValues: {
      emergencyType: 'medical',
      priority: 'urgent',
      consciousness: 'alert',
      airway: false,
      breathing: false,
      circulation: false,
      complaint: '',
      location: '',
      destination: '',
      photos: [],
      bpUnrecordable: false,
      pulseUnrecordable: false,
      spo2Unrecordable: false,
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (data: EmergencyForm) => {
      const emergencyData = {
        ...data,
        timestamp: new Date().toISOString(),
        mode: 'emergency',
      };
      
      const response = await apiRequest('POST', '/api/emergency-save', emergencyData);
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Emergency Report Saved",
        description: "Quick assessment has been saved successfully.",
      });
      if (onComplete) onComplete(data);
    },
    onError: (error: Error) => {
      toast({
        title: "Save Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: EmergencyForm) => {
    const emergencyData = {
      ...data,
      photos: photos,
    };
    saveMutation.mutate(emergencyData);
  };

  const handlePhotosUpdate = (updatedPhotos: PhotoDocument[]) => {
    setPhotos(updatedPhotos);
    form.setValue('photos', updatedPhotos);
  };

  const handleTemplateSelect = (template: any) => {
    form.setValue('emergencyType', template.type);
    form.setValue('priority', template.priority);
    form.setValue('consciousness', template.consciousness);
    form.setValue('complaint', template.complaint);
    form.setValue('airway', template.interventions.airway);
    form.setValue('breathing', template.interventions.breathing);
    form.setValue('circulation', template.interventions.circulation);
    
    if (template.vitals) {
      if (template.vitals.systolic) form.setValue('systolic', template.vitals.systolic);
      if (template.vitals.diastolic) form.setValue('diastolic', template.vitals.diastolic);
      if (template.vitals.pulse) form.setValue('pulse', template.vitals.pulse);
      if (template.vitals.respirations) form.setValue('respirations', template.vitals.respirations);
    }
    
    setShowQuickActions(false);
    toast({
      title: "Template Applied",
      description: `${template.name} template loaded successfully.`,
    });
  };

  const generateQuickReport = () => {
    const formData = form.getValues();
    const timeStamp = new Date().toLocaleTimeString('en-MY', { hour12: false });
    
    // Get hospital name for destination
    const selectedHospital = malaysianHospitals.find(h => h.value === formData.destination);
    const destinationName = selectedHospital ? selectedHospital.label : formData.destination;
    
    // Format vitals if available
    const vitals = [];
    if (formData.systolic && formData.diastolic) vitals.push(`BP: ${formData.systolic}/${formData.diastolic}`);
    if (formData.pulse) vitals.push(`HR: ${formData.pulse}`);
    if (formData.respirations) vitals.push(`RR: ${formData.respirations}`);
    if (formData.spo2) vitals.push(`SpO2: ${formData.spo2}%`);
    
    // Generate interventions summary
    const interventions = [];
    if (formData.airway) interventions.push('Airway management');
    if (formData.breathing) interventions.push('Breathing support');
    if (formData.circulation) interventions.push('Circulation support');
    
    return `ATMIST HANDOVER REPORT - ${timeStamp}

A - AGE: ${formData.age || 'Unknown'} years old ${formData.gender ? `(${formData.gender})` : ''}

T - TIME/TRAUMA: ${timeStamp} / ${formData.emergencyType === 'trauma' ? 'TRAUMA ALERT' : 'Medical Emergency'}

M - MECHANISM: ${formData.complaint}

I - ILLNESS/INJURIES: ${formData.emergencyType?.toUpperCase()} emergency
   Consciousness: ${formData.consciousness?.toUpperCase()}
   Priority: ${formData.priority?.toUpperCase()}

S - SIGNS/SYMPTOMS: ${vitals.length > 0 ? vitals.join(', ') : 'Vitals pending'}
   Location: ${formData.location || 'Field location'}

T - TREATMENT/TRANSPORT:
   Interventions: ${interventions.length > 0 ? interventions.join(', ') : 'None required at this time'}
   Destination: ${destinationName}
   Photos: ${photos.length} documented`;
  };

  // Show quick actions first, then assessment form
  if (showQuickActions) {
    return (
      <div className="space-y-4 max-w-4xl mx-auto">
        <QuickActions onTemplateSelect={handleTemplateSelect} />
        <div className="text-center">
          <Button
            variant="outline"
            onClick={() => setShowQuickActions(false)}
            data-testid="button-manual-entry"
          >
            Manual Entry Instead
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      {/* Back to Templates Button */}
      <div className="flex justify-between items-center mb-4">
        <Button
          variant="outline"
          onClick={() => setShowQuickActions(true)}
          className="flex items-center space-x-2 text-blue-600 border-blue-300 hover:bg-blue-50"
          data-testid="button-back-templates"
        >
          <span>← Back to Templates</span>
        </Button>
      </div>

      {/* Emergency Header */}
      <div className="bg-gradient-to-r from-red-600 to-red-700 text-white p-6 rounded-xl shadow-lg border-l-4 border-red-400">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="bg-white bg-opacity-20 p-3 rounded-full">
              <Zap className="h-8 w-8" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-wide">EMERGENCY MODE</h2>
              <p className="text-red-100 text-sm font-medium">Rapid Assessment & Critical Care</p>
            </div>
          </div>
          <div className="text-right bg-white bg-opacity-10 p-3 rounded-lg">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5" />
              <span className="font-mono font-bold text-lg">{currentTime}</span>
            </div>
            <div className="text-xs text-red-100 mt-1">Live Timer</div>
          </div>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          
          {/* Emergency Type Selection */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Emergency Type</CardTitle>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="emergencyType"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <div className="grid grid-cols-2 gap-2">
                        {emergencyTypes.map((type) => (
                          <button
                            key={type.id}
                            type="button"
                            className={`p-3 rounded-lg border-2 text-sm font-medium transition-all ${
                              field.value === type.id
                                ? `${type.color} text-white border-transparent`
                                : 'border-gray-300 hover:border-gray-400 bg-white'
                            }`}
                            onClick={() => field.onChange(type.id)}
                            data-testid={`emergency-type-${type.id}`}
                          >
                            <div className="text-lg mb-1">{type.icon}</div>
                            <div>{type.label}</div>
                          </button>
                        ))}
                      </div>
                    </FormControl>
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Priority & Consciousness */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center space-x-2">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Priority</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="priority"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="space-y-2"
                        >
                          {priorityLevels.map((level) => (
                            <div key={level.id} className="flex items-center space-x-2">
                              <RadioGroupItem value={level.id} id={level.id} />
                              <div className="flex-1">
                                <div className={`inline-block px-2 py-1 rounded text-xs font-bold ${level.color}`}>
                                  {level.label}
                                </div>
                                <p className="text-xs text-gray-600 mt-1">{level.description}</p>
                              </div>
                            </div>
                          ))}
                        </RadioGroup>
                      </FormControl>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Consciousness (AVPU)</CardTitle>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="consciousness"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="space-y-2"
                        >
                          {consciousnessLevels.map((level) => (
                            <div key={level.id} className="flex items-center space-x-2">
                              <RadioGroupItem value={level.id} id={level.id} />
                              <div>
                                <div className="font-medium text-sm">{level.label}</div>
                                <p className="text-xs text-gray-600">{level.description}</p>
                              </div>
                            </div>
                          ))}
                        </RadioGroup>
                      </FormControl>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </div>

          {/* Quick Vitals */}
          <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center space-x-2 text-blue-800">
                <Heart className="h-5 w-5 text-red-500" />
                <span>Quick Vitals Assessment</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Blood Pressure */}
                <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                  <div className="text-center mb-3">
                    <div className="flex items-center justify-center space-x-2 mb-2">
                      <div className="text-sm font-semibold text-gray-700">Blood Pressure</div>
                      <FormField
                        control={form.control}
                        name="bpUnrecordable"
                        render={({ field }) => (
                          <TouchFeedback>
                            <Button
                              type="button"
                              variant={field.value ? "destructive" : "outline"}
                              size="sm"
                              className={`text-xs px-2 py-1 h-6 transition-all duration-200 ${
                                field.value 
                                  ? 'bg-red-500 hover:bg-red-600 text-white' 
                                  : 'text-red-500 hover:bg-red-50 border-red-300'
                              }`}
                              onClick={() => {
                                field.onChange(!field.value);
                                if (!field.value) {
                                  // Clear BP values when marking as unrecordable
                                  form.setValue('systolic', undefined);
                                  form.setValue('diastolic', undefined);
                                }
                              }}
                              data-testid="button-bp-unrecordable"
                            >
                              {field.value ? '✓ Unrecordable' : 'Unrecordable'}
                            </Button>
                          </TouchFeedback>
                        )}
                      />
                    </div>
                    <div className={`flex items-center justify-center space-x-2 transition-opacity duration-200 ${
                      form.watch('bpUnrecordable') ? 'opacity-50 pointer-events-none' : 'opacity-100'
                    }`}>
                      <FormField
                        control={form.control}
                        name="systolic"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="120"
                                className="text-center text-lg font-bold w-16 h-12 border-2 border-blue-300"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                                disabled={form.watch('bpUnrecordable')}
                                data-testid="input-systolic-emergency"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <span className="text-xl font-bold text-gray-600">/</span>
                      <FormField
                        control={form.control}
                        name="diastolic"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="80"
                                className="text-center text-lg font-bold w-16 h-12 border-2 border-blue-300"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                                disabled={form.watch('bpUnrecordable')}
                                data-testid="input-diastolic-emergency"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {form.watch('bpUnrecordable') ? 'Unrecordable' : 'mmHg'}
                    </div>
                  </div>
                </div>

                {/* Pulse */}
                <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                  <div className="text-center">
                    <div className="flex items-center justify-center space-x-2 mb-3">
                      <div className="text-sm font-semibold text-gray-700">Heart Rate</div>
                      <FormField
                        control={form.control}
                        name="pulseUnrecordable"
                        render={({ field }) => (
                          <TouchFeedback>
                            <Button
                              type="button"
                              variant={field.value ? "destructive" : "outline"}
                              size="sm"
                              className={`text-xs px-2 py-1 h-6 transition-all duration-200 ${
                                field.value 
                                  ? 'bg-red-500 hover:bg-red-600 text-white' 
                                  : 'text-red-500 hover:bg-red-50 border-red-300'
                              }`}
                              onClick={() => {
                                field.onChange(!field.value);
                                if (!field.value) {
                                  form.setValue('pulse', undefined);
                                }
                              }}
                              data-testid="button-pulse-unrecordable"
                            >
                              {field.value ? '✓ Unrecordable' : 'Unrecordable'}
                            </Button>
                          </TouchFeedback>
                        )}
                      />
                    </div>
                    <div className={`transition-opacity duration-200 ${
                      form.watch('pulseUnrecordable') ? 'opacity-50 pointer-events-none' : 'opacity-100'
                    }`}>
                      <FormField
                        control={form.control}
                        name="pulse"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="72"
                                className="text-center text-2xl font-bold h-16 border-2 border-red-300 text-red-600"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                                disabled={form.watch('pulseUnrecordable')}
                                data-testid="input-pulse-emergency"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {form.watch('pulseUnrecordable') ? 'Unrecordable' : 'bpm'}
                    </div>
                  </div>
                </div>

                {/* Respirations */}
                <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                  <div className="text-center">
                    <div className="text-sm font-semibold text-gray-700 mb-3">Respirations</div>
                    <FormField
                      control={form.control}
                      name="respirations"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="16"
                              className="text-center text-2xl font-bold h-16 border-2 border-green-300 text-green-600"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                              data-testid="input-respirations-emergency"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <div className="text-xs text-gray-500 mt-1">breaths/min</div>
                  </div>
                </div>

                {/* SPO2 */}
                <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm md:col-span-2 lg:col-span-1">
                  <div className="text-center">
                    <div className="flex items-center justify-center space-x-2 mb-3">
                      <div className="text-sm font-semibold text-gray-700">Oxygen Saturation</div>
                      <FormField
                        control={form.control}
                        name="spo2Unrecordable"
                        render={({ field }) => (
                          <TouchFeedback>
                            <Button
                              type="button"
                              variant={field.value ? "destructive" : "outline"}
                              size="sm"
                              className={`text-xs px-2 py-1 h-6 transition-all duration-200 ${
                                field.value 
                                  ? 'bg-red-500 hover:bg-red-600 text-white' 
                                  : 'text-red-500 hover:bg-red-50 border-red-300'
                              }`}
                              onClick={() => {
                                field.onChange(!field.value);
                                if (!field.value) {
                                  form.setValue('spo2', undefined);
                                }
                              }}
                              data-testid="button-spo2-unrecordable"
                            >
                              {field.value ? '✓ Unrecordable' : 'Unrecordable'}
                            </Button>
                          </TouchFeedback>
                        )}
                      />
                    </div>
                    <div className={`transition-opacity duration-200 ${
                      form.watch('spo2Unrecordable') ? 'opacity-50 pointer-events-none' : 'opacity-100'
                    }`}>
                      <FormField
                        control={form.control}
                        name="spo2"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="98"
                                className="text-center text-2xl font-bold h-16 border-2 border-purple-300 text-purple-600"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                                disabled={form.watch('spo2Unrecordable')}
                                data-testid="input-spo2-emergency"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {form.watch('spo2Unrecordable') ? 'Unrecordable' : 'SPO2 %'}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* ABC Assessment */}
          <Card className="bg-gradient-to-r from-red-50 to-orange-50 border-red-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center space-x-2 text-red-800">
                <AlertTriangle className="h-5 w-5" />
                <span>ABC Assessment & Interventions</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="abc-vertical-nuclear">
                <FormField
                  control={form.control}
                  name="airway"
                  render={({ field }) => (
                    <FormItem style={{display: 'block', width: '100%', marginBottom: '16px'}}>
                      <div className={`w-full p-4 rounded-xl border-2 transition-all duration-200 ${
                        field.value 
                          ? 'bg-red-100 border-red-400 shadow-md' 
                          : 'bg-white border-red-200 hover:border-red-300'
                      }`} style={{display: 'block', width: '100%'}}>
                        <div className="flex items-center space-x-3">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-airway"
                              className="data-[state=checked]:bg-red-600 data-[state=checked]:border-red-600 h-6 w-6"
                            />
                          </FormControl>
                          <div className="flex-1">
                            <FormLabel className="font-bold text-red-600 text-lg cursor-pointer">
                              AIRWAY
                            </FormLabel>
                            <p className="text-sm text-gray-700 mt-1">Management needed</p>
                          </div>
                        </div>
                      </div>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="breathing"
                  render={({ field }) => (
                    <FormItem style={{display: 'block', width: '100%', marginBottom: '16px'}}>
                      <div className={`w-full p-4 rounded-xl border-2 transition-all duration-200 ${
                        field.value 
                          ? 'bg-blue-100 border-blue-400 shadow-md' 
                          : 'bg-white border-blue-200 hover:border-blue-300'
                      }`} style={{display: 'block', width: '100%'}}>
                        <div className="flex items-center space-x-3">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-breathing"
                              className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600 h-6 w-6"
                            />
                          </FormControl>
                          <div className="flex-1">
                            <FormLabel className="font-bold text-blue-600 text-lg cursor-pointer">
                              BREATHING
                            </FormLabel>
                            <p className="text-sm text-gray-700 mt-1">Support provided</p>
                          </div>
                        </div>
                      </div>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="circulation"
                  render={({ field }) => (
                    <FormItem style={{display: 'block', width: '100%', marginBottom: '0px'}}>
                      <div className={`w-full p-4 rounded-xl border-2 transition-all duration-200 ${
                        field.value 
                          ? 'bg-green-100 border-green-400 shadow-md' 
                          : 'bg-white border-green-200 hover:border-green-300'
                      }`} style={{display: 'block', width: '100%'}}>
                        <div className="flex items-center space-x-3">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-circulation"
                              className="data-[state=checked]:bg-green-600 data-[state=checked]:border-green-600 h-6 w-6"
                            />
                          </FormControl>
                          <div className="flex-1">
                            <FormLabel className="font-bold text-green-600 text-lg cursor-pointer">
                              CIRCULATION
                            </FormLabel>
                            <p className="text-sm text-gray-700 mt-1">IV/Bleeding control</p>
                          </div>
                        </div>
                      </div>
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Essential Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardContent className="pt-4">
                <FormField
                  control={form.control}
                  name="complaint"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Primary Complaint *</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Brief description of the emergency..."
                          className="min-h-[80px]"
                          data-testid="textarea-complaint-emergency"
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-4 space-y-3">
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center space-x-2">
                        <MapPin className="h-4 w-4" />
                        <span>Location</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Scene location"
                          data-testid="input-location-emergency"
                          {...field}
                        />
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
                    <SelectTrigger data-testid="select-state-emergency" className="mb-3">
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

                {/* Step 2: Select Hospital */}
                <FormField
                  control={form.control}
                  name="destination"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center space-x-2">
                        <Phone className="h-4 w-4" />
                        <span>Step 2: Destination Hospital *</span>
                        {selectedState && (
                          <span className="text-xs text-blue-600 ml-2">
                            ({filteredHospitals.length} in {selectedState})
                          </span>
                        )}
                      </FormLabel>
                      <FormControl>
                        <Select 
                          onValueChange={field.onChange} 
                          value={field.value || ''}
                          disabled={!selectedState}
                        >
                          <SelectTrigger data-testid="select-destination-emergency">
                            <SelectValue placeholder={
                              !selectedState 
                                ? "Select state first" 
                                : `Choose hospital in ${selectedState}`
                            } />
                          </SelectTrigger>
                          <SelectContent className="max-h-60">
                            {selectedState && filteredHospitals.length > 0 ? (
                              filteredHospitals.map((hospital) => (
                                <SelectItem key={hospital.value} value={hospital.label}>
                                  <span className="font-medium">{hospital.label}</span>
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
                          Select a state above to see hospitals
                        </p>
                      )}
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </div>

          {/* Photo Documentation */}
          <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center space-x-2 text-purple-800">
                <Camera className="h-5 w-5" />
                <span>Photo Documentation</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <PhotoCapture onPhotosUpdate={handlePhotosUpdate} initialPhotos={photos} />
            </CardContent>
          </Card>

          {/* Quick Report Preview */}
          {form.watch('complaint') && (
            <Card className="bg-blue-50">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Quick Report</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-xs whitespace-pre-wrap font-mono bg-white p-3 rounded border">
                  {generateQuickReport()}
                </pre>
              </CardContent>
            </Card>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            size="lg"
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4"
            disabled={saveMutation.isPending}
            data-testid="button-save-emergency"
          >
            {saveMutation.isPending ? "SAVING..." : "SAVE EMERGENCY REPORT"}
          </Button>
        </form>
      </Form>
    </div>
  );
}