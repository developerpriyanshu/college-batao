import React from 'react';
import { Mail, Phone } from 'lucide-react';

const TermsAndConditions = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <section className="bg-white py-12 border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Terms & Conditions</h1>
          <p className="text-gray-600">Last Updated: January 2025</p>
        </div>
      </section>

      {/* Content Section */}
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 bg-white rounded-lg shadow-sm p-8">
          <div className="space-y-8">
            {/* Introduction */}
            <div>
              <p className="text-gray-700 leading-relaxed">
                By accessing or using the CollegeBatao website, you agree to the following terms.
              </p>
            </div>

            {/* Website Usage */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Website Usage</h2>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  <span>Content is for informational and guidance purposes only</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  <span>Users must not misuse or attempt unauthorized access</span>
                </li>
              </ul>
            </div>

            {/* Service Disclaimer */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Service Disclaimer</h2>
              <p className="text-gray-700 leading-relaxed">
                CollegeBatao provides educational guidance and does not guarantee admission to any institution. All decisions regarding college admissions remain with the respective educational institutions.
              </p>
            </div>

            {/* Information Accuracy */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Information Accuracy</h2>
              <p className="text-gray-700 leading-relaxed">
                While we strive for accuracy, information may change and should be verified directly with colleges. CollegeBatao is not liable for any inaccuracies or outdated information.
              </p>
            </div>

            {/* User Responsibility */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">User Responsibility</h2>
              <p className="text-gray-700 leading-relaxed">
                Users are responsible for decisions made based on the information provided. We recommend consulting with official sources and conducting independent research before making any decisions.
              </p>
            </div>

            {/* Intellectual Property */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Intellectual Property</h2>
              <p className="text-gray-700 leading-relaxed">
                All website content, branding, logos, and design belong to CollegeBatao. Unauthorized use, reproduction, or distribution is prohibited.
              </p>
            </div>

            {/* Limitation of Liability */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Limitation of Liability</h2>
              <p className="text-gray-700 leading-relaxed">
                CollegeBatao is not responsible for any loss, damage, or inconvenience arising from the use of this website or the information provided herein.
              </p>
            </div>

            {/* Termination */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Termination</h2>
              <p className="text-gray-700 leading-relaxed">
                We reserve the right to restrict or terminate access to any user who misuses the website or violates these terms.
              </p>
            </div>

            {/* Governing Law */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Governing Law</h2>
              <p className="text-gray-700 leading-relaxed">
                These terms and conditions are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of courts in New Delhi, India.
              </p>
            </div>

            {/* Contact Information */}
            <div className="border-t pt-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Contact Information</h2>
              <p className="text-gray-700 mb-4">
                If you have any questions about these Terms & Conditions, please contact us:
              </p>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-gray-700">
                  <Mail className="h-5 w-5 text-blue-600" />
                  <a href="mailto:collegebatao137@gmail.com" className="hover:text-blue-600 transition-colors">
                    collegebatao137@gmail.com
                  </a>
                </div>
                <div className="flex items-center space-x-2 text-gray-700">
                  <Phone className="h-5 w-5 text-blue-600" />
                  <a href="tel:+917718039345" className="hover:text-blue-600 transition-colors">
                    +91 7718039345
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TermsAndConditions;
