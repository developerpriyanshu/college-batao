import React from 'react';
import { Mail, Phone } from 'lucide-react';

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <section className="bg-white py-12 border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Privacy Policy</h1>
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
                At CollegeBatao, we respect your privacy and are committed to protecting the personal information of our users.
              </p>
            </div>

            {/* Information We Collect */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Information We Collect</h2>
              <p className="text-gray-700 leading-relaxed">
                We may collect personal details such as name, email address, phone number, and educational preferences when users submit enquiry or counselling forms or contact us through the website.
              </p>
            </div>

            {/* How We Use Your Information */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">How We Use Your Information</h2>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  <span>To provide admission guidance and counselling services</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  <span>To respond to user queries</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  <span>To improve website performance and user experience</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  <span>To communicate updates and opportunities</span>
                </li>
              </ul>
            </div>

            {/* Data Protection */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Data Protection</h2>
              <p className="text-gray-700 leading-relaxed">
                We do not sell, trade, or rent user information to third parties. All data is securely stored and accessed only for legitimate business purposes.
              </p>
            </div>

            {/* Cookies */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Cookies</h2>
              <p className="text-gray-700 leading-relaxed">
                The website may use cookies to improve user experience and analyze traffic.
              </p>
            </div>

            {/* Third-Party Links */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Third-Party Links</h2>
              <p className="text-gray-700 leading-relaxed">
                CollegeBatao may include links to external websites. We are not responsible for their privacy policies.
              </p>
            </div>

            {/* User Consent */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">User Consent</h2>
              <p className="text-gray-700 leading-relaxed">
                By using this website, users agree to this Privacy Policy.
              </p>
            </div>

            {/* Policy Updates */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Policy Updates</h2>
              <p className="text-gray-700 leading-relaxed">
                This policy may be updated periodically. We encourage users to review this page regularly.
              </p>
            </div>

            {/* Contact Information */}
            <div className="border-t pt-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Contact Information</h2>
              <p className="text-gray-700 mb-4">
                If you have any questions about this Privacy Policy, please contact us:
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

export default PrivacyPolicy;
