import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Shield, Eye, Lock, FileText } from 'lucide-react';

const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center mb-4">
            <Link
              to="/"
              className="flex items-center text-teal-600 hover:text-teal-700 font-medium text-sm sm:text-base mr-6"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Link>
          </div>
          <div className="flex items-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-r from-teal-500 to-purple-500 rounded-full mr-4">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Privacy Policy</h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1">How we protect and handle your information</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 sm:p-8">
          <div className="prose prose-gray dark:prose-invert max-w-none">
            <div className="mb-8">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                <strong>Last Updated:</strong> January 26, 2025
              </p>
              <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
                At Dunn Trippin' Apparel, we are committed to protecting your privacy and ensuring the security of your personal information. This Privacy Policy explains how we collect, use, and safeguard your data when you visit our website or make a purchase.
              </p>
            </div>

            <div className="space-y-8">
              {/* Information We Collect */}
              <section>
                <div className="flex items-center mb-4">
                  <Eye className="h-5 w-5 text-teal-500 mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Information We Collect</h2>
                </div>
                <div className="space-y-4 text-gray-700 dark:text-gray-300">
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white mb-2">Personal Information</h3>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Name and contact information (email, phone, address)</li>
                      <li>Payment information (processed securely through our payment providers)</li>
                      <li>Order history and preferences</li>
                      <li>Account credentials (if you create an account)</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white mb-2">Automatically Collected Information</h3>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>IP address and browser information</li>
                      <li>Website usage data and analytics</li>
                      <li>Cookies and similar tracking technologies</li>
                      <li>Device information and preferences</li>
                    </ul>
                  </div>
                </div>
              </section>

              {/* How We Use Your Information */}
              <section>
                <div className="flex items-center mb-4">
                  <FileText className="h-5 w-5 text-purple-500 mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">How We Use Your Information</h2>
                </div>
                <div className="text-gray-700 dark:text-gray-300">
                  <p className="mb-4">We use your information to:</p>
                  <ul className="list-disc list-inside space-y-2 ml-4">
                    <li>Process and fulfill your orders</li>
                    <li>Communicate with you about your purchases</li>
                    <li>Provide customer support and respond to inquiries</li>
                    <li>Improve our website and services</li>
                    <li>Send promotional emails (with your consent)</li>
                    <li>Prevent fraud and ensure security</li>
                    <li>Comply with legal obligations</li>
                  </ul>
                </div>
              </section>

              {/* Information Sharing */}
              <section>
                <div className="flex items-center mb-4">
                  <Lock className="h-5 w-5 text-red-500 mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Information Sharing</h2>
                </div>
                <div className="text-gray-700 dark:text-gray-300">
                  <p className="mb-4">We do not sell, trade, or rent your personal information to third parties. We may share your information only in the following circumstances:</p>
                  <ul className="list-disc list-inside space-y-2 ml-4">
                    <li><strong>Service Providers:</strong> With trusted partners who help us operate our business (payment processors, shipping companies, email services)</li>
                    <li><strong>Legal Requirements:</strong> When required by law or to protect our rights and safety</li>
                    <li><strong>Business Transfers:</strong> In the event of a merger, acquisition, or sale of assets</li>
                    <li><strong>With Your Consent:</strong> When you explicitly agree to share information</li>
                  </ul>
                </div>
              </section>

              {/* Data Security */}
              <section>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Data Security</h2>
                <div className="text-gray-700 dark:text-gray-300">
                  <p className="mb-4">We implement appropriate security measures to protect your personal information:</p>
                  <ul className="list-disc list-inside space-y-2 ml-4">
                    <li>SSL encryption for data transmission</li>
                    <li>Secure payment processing through certified providers</li>
                    <li>Regular security audits and updates</li>
                    <li>Limited access to personal information on a need-to-know basis</li>
                    <li>Secure data storage with backup and recovery procedures</li>
                  </ul>
                </div>
              </section>

              {/* Your Rights */}
              <section>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Your Rights</h2>
                <div className="text-gray-700 dark:text-gray-300">
                  <p className="mb-4">You have the right to:</p>
                  <ul className="list-disc list-inside space-y-2 ml-4">
                    <li>Access and review your personal information</li>
                    <li>Request corrections to inaccurate information</li>
                    <li>Request deletion of your personal information</li>
                    <li>Opt-out of marketing communications</li>
                    <li>Request data portability</li>
                    <li>Object to certain processing activities</li>
                  </ul>
                  <p className="mt-4">To exercise these rights, please contact us at admin@dunntrippinapparel.com.</p>
                </div>
              </section>

              {/* Cookies */}
              <section>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Cookies and Tracking</h2>
                <div className="text-gray-700 dark:text-gray-300">
                  <p className="mb-4">We use cookies and similar technologies to:</p>
                  <ul className="list-disc list-inside space-y-2 ml-4">
                    <li>Remember your preferences and settings</li>
                    <li>Analyze website traffic and usage patterns</li>
                    <li>Provide personalized content and recommendations</li>
                    <li>Enable social media features</li>
                  </ul>
                  <p className="mt-4">You can control cookies through your browser settings, but some features may not function properly if cookies are disabled.</p>
                </div>
              </section>

              {/* Third-Party Services */}
              <section>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Third-Party Services</h2>
                <div className="text-gray-700 dark:text-gray-300">
                  <p className="mb-4">Our website may contain links to third-party websites or integrate with third-party services. We are not responsible for the privacy practices of these external sites. We encourage you to review their privacy policies before providing any personal information.</p>
                </div>
              </section>

              {/* Children's Privacy */}
              <section>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Children's Privacy</h2>
                <div className="text-gray-700 dark:text-gray-300">
                  <p>Our website is not intended for children under 13 years of age. We do not knowingly collect personal information from children under 13. If we become aware that we have collected such information, we will take steps to delete it promptly.</p>
                </div>
              </section>

              {/* Changes to Privacy Policy */}
              <section>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Changes to This Privacy Policy</h2>
                <div className="text-gray-700 dark:text-gray-300">
                  <p>We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the new Privacy Policy on this page and updating the "Last Updated" date. We encourage you to review this Privacy Policy periodically.</p>
                </div>
              </section>

              {/* Contact Information */}
              <section className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Contact Us</h2>
                <div className="text-gray-700 dark:text-gray-300">
                  <p className="mb-4">If you have any questions about this Privacy Policy or our data practices, please contact us:</p>
                  <div className="space-y-2">
                    <p><strong>Email:</strong> info@dunntrippinapparel.com</p>
                    <p><strong>Address:</strong> Eclectic, Alabama</p>
                    <p><strong>Phone:</strong> 334.274.3706</p>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;