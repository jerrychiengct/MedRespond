import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Search, Heart, Activity } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";

const pediatricMedicalReferences = [
  {
    id: 1,
    title: "Pediatric Vital Signs",
    category: "Assessment", 
    icon: Heart,
    isTable: true,
    content: [] // Content is now rendered as React components
  },
  {
    id: 2,
    title: "Pediatric Pain Assessment",
    category: "Assessment",
    icon: Activity,
    content: [
      "Ages 0-3: FLACC Scale (Face, Legs, Activity, Cry, Consolability)",
      "Ages 3-7: Wong-Baker FACES Scale",
      "Ages 8+: Numeric Rating Scale (0-10)",
      "Behavioral indicators: Crying, restlessness, guarding",
      "Physiological signs: Increased HR, BP, RR"
    ]
  }
];

export default function PediatricMedicalNotes() {
  const [searchTerm, setSearchTerm] = useState<string>('');

  const filteredReferences = pediatricMedicalReferences.filter(ref => 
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
          {reference.isTable ? (
            <div className="text-sm text-gray-700">
              <div className="text-sm font-semibold mb-3 text-blue-800">PALS Guidelines 2015</div>
              <div className="overflow-x-auto">
                <table className="min-w-full border border-gray-300 text-xs">
                  <thead className="bg-blue-50">
                    <tr>
                      <th className="border border-gray-300 px-2 py-1 text-left font-semibold">Age</th>
                      <th className="border border-gray-300 px-2 py-1 text-left font-semibold">Heart Rate (bpm)</th>
                      <th className="border border-gray-300 px-2 py-1 text-left font-semibold">Respiratory Rate</th>
                      <th className="border border-gray-300 px-2 py-1 text-left font-semibold">Blood Pressure (mmHg)</th>
                      <th className="border border-gray-300 px-2 py-1 text-left font-semibold">Hypotension</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white">
                    <tr className="hover:bg-gray-50">
                      <td className="border border-gray-300 px-2 py-1 font-medium">Birth (12h) &lt;1kg</td>
                      <td className="border border-gray-300 px-2 py-1">-</td>
                      <td className="border border-gray-300 px-2 py-1">-</td>
                      <td className="border border-gray-300 px-2 py-1">39-59 / 16-36</td>
                      <td className="border border-gray-300 px-2 py-1">&lt;40-50</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="border border-gray-300 px-2 py-1 font-medium">Birth (12h) 3kg</td>
                      <td className="border border-gray-300 px-2 py-1">-</td>
                      <td className="border border-gray-300 px-2 py-1">-</td>
                      <td className="border border-gray-300 px-2 py-1">60-76 / 31-45</td>
                      <td className="border border-gray-300 px-2 py-1">&lt;50</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="border border-gray-300 px-2 py-1 font-medium">Neonate (&lt;28d)</td>
                      <td className="border border-gray-300 px-2 py-1">
                        100-205 awake<br />90-160 asleep
                      </td>
                      <td className="border border-gray-300 px-2 py-1">-</td>
                      <td className="border border-gray-300 px-2 py-1">67-84 / 35-53</td>
                      <td className="border border-gray-300 px-2 py-1">&lt;60</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="border border-gray-300 px-2 py-1 font-medium">Infant (1-12 mos)</td>
                      <td className="border border-gray-300 px-2 py-1">100-190 awake</td>
                      <td className="border border-gray-300 px-2 py-1">30-53</td>
                      <td className="border border-gray-300 px-2 py-1">72-104 / 37-56</td>
                      <td className="border border-gray-300 px-2 py-1">&lt;70</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="border border-gray-300 px-2 py-1 font-medium">Toddler (1-2y)</td>
                      <td className="border border-gray-300 px-2 py-1">
                        98-140 awake<br />80-120 asleep
                      </td>
                      <td className="border border-gray-300 px-2 py-1">22-37</td>
                      <td className="border border-gray-300 px-2 py-1">86-106 / 42-63</td>
                      <td className="border border-gray-300 px-2 py-1">-</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="border border-gray-300 px-2 py-1 font-medium">Preschool (3-5y)</td>
                      <td className="border border-gray-300 px-2 py-1">
                        80-120 awake<br />65-100 asleep
                      </td>
                      <td className="border border-gray-300 px-2 py-1">20-28</td>
                      <td className="border border-gray-300 px-2 py-1">89-112 / 46-72</td>
                      <td className="border border-gray-300 px-2 py-1">&lt;70 + (age × 2)</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="border border-gray-300 px-2 py-1 font-medium">School-age (6-11y)</td>
                      <td className="border border-gray-300 px-2 py-1">
                        75-118 awake<br />58-90 asleep
                      </td>
                      <td className="border border-gray-300 px-2 py-1">18-25</td>
                      <td className="border border-gray-300 px-2 py-1">97-115 / 57-76</td>
                      <td className="border border-gray-300 px-2 py-1">-</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="border border-gray-300 px-2 py-1 font-medium">Preadolescent (10-11y)</td>
                      <td className="border border-gray-300 px-2 py-1">-</td>
                      <td className="border border-gray-300 px-2 py-1">-</td>
                      <td className="border border-gray-300 px-2 py-1">102-120 / 61-80</td>
                      <td className="border border-gray-300 px-2 py-1">-</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="border border-gray-300 px-2 py-1 font-medium">Adolescent (12-15y)</td>
                      <td className="border border-gray-300 px-2 py-1">
                        60-100 awake<br />50-90 asleep
                      </td>
                      <td className="border border-gray-300 px-2 py-1">12-20</td>
                      <td className="border border-gray-300 px-2 py-1">110-131 / 64-83</td>
                      <td className="border border-gray-300 px-2 py-1">&lt;90</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              
              <div className="mt-4 space-y-2 text-xs">
                <div className="font-semibold text-gray-700">Temperature (°C) - All Ages:</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>• Rectal: 36.6-38.0</div>
                  <div>• Tympanic: 35.8-38.0</div>
                  <div>• Oral: 35.5-37.5</div>
                  <div>• Axillary: 36.5-37.5</div>
                </div>
                <div className="font-semibold text-gray-700 mt-3">Oxygen Saturation (SpO2):</div>
                <div>• Lower in immediate newborn period</div>
                <div>• Beyond newborn: SpO2 &lt;90-92% may suggest respiratory condition or cyanotic heart disease</div>
              </div>
            </div>
          ) : (
            <ul className="space-y-1">
              {reference.content.map((item: string, index: number) => (
                <li key={index} className="text-sm text-gray-700 flex items-start">
                  <span className="text-medical-blue mr-2">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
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
          <h1 className="text-2xl font-bold text-gray-900">Pediatric Medical Notes</h1>
          <p className="text-gray-600">Age-specific vital signs and clinical guidelines for pediatric patients</p>
        </div>
      </div>

      {/* Main Content */}
      <Card className="elevation-2">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Heart className="h-5 w-5" />
            <span>Pediatric Clinical References</span>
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
                placeholder="Search pediatric medical references..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-pediatric-references"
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
                Pediatric medical references based on PALS Guidelines 2015 and evidence-based practice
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