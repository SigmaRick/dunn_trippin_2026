import React, { useEffect } from 'react';
import { MapPin, Heart, Users, Award, Target, Lightbulb, Shield, Star, Sparkles, ArrowRight, Clock, Briefcase, Truck, ShoppingBag, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

const AboutPage: React.FC = () => {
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-850 dark:to-gray-800 transition-colors-fix relative overflow-hidden mobile-page-reset">
      {/* Hero Section with Video Background */}
      <section className="relative h-[30vh] sm:h-[40vh] md:h-[70vh] overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 bg-gray-900">
          <img
            src="https://wkddnyxqlsewacuexjyi.supabase.co/storage/v1/object/public/images/Dunn%20Trippin/510251178_122136789158800253_1704669136341516394_n.jpg"
            alt="Dunn Trippin' Apparel"
            className="w-full h-full object-cover object-center opacity-90"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/80"></div>
        </div>
        
        {/* Hero Content */}
        <div className="relative h-full flex flex-col items-center justify-center text-center text-white px-4 sm:px-6 lg:px-8 safe-area-inset-top py-6">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 max-w-4xl mx-auto leading-tight mobile-text drop-shadow-lg">
            Crafting Apparel with <span className="text-teal-400">Purpose</span> and <span className="text-purple-400">Passion</span>
          </h1>
          <p className="text-lg sm:text-xl md:text-2xl max-w-3xl mx-auto mb-6 sm:mb-8 text-gray-100 leading-relaxed mobile-text px-2 drop-shadow-md">
            Empowering recovery journeys and celebrating authentic self-expression since 2025
          </p>
        </div>
      </section>

      {/* Our Mission Section */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white dark:bg-gray-800 transition-colors-fix">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-10 sm:gap-12 lg:gap-20 items-center">
            <div className="w-full lg:w-1/2 order-2 lg:order-1 px-2 sm:px-0">
              <div className="relative">
                <img 
                  src="https://knyvpcsbdalfdvtjaqhr.supabase.co/storage/v1/object/public/images/uploads/498657274_122130937520800253_8672401188326511816_n.jpg" 
                  alt="Our Mission" 
                  className="rounded-xl shadow-xl w-full h-auto max-w-md mx-auto lg:max-w-none object-cover aspect-[4/3]"
                />
                <div className="absolute -bottom-3 -right-3 sm:-bottom-6 sm:-right-6 w-8 h-8 sm:w-12 sm:h-12 bg-teal-500 rounded-lg transform rotate-12 opacity-80"></div>
                <div className="absolute -top-3 -left-3 sm:-top-6 sm:-left-6 w-8 h-8 sm:w-12 sm:h-12 bg-purple-500 rounded-lg transform -rotate-12 opacity-80"></div>
              </div>
            </div>
            <div className="w-full lg:w-1/2 order-1 lg:order-2 text-center lg:text-left transition-colors-fix px-4 sm:px-0">
              <div className="inline-flex items-center px-4 py-2 bg-teal-100 dark:bg-teal-900/30 text-teal-800 dark:text-teal-300 rounded-full text-sm font-semibold mb-6 shadow-sm">
                <Target className="h-4 w-4 mr-2" />
                Our Mission
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-6 mobile-text transition-colors-fix">Creating Apparel That Tells Your Story</h2>
              <p className="text-base sm:text-lg text-gray-700 dark:text-gray-300 mb-6 sm:mb-8 leading-relaxed mobile-text transition-colors-fix">
                At Dunn Trippin' Apparel, we create meaningful clothing that serves as a beacon of hope and strength for individuals in recovery, while celebrating the beauty of eccentric, authentic self-expression. We believe that clothing should tell your story and inspire your journey forward.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div className="flex items-start">
                  <div className="flex-shrink-0 h-8 w-8 sm:h-10 sm:w-10 rounded-md bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center text-teal-600 dark:text-teal-400">
                    <Heart className="h-4 w-4 sm:h-6 sm:w-6" />
                  </div>
                  <div className="ml-3 sm:ml-4">
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white transition-colors-fix">Recovery Focused</h3>
                    <p className="mt-1 sm:mt-2 text-sm sm:text-base text-gray-600 dark:text-gray-400 transition-colors-fix">Supporting your personal journey with meaningful designs</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="flex-shrink-0 h-8 w-8 sm:h-10 sm:w-10 rounded-md bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-400">
                    <Sparkles className="h-4 w-4 sm:h-6 sm:w-6" />
                  </div>
                  <div className="ml-3 sm:ml-4">
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white transition-colors-fix">Authentic Expression</h3>
                    <p className="mt-1 sm:mt-2 text-sm sm:text-base text-gray-600 dark:text-gray-400 transition-colors-fix">Celebrating your unique, eccentric style</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Story Section */}
      <section className="py-12 sm:py-16 lg:py-20 bg-gray-50 dark:bg-gray-900 transition-colors-fix">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10 sm:mb-12 lg:mb-16">
            <div className="inline-flex items-center px-4 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 rounded-full text-sm font-semibold mb-4 shadow-sm">
              <Lightbulb className="h-4 w-4 mr-2" />
              Our Story
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-6 mobile-text transition-colors-fix">From Eclectic, Alabama to You</h2>
            <p className="text-base sm:text-lg text-gray-700 dark:text-gray-300 max-w-3xl mx-auto mobile-text px-2 transition-colors-fix">
              A journey of authenticity, recovery, and celebrating what makes each of us uniquely special
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 sm:p-8 transform transition-all duration-300 hover:-translate-y-2 transition-colors-fix">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-teal-100 dark:bg-teal-900/30 rounded-xl flex items-center justify-center text-teal-600 dark:text-teal-400 mb-5 sm:mb-6 mx-auto md:mx-0">
                <Clock className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4 transition-colors-fix text-center md:text-left">Our Beginning</h3>
              <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 mb-3 sm:mb-4 mobile-text transition-colors-fix">
                Founded in the heart of Eclectic, Alabama, Dunn Trippin' Apparel emerged from a deep understanding of the transformative power of recovery and the importance of authentic self-expression.
              </p>
              <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 mobile-text transition-colors-fix">
                Our journey began with a simple yet powerful belief: that everyone deserves to wear their story with pride.
              </p>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 sm:p-8 transform transition-all duration-300 hover:-translate-y-2 transition-colors-fix">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center text-purple-600 dark:text-purple-400 mb-5 sm:mb-6 mx-auto md:mx-0">
                <Briefcase className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4 transition-colors-fix text-center md:text-left">Our Approach</h3>
              <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 mb-3 sm:mb-4 mobile-text transition-colors-fix">
                We recognized a gap in the market for apparel that speaks directly to those navigating recovery while also celebrating the unique, eccentric spirits that make our community vibrant.
              </p>
              <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 mobile-text transition-colors-fix">
                Every design we create is infused with intention, hope, and respect for the courage it takes to live authentically.
              </p>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 sm:p-8 transform transition-all duration-300 hover:-translate-y-2 transition-colors-fix">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center text-red-600 dark:text-red-400 mb-5 sm:mb-6 mx-auto md:mx-0">
                <Heart className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4 transition-colors-fix text-center md:text-left">Our Impact</h3>
              <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 mb-3 sm:mb-4 mobile-text transition-colors-fix">
                From our small-town roots, we've built a brand that resonates with individuals across the nation who value both substance and style.
              </p>
              <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 mobile-text transition-colors-fix">
                We're proud to support recovery initiatives and create apparel that makes a difference in people's lives.
              </p>
            </div>
          </div>
          
          <div className="mt-8 sm:mt-12 lg:mt-16 text-center">
            <Link to="/shop" className="inline-flex items-center bg-purple-600 hover:bg-purple-700 text-white px-8 sm:px-10 py-4 sm:py-5 rounded-xl font-bold transition-all duration-300 touch-target text-base sm:text-lg shadow-lg hover:shadow-xl transform hover:scale-105">
              Shop Our Collections
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Core Values Section */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white dark:bg-gray-800 transition-colors-fix">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10 sm:mb-12 lg:mb-16">
            <div className="inline-flex items-center px-4 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-sm font-semibold mb-4 shadow-sm">
              <Award className="h-4 w-4 mr-2" />
              Our Values
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-6 mobile-text transition-colors-fix">Principles That Guide Us</h2>
            <p className="text-base sm:text-lg text-gray-700 dark:text-gray-300 max-w-3xl mx-auto mobile-text px-2 transition-colors-fix">
              These core values shape every decision we make and every design we create
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6 sm:p-7 border border-gray-200 dark:border-gray-600 transition-colors-fix">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-teal-100 dark:bg-teal-900/30 rounded-full flex items-center justify-center text-teal-600 dark:text-teal-400 mb-4 sm:mb-5 mx-auto sm:mx-0">
                <Users className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-3 transition-colors-fix text-center sm:text-left">Community First</h3>
              <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 mobile-text transition-colors-fix">
                We prioritize supporting and uplifting our recovery community through meaningful designs.
              </p>
            </div>
            
            <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6 sm:p-7 border border-gray-200 dark:border-gray-600 transition-colors-fix">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center text-purple-600 dark:text-purple-400 mb-4 sm:mb-5 mx-auto sm:mx-0">
                <Sparkles className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-3 transition-colors-fix text-center sm:text-left">Authentic Expression</h3>
              <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 mobile-text transition-colors-fix">
                We celebrate individuality and encourage unique, eccentric self-expression.
              </p>
            </div>
            
            <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6 sm:p-7 border border-gray-200 dark:border-gray-600 transition-colors-fix">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center text-red-600 dark:text-red-400 mb-4 sm:mb-5 mx-auto sm:mx-0">
                <Award className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-3 transition-colors-fix text-center sm:text-left">Quality Crafted</h3>
              <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 mobile-text transition-colors-fix">
                We use premium materials and ethical manufacturing for lasting comfort and style.
              </p>
            </div>
            
            <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6 sm:p-7 border border-gray-200 dark:border-gray-600 transition-colors-fix">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center text-green-600 dark:text-green-400 mb-4 sm:mb-5 mx-auto sm:mx-0">
                <Shield className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-3 transition-colors-fix text-center sm:text-left">Transparency</h3>
              <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 mobile-text transition-colors-fix">
                We maintain open communication about our processes and impact on communities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Commitment Section */}
      <section className="py-12 sm:py-16 lg:py-20 bg-gray-900 dark:bg-black text-white transition-colors-fix">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10 sm:mb-12 lg:mb-16">
            <div className="inline-flex items-center px-4 py-2 bg-gray-800 dark:bg-gray-700 text-teal-400 rounded-full text-sm font-semibold mb-4 shadow-md">
              <Shield className="h-4 w-4 mr-2" />
              Our Commitment
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6 mobile-text">Our Promise to You</h2>
            <p className="text-base sm:text-lg text-gray-300 max-w-3xl mx-auto mobile-text px-2">
              We're dedicated to providing exceptional products and service that honor your journey
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="bg-gray-800 dark:bg-gray-700 rounded-xl p-6 sm:p-8 border border-gray-700 dark:border-gray-600 transition-colors-fix">
              <h3 className="text-lg sm:text-xl font-bold mb-4 sm:mb-5 flex items-center justify-center md:justify-start">
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-teal-900 dark:bg-teal-800 rounded-full flex items-center justify-center text-teal-400 mr-3 sm:mr-4">
                  <Heart className="h-4 w-4" />
                </div>
                Ethical Manufacturing
              </h3>
              <p className="text-sm sm:text-base text-gray-300 mobile-text">
                All our products are made in facilities that uphold fair labor practices and environmental responsibility, ensuring quality and integrity in every piece.
              </p>
            </div>
            
            <div className="bg-gray-800 dark:bg-gray-700 rounded-xl p-6 sm:p-8 border border-gray-700 dark:border-gray-600 transition-colors-fix">
              <h3 className="text-lg sm:text-xl font-bold mb-4 sm:mb-5 flex items-center justify-center md:justify-start">
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-purple-900 dark:bg-purple-800 rounded-full flex items-center justify-center text-purple-400 mr-3 sm:mr-4">
                  <Users className="h-4 w-4" />
                </div>
                Community Support
              </h3>
              <p className="text-sm sm:text-base text-gray-300 mobile-text">
                A portion of our proceeds supports local recovery programs and mental health initiatives, creating a positive impact beyond our products.
              </p>
            </div>
            
            <div className="bg-gray-800 dark:bg-gray-700 rounded-xl p-6 sm:p-8 border border-gray-700 dark:border-gray-600 transition-colors-fix">
              <h3 className="text-lg sm:text-xl font-bold mb-4 sm:mb-5 flex items-center justify-center md:justify-start">
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-red-900 dark:bg-red-800 rounded-full flex items-center justify-center text-red-400 mr-3 sm:mr-4">
                  <Star className="h-4 w-4" />
                </div>
                Customer Satisfaction
              </h3>
              <p className="text-sm sm:text-base text-gray-300 mobile-text">
                We stand behind every product with comprehensive customer service and satisfaction guarantees, ensuring you're completely happy with your purchase.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Location Section */}
      <section className="py-12 sm:py-16 lg:py-20 bg-gray-50 dark:bg-gray-900 transition-colors-fix">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-10 sm:gap-12 items-center">
            <div className="w-full lg:w-1/2 text-center lg:text-left transition-colors-fix px-2 sm:px-0">
              <div className="inline-flex items-center px-4 py-2 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 rounded-full text-sm font-semibold mb-6 shadow-sm">
                <MapPin className="h-4 w-4 mr-2" />
                Our Location
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-6 mobile-text transition-colors-fix">Proudly Based in Eclectic, Alabama</h2>
              <p className="text-base sm:text-lg text-gray-700 dark:text-gray-300 mb-4 sm:mb-6 leading-relaxed mobile-text transition-colors-fix">
                Nestled in the heart of Alabama, Eclectic serves as more than just our headquarters—it's the wellspring of inspiration for our brand's authentic, down-to-earth approach.
              </p>
              <p className="text-base sm:text-lg text-gray-700 dark:text-gray-300 mb-6 sm:mb-8 leading-relaxed mobile-text transition-colors-fix">
                This vibrant community embodies the values of resilience, authenticity, and mutual support that define our company culture. From our design studio in this close-knit town, we create apparel that reflects both the strength of small-town values and the bold spirit of those who dare to be different.
              </p>
              
              <div className="bg-white dark:bg-gray-800 rounded-lg p-4 sm:p-6 border border-gray-200 dark:border-gray-700 mb-6 sm:mb-8 transition-colors-fix">
                <h4 className="font-bold text-gray-900 dark:text-white mb-5 transition-colors-fix text-center sm:text-left">Company Information</h4>
                <div className="grid grid-cols-2 gap-4 sm:gap-5">
                  <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left">
                    <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center text-gray-600 dark:text-gray-400 mb-2 sm:mb-0 sm:mr-3">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Founded</p>
                      <p className="text-sm sm:text-base font-semibold text-gray-900 dark:text-white">2025</p>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left">
                    <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center text-gray-600 dark:text-gray-400 mb-2 sm:mb-0 sm:mr-3">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Location</p>
                      <p className="text-sm sm:text-base font-semibold text-gray-900 dark:text-white">Eclectic, AL</p>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left">
                    <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center text-gray-600 dark:text-gray-400 mb-2 sm:mb-0 sm:mr-3">
                      <Truck className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Shipping</p>
                      <p className="text-sm sm:text-base font-semibold text-gray-900 dark:text-white">Nationwide</p>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left">
                    <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center text-gray-600 dark:text-gray-400 mb-2 sm:mb-0 sm:mr-3">
                      <Star className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Specialty</p>
                      <p className="text-sm sm:text-base font-semibold text-gray-900 dark:text-white">Recovery Apparel</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <Link to="/contact" className="inline-flex items-center bg-green-600 hover:bg-green-700 text-white px-6 sm:px-8 py-4 rounded-xl font-bold transition-all duration-300 touch-target text-sm sm:text-base shadow-lg hover:shadow-xl transform hover:scale-105">
                Contact Us
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </div>
            
            <div className="w-full lg:w-1/2">
              <div className="relative">
                <img 
                  src="https://knyvpcsbdalfdvtjaqhr.supabase.co/storage/v1/object/public/images/uploads/512584760_122136791204800253_7882725662210946144_n.jpg"
                  alt="Eclectic, Alabama" 
                  className="rounded-xl shadow-2xl w-full h-auto max-w-md mx-auto lg:max-w-none object-cover aspect-[4/3]"
                />
                <div className="absolute -bottom-3 -right-3 sm:-bottom-6 sm:-right-6 w-16 h-16 sm:w-24 sm:h-24 bg-green-500 rounded-xl transform rotate-12 opacity-20"></div>
                <div className="absolute -top-3 -left-3 sm:-top-6 sm:-left-6 w-16 h-16 sm:w-24 sm:h-24 bg-teal-500 rounded-xl transform -rotate-12 opacity-20"></div>
                
                {/* Quote overlay with improved dark mode */}
                <div className="absolute bottom-4 left-4 right-4 sm:bottom-8 sm:left-8 sm:right-8 z-10 max-w-xs mx-auto sm:max-w-none">
                  <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl p-4 sm:p-6 shadow-lg transition-colors-fix">
                    <p className="text-sm sm:text-lg font-medium text-gray-900 dark:text-white italic mobile-text transition-colors-fix">
                      "Every design tells a story of strength and authenticity"
                    </p>
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1 sm:mt-2 transition-colors-fix">- Dunn Trippin' Team</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 sm:py-16 bg-gradient-to-r from-teal-600 to-purple-600 text-white transition-colors-fix">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-5 sm:mb-6 mobile-text">Ready to Express Your Authentic Self?</h2>
          <p className="text-base sm:text-lg lg:text-xl text-white/90 mb-8 sm:mb-10 max-w-3xl mx-auto mobile-text px-2">
            Discover our collection of recovery-focused and eccentric apparel designed to celebrate your unique journey
          </p>
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center max-w-xs sm:max-w-md mx-auto">
            <Link to="/shop" className="bg-white text-teal-600 hover:bg-gray-100 px-8 py-4 rounded-xl font-bold transition-all duration-300 flex items-center justify-center touch-target text-base shadow-lg hover:shadow-xl transform hover:scale-105">
              <ShoppingBag className="mr-3 h-5 w-5" />
              <span>Shop Now</span>
            </Link>
            <Link to="/contact" className="bg-transparent hover:bg-white/10 border-2 border-white text-white px-8 py-4 rounded-xl font-bold transition-all duration-300 flex items-center justify-center touch-target text-base">
              <Mail className="mr-3 h-5 w-5" />
              <span>Contact Us</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;