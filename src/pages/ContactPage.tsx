import React, { useState, useEffect } from 'react';
import { Mail, Phone, MapPin, Send, Clock, MessageCircle, Users, Sparkles, CheckCircle, Heart, Building, Award, Shield, Star, ShoppingBag } from 'lucide-react';

const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  // Force scroll to top on component mount
  useEffect(() => {
    const scrollToTop = () => {
      window.scrollTo(0, 0);
      if (document.documentElement) {
        document.documentElement.scrollTop = 0;
      }
      if (document.body) {
        document.body.scrollTop = 0;
      }
    };
    
    scrollToTop();
    
    // Additional scroll reset after a brief delay
    const timeoutId = setTimeout(scrollToTop, 100);
    
    return () => clearTimeout(timeoutId);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission here
    alert('Thank you for your message! We\'ll get back to you soon.');
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-850 dark:to-gray-800 transition-colors-fix relative overflow-hidden mobile-page-reset">
      {/* Professional Background Pattern */}
      <div className="absolute inset-0 opacity-[0.02]">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='1'%3E%3Cpath d='M30 30c0-11 9-20 20-20v20H30zm0 0c0 11-9 20-20 20V30h20z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}></div>
      </div>

      {/* Hero Section */}
      <section className="relative py-6 sm:py-16 md:py-20 overflow-hidden">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-4 sm:mb-10">
            <div className="inline-flex items-center justify-center mb-2 sm:mb-5">
              <div className="h-px w-8 sm:w-12 bg-gradient-to-r from-transparent via-slate-300 dark:via-slate-600 to-transparent mr-3 sm:mr-4"></div>
              <div className="inline-flex items-center justify-center w-10 h-10 sm:w-16 sm:h-16 bg-gradient-to-br from-teal-500 to-purple-600 rounded-xl sm:rounded-2xl shadow-xl">
                <MessageCircle className="h-5 w-5 sm:h-8 sm:w-8 text-white" />
              </div>
              <div className="h-px w-8 sm:w-12 bg-gradient-to-l from-transparent via-slate-300 dark:via-slate-600 to-transparent ml-3 sm:ml-4"></div>
            </div>
            
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold mb-2 sm:mb-5 tracking-tight transition-colors-fix">
              <span className="bg-gradient-to-r from-teal-600 via-purple-600 to-teal-600 dark:from-teal-400 dark:via-purple-400 dark:to-teal-400 bg-clip-text text-transparent">
                Get in Touch
              </span>
            </h1>
            
            <p className="text-sm sm:text-lg text-slate-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed px-2 mb-3 sm:mb-6 transition-colors-fix">
              We're here to help with any questions about our products, orders, or custom requests.
              Our team is ready to assist you with personalized support.
            </p>
            
            {/* Professional Stats */}
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-8">
              <div className="text-center bg-white dark:bg-gray-800 px-2 sm:px-5 py-1 sm:py-3 rounded-lg sm:rounded-xl shadow-md transition-colors-fix">
                <div className="text-lg sm:text-3xl font-bold text-teal-600 dark:text-teal-400 transition-colors-fix">24h</div>
                <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium transition-colors-fix">Fast Response</div>
              </div>
              <div className="text-center bg-white dark:bg-gray-800 px-2 sm:px-5 py-1 sm:py-3 rounded-lg sm:rounded-xl shadow-md transition-colors-fix">
                <div className="text-lg sm:text-3xl font-bold text-purple-600 dark:text-purple-400 transition-colors-fix">100%</div>
                <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium transition-colors-fix">Satisfaction</div>
              </div>
              <div className="text-center bg-white dark:bg-gray-800 px-2 sm:px-5 py-1 sm:py-3 rounded-lg sm:rounded-xl shadow-md transition-colors-fix">
                <div className="text-lg sm:text-3xl font-bold text-amber-500 dark:text-amber-400 transition-colors-fix">5★</div>
                <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium transition-colors-fix">Service Rating</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-12 mt-0 sm:mt-0">
          {/* Contact Form */}
          <div className="lg:col-span-2 order-2 lg:order-1 mt-0 sm:mt-0">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors-fix transform hover:shadow-3xl transition-all duration-300">
              {/* Form Header */}
              <div className="bg-gradient-to-r from-teal-500 to-purple-600 px-6 sm:px-8 py-6 sm:py-8 border-b border-slate-200 dark:border-slate-600 transition-colors-fix">
                <div className="flex items-center">
                  <div className="inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 bg-white/20 backdrop-blur-sm rounded-lg sm:rounded-xl mr-3 sm:mr-4 shadow-lg">
                    <Send className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-3xl font-bold text-white transition-colors-fix">Send us a Message</h2>
                    <p className="text-white/80 text-sm sm:text-base mt-1 transition-colors-fix">We'll respond within 24 hours</p>
                  </div>
                </div>
              </div>
              
              {/* Form Content */}
              <div className="p-6 sm:p-10">
                <form onSubmit={handleSubmit} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="group transition-colors-fix">
                      <label htmlFor="name" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 transition-colors-fix">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required 
                        className="w-full px-4 py-4 border-2 border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition-all duration-200 text-base bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 group-hover:border-slate-300 dark:group-hover:border-slate-500 touch-target"
                        placeholder="Enter your full name"
                      />
                    </div>

                    <div className="group transition-colors-fix">
                      <label htmlFor="email" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 transition-colors-fix">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required 
                        className="w-full px-4 py-4 border-2 border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition-all duration-200 text-base bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 group-hover:border-slate-300 dark:group-hover:border-slate-500 touch-target"
                        placeholder="your.email@example.com"
                      />
                    </div>
                  </div>

                  <div className="group transition-colors-fix relative">
                    <label htmlFor="subject" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 transition-colors-fix">
                      Subject *
                    </label>
                    <select
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleInputChange}
                      required 
                      className="w-full px-4 py-4 border-2 border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition-all duration-200 text-base bg-white dark:bg-slate-700 text-slate-900 dark:text-white group-hover:border-slate-300 dark:group-hover:border-slate-500 touch-target appearance-none"
                      style={{ backgroundImage: "url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e\")", backgroundPosition: "right 0.5rem center", backgroundRepeat: "no-repeat", backgroundSize: "1.5em 1.5em", paddingRight: "2.5rem" }}
                    >
                      <option value="">Select a subject</option>
                      <option value="general">General Inquiry</option>
                      <option value="order">Order Support</option>
                      <option value="product">Product Information</option>
                      <option value="custom">Custom Design Request</option>
                      <option value="wholesale">Wholesale Inquiry</option>
                      <option value="partnership">Partnership Opportunity</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="group transition-colors-fix">
                    <label htmlFor="message" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 transition-colors-fix">
                      Message *
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      required 
                      rows={6}
                      className="w-full px-4 py-4 border-2 border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition-all duration-200 resize-none text-base bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 group-hover:border-slate-300 dark:group-hover:border-slate-500 touch-target"
                      placeholder="Please provide details about your inquiry..."
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-teal-500 to-purple-600 text-white py-5 px-8 rounded-xl font-semibold hover:from-teal-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-[1.02] shadow-lg hover:shadow-xl flex items-center justify-center text-lg group touch-target"
                  >
                    <Send className="h-5 w-5 mr-3 group-hover:translate-x-1 transition-transform duration-200" />
                    Send Message
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Contact Information Sidebar */}
          <div className="lg:col-span-1 space-y-5 sm:space-y-8 order-1 lg:order-2">
            {/* Contact Details Card */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6 sm:p-8 border border-slate-200 dark:border-slate-700 transition-colors-fix">
              <div className="flex items-center mb-5 sm:mb-8">
                <div className="inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-slate-600 to-slate-800 rounded-lg sm:rounded-xl mr-3 sm:mr-4 shadow-lg">
                  <Building className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white transition-colors-fix">Contact Information</h2>
              </div>
              
              <div className="space-y-6 sm:space-y-8">
                <div className="flex items-start group transform hover:scale-102 transition-all duration-300">
                  <div className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-500 to-blue-600 dark:from-blue-600 dark:to-blue-700 rounded-lg sm:rounded-xl flex items-center justify-center mr-3 sm:mr-4 shadow-lg group-hover:scale-110 transition-transform duration-200">
                    <Mail className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white text-base sm:text-lg mb-1 sm:mb-2 transition-colors-fix">Email</h3>
                    <p className="text-slate-600 dark:text-slate-300 break-all transition-colors-fix">info@dunntrippinapparel.com</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 transition-colors-fix">We respond within 24 hours</p>
                  </div>
                </div>

                <div className="flex items-start group transform hover:scale-102 transition-all duration-300">
                  <div className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-green-500 to-green-600 dark:from-green-600 dark:to-green-700 rounded-lg sm:rounded-xl flex items-center justify-center mr-3 sm:mr-4 shadow-lg group-hover:scale-110 transition-transform duration-200">
                    <Phone className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white text-base sm:text-lg mb-1 sm:mb-2 transition-colors-fix">Phone</h3>
                    <p className="text-slate-600 dark:text-slate-300 transition-colors-fix">334.274.3706</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 transition-colors-fix">Mon-Fri, 9AM-6PM CST</p>
                  </div>
                </div>

                <div className="flex items-start group transform hover:scale-102 transition-all duration-300">
                  <div className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-purple-500 to-purple-600 dark:from-purple-600 dark:to-purple-700 rounded-lg sm:rounded-xl flex items-center justify-center mr-3 sm:mr-4 shadow-lg group-hover:scale-110 transition-transform duration-200">
                    <MapPin className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white text-base sm:text-lg mb-1 sm:mb-2 transition-colors-fix">Location</h3>
                    <p className="text-slate-600 dark:text-slate-300 transition-colors-fix">Eclectic, Alabama</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 transition-colors-fix">Proudly serving nationwide</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Business Hours */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-5 sm:p-8 border border-slate-200 dark:border-slate-700 transition-colors-fix transform hover:shadow-2xl transition-all duration-300">
              <div className="flex items-center mb-5 sm:mb-8">
                <div className="inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-orange-500 to-orange-600 dark:from-orange-600 dark:to-orange-700 rounded-lg sm:rounded-xl mr-3 sm:mr-4 shadow-lg">
                  <Clock className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white transition-colors-fix">Business Hours</h2>
              </div>
              
              <div className="space-y-3 sm:space-y-4">
                <div className="flex justify-between items-center p-2 sm:p-4 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-700 dark:to-slate-600 rounded-lg sm:rounded-xl border border-slate-200 dark:border-slate-600 transition-colors-fix hover:shadow-md transition-all duration-300">
                  <span className="text-slate-700 dark:text-slate-300 font-medium text-sm sm:text-base transition-colors-fix">Monday - Friday</span>
                  <span className="text-slate-900 dark:text-white font-semibold text-sm sm:text-base transition-colors-fix">9:00 AM - 6:00 PM</span>
                </div>
                <div className="flex justify-between items-center p-2 sm:p-4 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-700 dark:to-slate-600 rounded-lg sm:rounded-xl border border-slate-200 dark:border-slate-600 transition-colors-fix hover:shadow-md transition-all duration-300">
                  <span className="text-slate-700 dark:text-slate-300 font-medium text-sm sm:text-base transition-colors-fix">Saturday</span>
                  <span className="text-slate-900 dark:text-white font-semibold text-sm sm:text-base transition-colors-fix">10:00 AM - 4:00 PM</span>
                </div>
                <div className="flex justify-between items-center p-2 sm:p-4 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-700 dark:to-slate-600 rounded-lg sm:rounded-xl border border-slate-200 dark:border-slate-600 transition-colors-fix hover:shadow-md transition-all duration-300">
                  <span className="text-slate-700 dark:text-slate-300 font-medium text-sm sm:text-base transition-colors-fix">Sunday</span>
                  <span className="text-slate-900 dark:text-white font-semibold text-sm sm:text-base transition-colors-fix">Closed</span>
                </div>
              </div>
              
              <div className="mt-4 sm:mt-8 p-3 sm:p-6 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg sm:rounded-xl border border-green-200 dark:border-green-700 transition-colors-fix">
                <div className="flex items-start">
                  <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 dark:text-green-400 mt-1 mr-2 sm:mr-3 flex-shrink-0" />
                  <div>
                    <p className="text-xs sm:text-sm font-semibold text-green-800 dark:text-green-300 mb-1 transition-colors-fix">
                      Quick Response Guarantee
                    </p>
                    <p className="text-xs sm:text-sm text-green-700 dark:text-green-400 transition-colors-fix">
                      We typically respond to all inquiries within 24 hours during business days.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Trust Indicators */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-5 sm:p-8 border border-slate-200 dark:border-slate-700 transition-colors-fix transform hover:shadow-2xl transition-all duration-300">
              <div className="flex items-center mb-5 sm:mb-8">
                <div className="inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-amber-500 to-amber-600 dark:from-amber-600 dark:to-amber-700 rounded-lg sm:rounded-xl mr-3 sm:mr-4 shadow-lg">
                  <Award className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white transition-colors-fix">Why Choose Us</h2>
              </div>
              
              <div className="space-y-4 sm:space-y-6">
                <div className="flex items-start hover:bg-slate-50 dark:hover:bg-slate-700/30 p-2 rounded-lg transition-all duration-300">
                  <div className="flex-shrink-0 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-amber-500 dark:bg-amber-400 rounded-full mt-2 sm:mt-3 mr-3 sm:mr-4"></div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-1 sm:mb-2 text-sm sm:text-base transition-colors-fix">Expert Customer Service</h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed transition-colors-fix">
                      Our dedicated team provides personalized support for all your apparel needs.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start hover:bg-slate-50 dark:hover:bg-slate-700/30 p-2 rounded-lg transition-all duration-300">
                  <div className="flex-shrink-0 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-amber-500 dark:bg-amber-400 rounded-full mt-2 sm:mt-3 mr-3 sm:mr-4"></div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-1 sm:mb-2 text-sm sm:text-base transition-colors-fix">Quality Guarantee</h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed transition-colors-fix">
                      We stand behind every product with our comprehensive quality assurance.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start hover:bg-slate-50 dark:hover:bg-slate-700/30 p-2 rounded-lg transition-all duration-300">
                  <div className="flex-shrink-0 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-amber-500 dark:bg-amber-400 rounded-full mt-2 sm:mt-3 mr-3 sm:mr-4"></div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-1 sm:mb-2 text-sm sm:text-base transition-colors-fix">Fast Shipping</h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed transition-colors-fix">
                      Quick processing and reliable delivery to get your order to you fast.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom CTA Section */}
        <div className="mt-8 sm:mt-20">
          <div className="bg-gradient-to-r from-teal-600 to-purple-700 rounded-2xl sm:rounded-3xl shadow-2xl p-6 sm:p-12 text-center text-white relative overflow-hidden transition-colors-fix transform hover:shadow-3xl transition-all duration-300">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute inset-0" style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.15'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
              }}></div>
            </div>
            
            <div className="relative z-10">
              <div className="inline-flex items-center justify-center w-14 h-14 sm:w-20 sm:h-20 bg-white/20 backdrop-blur-sm rounded-full mb-4 sm:mb-8 transform hover:scale-110 transition-all duration-300">
                <Heart className="h-7 w-7 sm:h-10 sm:w-10 text-white" />
              </div>
              
              <h2 className="text-xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-6 drop-shadow-md">
                Ready to Start Your Journey?
              </h2>
              
              <p className="text-sm sm:text-lg md:text-xl text-white/90 max-w-3xl mx-auto leading-relaxed mb-4 sm:mb-8">
                Join our community of customers who trust Dunn Trippin' Apparel for authentic, 
                high-quality clothing that celebrates your unique journey.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 justify-center max-w-md mx-auto">
                <a href="/shop" className="bg-white text-slate-900 dark:text-slate-800 px-5 sm:px-8 py-3 sm:py-4 rounded-lg sm:rounded-xl font-semibold hover:bg-slate-100 transition-all duration-200 flex items-center justify-center shadow-lg hover:shadow-xl transform hover:scale-105 text-sm sm:text-base">
                  <ShoppingBag className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                  Shop Collection
                </a>
                <a href="tel:334.274.3706" className="bg-transparent border-2 border-white text-white px-5 sm:px-8 py-3 sm:py-4 rounded-lg sm:rounded-xl font-semibold hover:bg-white/10 transition-all duration-200 flex items-center justify-center text-sm sm:text-base">
                  <Phone className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                  Call Us
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;