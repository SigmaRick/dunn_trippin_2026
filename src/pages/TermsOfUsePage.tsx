import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, FileText, Scale, AlertTriangle, CheckCircle } from 'lucide-react';

const TermsOfUsePage: React.FC = () => {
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
            <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full mr-4">
              <Scale className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Terms of Use</h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1">Legal terms and conditions for using our services</p>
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
                Welcome to Dunn Trippin' Apparel. These Terms of Use govern your use of our website and services. By accessing or using our website, you agree to be bound by these terms.
              </p>
            </div>

            <div className="space-y-8">
              {/* Acceptance of Terms */}
              <section>
                <div className="flex items-center mb-4">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Acceptance of Terms</h2>
                </div>
                <div className="text-gray-700 dark:text-gray-300">
                  <p>By accessing and using this website, you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.</p>
                </div>
              </section>

              {/* Use License */}
              <section>
                <div className="flex items-center mb-4">
                  <FileText className="h-5 w-5 text-blue-500 mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Use License</h2>
                </div>
                <div className="text-gray-700 dark:text-gray-300">
                  <p className="mb-4">Permission is granted to temporarily download one copy of the materials on Dunn Trippin' Apparel's website for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:</p>
                  <ul className="list-disc list-inside space-y-2 ml-4">
                    <li>Modify or copy the materials</li>
                    <li>Use the materials for any commercial purpose or for any public display</li>
                    <li>Attempt to reverse engineer any software contained on the website</li>
                    <li>Remove any copyright or other proprietary notations from the materials</li>
                  </ul>
                  <p className="mt-4">This license shall automatically terminate if you violate any of these restrictions and may be terminated by Dunn Trippin' Apparel at any time.</p>
                </div>
              </section>

              {/* Product Information */}
              <section>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Product Information</h2>
                <div className="text-gray-700 dark:text-gray-300">
                  <p className="mb-4">We strive to provide accurate product descriptions, images, and pricing. However:</p>
                  <ul className="list-disc list-inside space-y-2 ml-4">
                    <li>Colors may vary slightly due to monitor settings</li>
                    <li>Product availability is subject to change</li>
                    <li>We reserve the right to correct pricing errors</li>
                    <li>Product specifications may be updated without notice</li>
                  </ul>
                </div>
              </section>

              {/* Orders and Payment */}
              <section>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Orders and Payment</h2>
                <div className="text-gray-700 dark:text-gray-300">
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white mb-2">Order Acceptance</h3>
                      <p>All orders are subject to acceptance and availability. We reserve the right to refuse or cancel any order for any reason, including but not limited to product availability, errors in product or pricing information, or suspected fraudulent activity.</p>
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white mb-2">Payment</h3>
                      <p>Payment is required at the time of purchase. We accept major credit cards and other payment methods as displayed during checkout. All payments are processed securely through our certified payment providers.</p>
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white mb-2">Pricing</h3>
                      <p>All prices are in USD and are subject to change without notice. Taxes and shipping costs will be calculated and displayed during checkout.</p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Shipping and Returns */}
              <section>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Shipping and Returns</h2>
                <div className="text-gray-700 dark:text-gray-300">
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white mb-2">Shipping</h3>
                      <ul className="list-disc list-inside space-y-1 ml-4">
                        <li>We ship to addresses within the United States</li>
                        <li>Shipping times vary by location and method selected</li>
                        <li>Free shipping on orders over $50</li>
                        <li>You will receive tracking information once your order ships</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white mb-2">Returns</h3>
                      <ul className="list-disc list-inside space-y-1 ml-4">
                        <li>30-day return policy for unworn items in original condition</li>
                        <li>Items must include original tags and packaging</li>
                        <li>Customer is responsible for return shipping costs</li>
                        <li>Refunds will be processed within 5-7 business days</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </section>

              {/* User Conduct */}
              <section>
                <div className="flex items-center mb-4">
                  <AlertTriangle className="h-5 w-5 text-orange-500 mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">User Conduct</h2>
                </div>
                <div className="text-gray-700 dark:text-gray-300">
                  <p className="mb-4">You agree not to use our website to:</p>
                  <ul className="list-disc list-inside space-y-2 ml-4">
                    <li>Violate any applicable laws or regulations</li>
                    <li>Infringe on intellectual property rights</li>
                    <li>Transmit harmful or malicious code</li>
                    <li>Engage in fraudulent activities</li>
                    <li>Harass or harm other users</li>
                    <li>Attempt to gain unauthorized access to our systems</li>
                  </ul>
                </div>
              </section>

              {/* Intellectual Property */}
              <section>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Intellectual Property</h2>
                <div className="text-gray-700 dark:text-gray-300">
                  <p className="mb-4">All content on this website, including but not limited to text, graphics, logos, images, and software, is the property of Dunn Trippin' Apparel and is protected by copyright and other intellectual property laws.</p>
                  <p>You may not reproduce, distribute, modify, or create derivative works of our content without explicit written permission.</p>
                </div>
              </section>

              {/* Disclaimers */}
              <section>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Disclaimers</h2>
                <div className="text-gray-700 dark:text-gray-300">
                  <p className="mb-4">The materials on Dunn Trippin' Apparel's website are provided on an 'as is' basis. Dunn Trippin' Apparel makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.</p>
                  <p>Further, Dunn Trippin' Apparel does not warrant or make any representations concerning the accuracy, likely results, or reliability of the use of the materials on its website or otherwise relating to such materials or on any sites linked to this site.</p>
                </div>
              </section>

              {/* Limitations */}
              <section>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Limitations of Liability</h2>
                <div className="text-gray-700 dark:text-gray-300">
                  <p>In no event shall Dunn Trippin' Apparel or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on Dunn Trippin' Apparel's website, even if Dunn Trippin' Apparel or an authorized representative has been notified orally or in writing of the possibility of such damage. Because some jurisdictions do not allow limitations on implied warranties, or limitations of liability for consequential or incidental damages, these limitations may not apply to you.</p>
                </div>
              </section>

              {/* Governing Law */}
              <section>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Governing Law</h2>
                <div className="text-gray-700 dark:text-gray-300">
                  <p>These terms and conditions are governed by and construed in accordance with the laws of Alabama, United States, and you irrevocably submit to the exclusive jurisdiction of the courts in that state or location.</p>
                </div>
              </section>

              {/* Changes to Terms */}
              <section>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Changes to Terms</h2>
                <div className="text-gray-700 dark:text-gray-300">
                  <p>Dunn Trippin' Apparel may revise these terms of use at any time without notice. By using this website, you are agreeing to be bound by the then current version of these terms of use.</p>
                </div>
              </section>

              {/* Contact Information */}
              <section className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Contact Us</h2>
                <div className="text-gray-700 dark:text-gray-300">
                  <p className="mb-4">If you have any questions about these Terms of Use, please contact us:</p>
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

export default TermsOfUsePage;
