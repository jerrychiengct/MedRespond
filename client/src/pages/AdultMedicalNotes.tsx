import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Search, Heart, Activity, Shield } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";

const adultMedicalReferences = [
  {
    id: 1,
    title: "Adult Vital Signs",
    category: "Assessment",
    icon: Heart,
    content: [
      "Heart Rate: 60-100 bpm",
      "Blood Pressure: 120/80 mmHg (normal)",
      "Respiratory Rate: 12-20 breaths/min",
      "Temperature: 36.1-37.2°C",
      "Oxygen Saturation: >95%",
      "Pain Score: 0-10 scale (0=no pain, 10=worst possible)"
    ]
  },
  {
    id: 2,
    title: "Adult Pain Assessment",
    category: "Assessment",
    icon: Activity,
    content: [
      "0: No pain",
      "1-3: Mild pain",
      "4-6: Moderate pain", 
      "7-9: Severe pain",
      "10: Worst possible pain"
    ]
  },
  {
    id: 3,
    title: "Glasgow Coma Scale (GCS)",
    category: "Neurological",
    icon: Shield,
    content: [
      "Eye Opening: Spontaneous (4), To voice (3), To pain (2), None (1)",
      "Verbal Response: Oriented (5), Confused (4), Inappropriate (3), Incomprehensible (2), None (1)",
      "Motor Response: Obeys commands (6), Localizes pain (5), Withdraws (4), Flexion (3), Extension (2), None (1)",
      "Total Score: 15 (normal) to 3 (lowest)"
    ]
  }
];

export default function AdultMedicalNotes() {
  const [searchTerm, setSearchTerm] = useState<string>('');

  const filteredReferences = adultMedicalReferences.filter(ref => 
    ref.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ref.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ref.content.some(item => item.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const renderReferenceCard = (reference: any) => {
    const IconComponent = reference.icon;
    return (
      <Card key={reference.id} className="mb-4 hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center space-x-2 text-lg">
            <IconComponent className="h-5 w-5 text-medical-blue" />
            <span>{reference.title}</span>
            <span className="text-xs bg-gray-100 px-2 py-1 rounded-full text-gray-600 ml-auto">
              {reference.category}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-1">
            {reference.content.map((item: string, index: number) => (
              <li key={index} className="text-sm text-gray-700 flex items-start">
                <span className="text-medical-blue mr-2">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6 p-4">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link href="/basic-medical-notes">
          <Button variant="outline" size="sm" data-testid="button-back">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Selection
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Adult Medical Notes</h1>
          <p className="text-gray-600">Vital signs and clinical guidelines for adult patients</p>
        </div>
      </div>

      {/* Main Content */}
      <Card className="elevation-2">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Heart className="h-5 w-5" />
            <span>Adult Clinical References</span>
            <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full font-medium">
              Free To Access
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search adult medical references..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-adult-references"
              />
            </div>

            {/* References List */}
            <div className="space-y-4">
              {filteredReferences.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Search className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No references found matching your search.</p>
                </div>
              ) : (
                filteredReferences.map(renderReferenceCard)
              )}
            </div>

            {/* Footer Info */}
            <div className="text-center text-xs text-gray-500 mt-8 p-4 bg-gray-50 rounded-lg">
              <div className="mb-2">
                Adult medical references for patient assessment and clinical decision-making
              </div>
              <div className="flex items-center justify-center gap-1 text-green-600">
                <span className="font-medium">✓ Free Access</span>
                <span className="text-gray-400">•</span>
                <span className="text-gray-500">More premium content coming soon for subscribers</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}