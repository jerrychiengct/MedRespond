import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Info, User, Code, Heart, MessageSquare } from 'lucide-react';
import bankQrCode from '@assets/QR_1756560753691.png';
import bitcoinQrCode from '@assets/qr_code_png_1756635425093.png';


export default function About() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* About This Tool */}
      <Card className="elevation-2">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Info className="h-5 w-5 text-blue-500" />
            <span>About This Tool</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="mb-4">
            <h3 className="font-semibold text-lg">MedRespond</h3>
          </div>
          <div>
            
            {/* Educational Use Disclaimer */}
            <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-4 rounded-r-lg">
              <div className="flex">
                <div className="flex-shrink-0">
                  <Info className="h-5 w-5 text-blue-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-blue-700 font-medium">
                    Educational Simulation Tool
                  </p>
                  <p className="text-sm text-blue-600 mt-1">
                    This tool is currently designed for educational simulation purposes only. 
                    I hope that one day it will be able to serve pre-hospital care providers 
                    in real emergency situations.
                  </p>
                </div>
              </div>
            </div>

            {/* Important Medical Disclaimer */}
            <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-4 rounded-r-lg">
              <div className="flex">
                <div className="flex-shrink-0">
                  <Info className="h-5 w-5 text-red-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700 font-medium">
                    Important Medical Disclaimer
                  </p>
                  <div className="text-sm text-red-600 mt-1 space-y-2">
                    <p>
                      <strong>This application is NOT endorsed by the Ministry of Health (MOH) Malaysia</strong> 
                      and is not associated with any official medical body or organization.
                    </p>
                    <p>
                      This tool is created solely for reference purposes. Any medical protocols applied 
                      should refer to your local institutional policies or according to official 
                      MOH guidelines and Clinical Practice Guidelines (CPG).
                    </p>
                    <p>
                      The creator strives to upload information from reliable sources, including 
                      Clinical Practice Guidelines produced by Malaysia's MOH, but users must 
                      verify all information against current official guidelines.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Privacy Data Protection Disclaimer */}
            <div className="bg-green-50 border-l-4 border-green-400 p-4 mb-4 rounded-r-lg">
              <div className="flex">
                <div className="flex-shrink-0">
                  <Info className="h-5 w-5 text-green-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-green-700 font-medium">
                    Data Privacy Assurance
                  </p>
                  <p className="text-sm text-green-600 mt-1">
                    <strong>No patient data will be at risk.</strong> This application is designed with privacy-first 
                    principles and does not store or transmit any personal or medical information to external servers. 
                    All data remains locally on your device and is automatically cleared when the application is closed.
                  </p>
                </div>
              </div>
            </div>
            
            <p className="text-gray-600 leading-relaxed">
              A professional pre-hospital emergency response application designed for Emergency Medical 
              Technicians and Support staff (EMTS) in Malaysia. MedRespond helps practice patient assessment, 
              clinical calculations, and emergency documentation following Malaysian medical protocols and standards.
            </p>
          </div>
          
          <div>
            <h4 className="font-medium mb-2">Key Features:</h4>
            <ul className="list-disc list-inside space-y-1 text-gray-600">
              <li>Comprehensive patient assessment with Malaysian Triage Scale 2022</li>
              <li>Clinical calculators for emergency medical calculations</li>
              <li>ATMIST handover report generation</li>
              <li>Pre-Hospital Care Notes based on Malaysia's PHLS Local Protocol</li>
              <li>Offline functionality for remote emergency locations</li>
              <li>Privacy-focused design with no personal data collection</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium mb-2">Target Users:</h4>
            <ul className="list-disc list-inside space-y-1 text-gray-600">
              <li>Emergency Medical Technicians (EMT) - for training and simulation</li>
              <li>Emergency Medical Support Staff (EMTS) - for educational purposes</li>
              <li>Paramedics and Assistant Medical Officers - for practice scenarios</li>
              <li>Emergency Response Personnel in Malaysia - for learning and simulation</li>
              <li>Medical students and healthcare educators</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* User Feedback Section */}
      <Card className="elevation-2 border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-blue-800">
            <MessageSquare className="h-5 w-5" />
            <span>Share Your Feedback & Recommendations</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-blue-700 mb-4">
            I value your input! Join our community to share your views, recommendations, and suggestions for improving MedRespond. Your feedback helps me enhance the tool for Malaysian emergency medical professionals.
          </p>
          <div className="bg-white rounded-lg p-4 border border-blue-200">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-500 p-2 rounded-full">
                <MessageSquare className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-blue-800 mb-1">Join our Telegram Discussion Group</p>
                <p className="text-sm text-blue-600 mb-2">
                  Connect with other users, share experiences, and help shape the future of MedRespond
                </p>
                <a 
                  href="https://t.me/+LqkKKZnaTq9iNDFl" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
                  data-testid="link-telegram-feedback"
                >
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Join Telegram Group
                </a>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Early Patrons Section */}
      <Card className="elevation-2 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Heart className="h-5 w-5 text-red-500" />
            <span>Early Patrons & Supporters</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-gray-700 leading-relaxed">
            Special recognition for our early supporters who believe in improving emergency medical care in Malaysia.
          </p>
          
          {/* FORCED UPDATE - PATRON INFORMATION MUST DISPLAY */}
          <div className="bg-white rounded-lg p-6 border border-blue-200 shadow-sm">
            <h4 className="font-semibold text-blue-900 mb-4 text-lg">🌟 Founding Patrons</h4>
            
            {/* FOUNDING PATRONS LIST - COMPACT STYLE */}
            <ul className="space-y-2 mb-4">
              <li className="flex items-center space-x-3 p-2 bg-amber-50 rounded-lg border border-amber-200">
                <span className="text-lg">🥇</span>
                <span className="font-semibold text-amber-800">The AMO Updates</span>
              </li>
              <li className="flex items-center space-x-3 p-2 bg-blue-50 rounded-lg border border-blue-200">
                <span className="text-lg">🥈</span>
                <span className="font-semibold text-blue-800">Mohd Amizam bin Omar</span>
              </li>
            </ul>
            
            <div className="text-center py-3 border-t border-blue-100 bg-blue-50 rounded-lg">
              <p className="text-sm font-medium text-blue-800">
                🙏 Heartfelt gratitude to our founding patrons for believing in improving emergency medical care in Malaysia
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* About the Author */}
      <Card className="elevation-2">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <User className="h-5 w-5 text-green-500" />
            <span>About the Author</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <User className="h-12 w-12 text-green-500 flex-shrink-0" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Jerry Chieng Chin Tung</h3>
                <p className="text-sm text-gray-600">Assistant Medical Officer</p>
              </div>
            </div>
            
            <div className="space-y-3">
              <p className="text-gray-700 leading-relaxed">
                An Assistant Medical Officer with a strong interest in emergency medicine, 
                pre-hospital care, and technology, particularly generative AI.
              </p>
              
              <p className="text-gray-700 leading-relaxed">
                While not actively developing tools at present, I am keen to explore opportunities 
                to create solutions that could enhance efficiency and decision-making within 
                Malaysia's healthcare setting. I also welcome the chance to better understand 
                and apply the potential benefits of AI in healthcare.
              </p>
              
              <div className="border-t pt-3 mt-4">
                <h4 className="font-medium text-gray-900 mb-2">Connect</h4>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">Facebook:</span>
                  <a 
                    href="https://facebook.com/jerrycct" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:text-blue-800 underline"
                    data-testid="link-facebook"
                  >
                    facebook.com/jerrycct
                  </a>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Technical Information */}
      <Card className="elevation-2">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Code className="h-5 w-5 text-purple-500" />
            <span>Technical Details</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-medium mb-2">Technology Stack:</h4>
            <ul className="list-disc list-inside space-y-1 text-gray-600">
              <li>Frontend: React 18 with TypeScript</li>
              <li>UI Framework: Tailwind CSS with shadcn/ui components</li>
              <li>Backend: Express.js with TypeScript</li>
              <li>Database: PostgreSQL with Drizzle ORM</li>
              <li>Mobile: Capacitor for Android/iOS development</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium mb-2">Privacy & Security:</h4>
            <ul className="list-disc list-inside space-y-1 text-gray-600">
              <li>No personal data collection or tracking</li>
              <li>Local data storage for offline functionality</li>
              <li>Secure HTTPS communication</li>
              <li>Compliant with medical data privacy standards</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium mb-2">Version Information:</h4>
            <p className="text-gray-600">
              Built with modern web technologies for optimal performance and accessibility 
              in emergency medical response scenarios.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Support This Project */}
      <Card className="elevation-2 border-orange-200 bg-orange-50">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Heart className="h-5 w-5 text-orange-500" />
            <span>Support This Project</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-gray-700 leading-relaxed mb-4">
              This Malaysian EMTS Assist Tool is developed and maintained as a free resource 
              to support our emergency medical services personnel. The core features (Emergency Mode, 
              Assessment, Clinical Calculators) will always remain free for all users.
            </p>
            
            <p className="text-gray-700 leading-relaxed mb-4">
              <strong>Future Care Notes Feature:</strong> The Pre-Hospital Care Notes section may 
              require a monthly subscription in the future to cover development and maintenance costs. 
              However, with proper sponsorship support, this feature could also remain free. 
              Your donations help us explore keeping all features accessible to Malaysian EMTs.
            </p>
            
            <p className="text-gray-700 leading-relaxed mb-4">
              Your support helps ensure this tool stays up-to-date with Malaysian medical 
              protocols and continuously improved based on field feedback from EMTs and paramedics.
            </p>
          </div>

          <div className="bg-white rounded-lg p-6 border-2 border-orange-300">
            <h4 className="font-medium text-gray-900 mb-4 text-center">Donation Options</h4>
            
            {/* Donation Methods */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Malaysian Bank QR */}
              <div className="text-center">
                <h5 className="font-medium text-gray-800 mb-3">Malaysian Bank Transfer</h5>
                <div className="flex justify-center mb-3">
                  <img 
                    src={bankQrCode}
                    alt="Malaysian Bank QR Code"
                    className="w-40 h-40 rounded-lg border-2 border-gray-200 shadow-sm object-cover"
                  />
                </div>
                <p className="text-xs text-gray-600">
                  Scan for local bank transfer (Malaysia)
                </p>
              </div>
              
              {/* Bitcoin QR */}
              <div className="text-center">
                <h5 className="font-medium text-gray-800 mb-3">Bitcoin Wallet</h5>
                <div className="flex justify-center mb-3">
                  <img 
                    src={bitcoinQrCode}
                    alt="Bitcoin Wallet QR Code"
                    className="w-40 h-40 rounded-lg border-2 border-gray-200 shadow-sm object-contain"
                  />
                </div>
                <div className="text-xs text-gray-600 space-y-1">
                  <p>Bitcoin Address:</p>
                  <code className="bg-gray-100 px-2 py-1 rounded text-xs break-all">
                    1BwmqVTgrhtk2o7e9Tqpg9T3fPQL5K2b6K
                  </code>
                </div>
              </div>
            </div>
            
            <div className="text-center mt-4 pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-600 mb-1">
                Choose your preferred donation method above
              </p>
              <p className="text-xs text-gray-500">
                All donations go directly to supporting the development and maintenance of this tool
              </p>
            </div>
          </div>

          <div className="text-sm text-gray-600 text-center">
            <p>Questions about donations? Contact Jerry Chieng Chin Tung: 
              <a 
                href="https://facebook.com/jerrycct" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 underline ml-1"
                data-testid="link-donation-contact"
              >
                facebook.com/jerrycct
              </a>
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Acknowledgments */}
      <Card className="elevation-2">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Heart className="h-5 w-5 text-red-500" />
            <span>Acknowledgments</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600 leading-relaxed">
            This tool is developed to support Malaysian emergency medical services personnel 
            in providing efficient and standardized pre-hospital care. Special thanks to the 
            Malaysian healthcare community for their dedication to emergency medical response.
          </p>
          <div className="mt-4 text-sm text-gray-500">
            <p>For support or feedback, please contact Jerry Chieng Chin Tung via Facebook: 
              <a 
                href="https://facebook.com/jerrycct" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 underline ml-1"
                data-testid="link-contact-facebook"
              >
                facebook.com/jerrycct
              </a>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}