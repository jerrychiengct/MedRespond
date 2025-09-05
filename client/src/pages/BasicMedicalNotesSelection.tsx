import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Baby, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function BasicMedicalNotesSelection() {
  const dashboards = [
    {
      id: 'adults',
      title: 'Adult Medical Notes',
      description: 'Vital signs, pain assessment, and clinical guidelines for adult patients',
      icon: User,
      route: '/adult-medical-notes',
      color: 'bg-blue-50 hover:bg-blue-100 border-blue-200'
    },
    {
      id: 'pediatrics',
      title: 'Pediatric Medical Notes', 
      description: 'Age-specific vital signs, pain assessment, and clinical guidelines for pediatric patients',
      icon: Baby,
      route: '/pediatric-medical-notes',
      color: 'bg-green-50 hover:bg-green-100 border-green-200'
    }
  ];

  return (
    <div className="space-y-6 p-4">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link href="/care-notes">
          <Button variant="outline" size="sm" data-testid="button-back">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Care Notes
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Basic Medical Notes</h1>
          <p className="text-gray-600">General medical references and clinical guidelines</p>
        </div>
      </div>

      {/* Dashboard Selection */}
      <Card className="elevation-2">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <span>Select Patient Category</span>
            <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full font-medium">
              Free To Access
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {dashboards.map((dashboard) => {
              const IconComponent = dashboard.icon;
              return (
                <Link key={dashboard.id} href={dashboard.route}>
                  <Card className={`cursor-pointer transition-all duration-200 ${dashboard.color} hover:shadow-md`}>
                    <CardContent className="p-6">
                      <div className="flex items-start space-x-4">
                        <div className="p-3 bg-white rounded-lg shadow-sm">
                          <IconComponent className="h-8 w-8 text-medical-blue" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold mb-2">{dashboard.title}</h3>
                          <p className="text-sm text-gray-600 leading-relaxed">
                            {dashboard.description}
                          </p>
                          <div className="mt-4">
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="bg-white border-gray-300 hover:bg-gray-50"
                              data-testid={`button-${dashboard.id}`}
                            >
                              View {dashboard.title}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Info Section */}
      <div className="text-center text-xs text-gray-500 p-4 bg-gray-50 rounded-lg">
        <div className="mb-2">
          Access essential medical references organized by patient demographics
        </div>
        <div className="flex items-center justify-center gap-1 text-green-600">
          <span className="font-medium">✓ Free Access</span>
          <span className="text-gray-400">•</span>
          <span className="text-gray-500">More premium content coming soon for subscribers</span>
        </div>
      </div>
    </div>
  );
}