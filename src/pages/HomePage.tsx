import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, Sparkles, ShoppingBag, ChevronDown, Star, Users, Package, Truck, Clock, ShieldCheck, ArrowDown, Instagram, Facebook } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { productAPI, Product, supabase } from '../lib/supabase';


const HomePage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [heroImage, setHeroImage] = useState<string>("https://wkddnyxqlsewacuexjyi.supabase.co/storage/v1/object/public/images/Dunn%20Trippin/510251178_122136789158800253_1704669136341516394_n.jpg");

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

  useEffect(() => {
    const loadProducts = async () => {
      try {
        console.log('Loading products on HomePage...');
        console.log('Environment check:', {
          mode: import.meta.env.MODE,
          supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
          hasAnonKey: !!import.meta.env.VITE_SUPABASE_ANON_KEY
        });
        
        setLoading(true);
        const data = await productAPI.getAll();
        console.log('Products loaded successfully:', data.length, 'products');
        
        if (data.length === 0) {
          console.warn('No products returned - this might indicate a database issue');
          setError('No products found in database');
          return;
        }
        
        setProducts(data);
      } catch (err) {
        console.error('Error loading products on HomePage:', err);
        console.error('Error details:', {
          message: err.message,
          stack: err.stack,
          name: err.name,
          cause: err.cause
        });
        setError(`Failed to load products: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-teal-500 text-white px-4 py-2 rounded-md hover:bg-teal-600"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const newDesigns = products.slice(0, 6);
  const bestSellers = products.filter(product => product.is_best_seller).slice(0, 8);

  // Get recovery and eccentric products
  const recoveryProducts = products.filter(product => product.is_recovery).slice(0, 4);
  const eccentricProducts = products.filter(product => product.is_eccentric).slice(0, 4);

  return (
    <div className="min-h-screen gpu-accelerated mobile-page-reset transition-colors-fix">
      {/* Hero Section */}
      <section className="relative h-[80vh] overflow-hidden bg-gray-900 dark:bg-gray-950">
        <div className="absolute inset-0">
          <div className="w-full h-full flex items-center justify-center" style={{ padding: '0%' }}>
            <img
              src="https://wkddnyxqlsewacuexjyi.supabase.co/storage/v1/object/public/images/Dunn%20Trippin/497740032_122130602480800253_246042546518904041_n.png"
              alt="Dunn Trippin' Apparel Banner"
              className="w-[110%] h-[110%] object-contain object-center"
              loading="eager"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70 z-10"></div>
        </div>

        {/* Title Overlay - Centered on top of the image */}
        <div className="absolute inset-0 flex items-center justify-center z-20 hero-content">
          <div className="text-center text-white px-6 sm:px-8 max-w-4xl">
            <div className="animate-mobile-fade-in">
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-black leading-none tracking-tight">
                <span className="block text-white drop-shadow-2xl mb-2" style={{ textShadow: '0 4px 16px rgba(0,0,0,0.95), 0 0 30px rgba(0,0,0,0.8)' }}>Dunn Trippin'</span>
                <span className="block text-white font-extrabold drop-shadow-2xl" style={{ textShadow: '0 4px 16px rgba(0,0,0,0.95), 0 0 30px rgba(0,0,0,0.8)' }}>
                  Apparel
                </span>
              </h1>
              
              <p className="text-xl sm:text-2xl md:text-3xl text-white font-bold mt-6 max-w-3xl mx-auto" style={{ textShadow: '0 4px 16px rgba(0,0,0,0.95), 0 0 30px rgba(0,0,0,0.8)' }}>
                Unique apparel for those in recovery and those who appreciate 
                <span className="text-teal-200 font-bold"> eccentric styles</span>
              </p>
              
              {/* Decorative accent line */}
              <div className="flex items-center justify-center mt-6">
                <div className="h-1 w-12 bg-gradient-to-r from-teal-400 to-blue-400 rounded-full"></div>
                <div className="mx-3 w-2 h-2 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full animate-pulse"></div>
                <div className="h-1 w-12 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full"></div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Hero Content - Properly Centered */}
        <div className="absolute bottom-24 left-1/2 transform -translate-x-1/2 z-30 w-full pointer-events-none">
          <div className="max-w-4xl mx-auto w-full">
            {/* Call to Action Buttons - Positioned on opposite sides */}
            <div className="flex justify-center items-center space-x-10 sm:space-x-16 animate-mobile-fade-in pointer-events-auto" style={{ animationDelay: '0.4s' }}>
              <div className="transform hover:scale-105 transition-all duration-300 pointer-events-auto">
                <Link
                  to="/shop" 
                  className="bg-gradient-to-r from-teal-500 to-blue-500 text-white px-6 sm:px-14 py-4 sm:py-7 rounded-full text-sm sm:text-xl font-bold hover:from-teal-600 hover:to-blue-600 transition-all duration-300 shadow-2xl touch-target gpu-accelerated border-2 border-white/30 backdrop-blur-sm flex items-center justify-center group"
                >
                  <span>Shop Now</span>
                  <ArrowRight className="ml-2 sm:ml-3 h-4 w-4 sm:h-6 sm:w-6 group-hover:translate-x-1 transition-transform duration-200" />
                </Link>
              </div>
              
              <div className="transform hover:scale-105 transition-all duration-300 pointer-events-auto">
                <Link
                  to="/about"
                  className="bg-white/30 backdrop-blur-md px-6 sm:px-14 py-4 sm:py-7 rounded-full text-sm sm:text-xl font-bold hover:bg-white/50 transition-all duration-300 shadow-xl touch-target gpu-accelerated border-2 border-white/50 flex items-center justify-center"
                >
                  <span className="text-white drop-shadow-md font-extrabold" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
                    <span className="bg-black/30 px-3 py-1 rounded-full">Our Story</span>
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
        
        {/* Scroll Indicator */}
        <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 z-30 animate-bounce pointer-events-none">
          <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white/70 rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
        
        {/* Free Shipping Notice - Moved down */}
        <div className="absolute bottom-4 left-0 right-0 z-30 animate-mobile-fade-in pointer-events-none" style={{ animationDelay: '0.6s' }}>
          <p className="text-white text-sm sm:text-base font-bold bg-black mx-auto max-w-max px-6 sm:px-8 py-3 sm:py-4 rounded-full border-2 border-white backdrop-blur-md flex items-center justify-center pointer-events-auto shadow-xl">
            <span className="mr-2 text-yellow-400 text-base sm:text-lg">✨</span>
            <span className="text-white font-extrabold drop-shadow-lg" style={{ textShadow: '0 2px 4px rgba(0,0,0,1), 0 0 12px rgba(0,0,0,0.9)' }}>Free shipping on orders over $50</span>
            <span className="ml-2 text-yellow-400 text-base sm:text-lg">✨</span>
          </p>
        </div>
      </section>

      {/* Best Sellers Section */}
      <section className="py-16 bg-white dark:bg-gray-800 transition-colors-fix">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center mb-8">
              <div className="h-px w-20 bg-gradient-to-r from-transparent via-teal-300 to-transparent mr-6"></div>
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl shadow-xl">
                <Star className="h-10 w-10 text-white" />
              </div>
              <div className="h-px w-20 bg-gradient-to-l from-transparent via-teal-300 dark:via-teal-500 to-transparent ml-6"></div>
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-6 tracking-tight">Our Best Sellers</h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
              Discover our most popular products loved by customers worldwide
            </p>
          </div>
          
          {bestSellers.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 mb-12">
              {bestSellers.map((product) => (
                <div key={product.id} className="group transform transition-all duration-300 hover:-translate-y-2 hover:shadow-xl">
                  <div className="relative overflow-hidden rounded-xl">
                    <div className="absolute inset-0 bg-gradient-to-r from-teal-500/10 to-purple-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-all duration-500 blur-xl -z-10"></div>
                    
                    <ProductCard product={product} showCollectionBadges />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-gray-50 rounded-xl shadow-inner">
              <div className="animate-pulse flex flex-col items-center">
                <div className="rounded-full bg-gray-200 h-16 w-16 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/3 mb-3"></div>
                <div className="h-3 bg-gray-200 rounded w-1/4"></div>
              </div>
            </div>
          )}
          
          <div className="text-center mt-8">
            <Link
              to="/shop?collectionFilter=all"
              className="inline-flex items-center bg-gradient-to-r from-teal-500 to-purple-500 text-white px-12 py-5 rounded-xl font-bold hover:from-teal-600 hover:to-purple-600 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 text-lg"
              onClick={() => window.scrollTo(0, 0)}
            >
              Explore All Products
              <ArrowRight className="ml-3 h-6 w-6 group-hover:translate-x-1 transition-transform duration-200" />
            </Link>
          </div>
        </div>
      </section>
      
      {/* Collections Section */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900 transition-colors-fix">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">Our Collections</h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Explore our specialized collections designed with purpose
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            {/* Recovery Collection */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden transition-colors-fix">
              <div className="p-6 bg-gradient-to-r from-teal-500 to-teal-600 text-white">
                <h3 className="text-2xl font-bold mb-2 text-white">Recovery Collection</h3>
                <p className="text-teal-100">
                  Apparel that supports and celebrates your recovery journey
                </p>
              </div>
              
              <div className="p-6">
                <div className="grid grid-cols-2 gap-4">
                  {recoveryProducts.length > 0 ? (
                    recoveryProducts.map((product) => (
                      <div key={product.id} className="flex items-center space-x-4 p-3 hover:bg-teal-50 rounded-lg transition-colors">
                        <img 
                          src={product.image_url} 
                          alt={product.name} 
                          className="w-16 h-16 object-cover rounded-md"
                          loading="lazy" />
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-white">{product.name}</h4>
                          <p className="text-sm text-gray-500 dark:text-gray-400">${product.price.toFixed(2)}</p>
                          <Link to={`/product/${product.id}`} className="text-xs text-teal-600 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300 font-medium">
                            View Details →
                          </Link>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-2 text-center py-8">
                      <p className="text-gray-500">Loading recovery products...</p>
                    </div>
                  )}
                </div>
                
                <div className="mt-6 text-center">
                  <Link 
                    to="/shop?collectionFilter=recovery"
                    onClick={() => window.scrollTo(0, 0)}
                    className="inline-flex items-center text-teal-600 hover:text-teal-800 font-medium"
                  >
                    View All Recovery Products
                    <svg className="ml-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
            
            {/* Eccentric Collection */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden transition-colors-fix">
              <div className="p-6 bg-gradient-to-r from-purple-500 to-purple-600 text-white">
                <h3 className="text-2xl font-bold mb-2 text-white">Eccentric Collection</h3>
                <p className="text-purple-100">
                  Bold, unique designs for those who dare to stand out
                </p>
              </div>
              
              <div className="p-6">
                <div className="grid grid-cols-2 gap-4">
                  {eccentricProducts.length > 0 ? (
                    eccentricProducts.map((product) => (
                      <div key={product.id} className="flex items-center space-x-4 p-3 hover:bg-purple-50 rounded-lg transition-colors">
                        <img 
                          src={product.image_url} 
                          alt={product.name} 
                          className="w-16 h-16 object-cover rounded-md"
                          loading="lazy" />
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-white">{product.name}</h4>
                          <p className="text-sm text-gray-500 dark:text-gray-400">${product.price.toFixed(2)}</p>
                          <Link to={`/product/${product.id}`} className="text-xs text-purple-600 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-300 font-medium">
                            View Details →
                          </Link>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-2 text-center py-8">
                      <p className="text-gray-500">Loading eccentric products...</p>
                    </div>
                  )}
                </div>
                
                <div className="mt-6 text-center">
                  <Link 
                    to="/shop?collectionFilter=eccentric"
                    onClick={() => window.scrollTo(0, 0)}
                    className="inline-flex items-center text-purple-600 hover:text-purple-800 font-medium"
                  >
                    View All Eccentric Products
                    <svg className="ml-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Testimonials Section */}
      <section className="py-16 bg-white dark:bg-gray-800 transition-colors-fix">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">What Our Customers Say</h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Don't just take our word for it - hear from our satisfied customers
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gray-50 p-6 rounded-xl shadow-md">
              <div className="flex items-center mb-4">
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-current" />
                  ))}
                </div>
              </div>
              <p className="text-gray-700 mb-4">
                "The Recovery Strong Tee is more than just a shirt - it's a statement of my journey. The quality is excellent and the design is meaningful."
              </p>
              <div className="font-medium dark:text-gray-200">
                <p className="text-gray-900">Michael R.</p>
                <p className="text-gray-500 text-sm">Verified Customer</p>
              </div>
            </div>
            
            <div className="bg-gray-50 p-6 rounded-xl shadow-md">
              <div className="flex items-center mb-4">
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-current" />
                  ))}
                </div>
              </div>
              <p className="text-gray-700 mb-4">
                "I love my Eccentric Vibes Hoodie! It's super comfortable and I get compliments every time I wear it. Will definitely be ordering more!"
              </p>
              <div className="font-medium dark:text-gray-200">
                <p className="text-gray-900">Sarah T.</p>
                <p className="text-gray-500 text-sm">Verified Customer</p>
              </div>
            </div>
            
            <div className="bg-gray-50 p-6 rounded-xl shadow-md">
              <div className="flex items-center mb-4">
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-current" />
                  ))}
                </div>
              </div>
              <p className="text-gray-700 mb-4">
                "Fast shipping and amazing customer service! The products are high quality and the designs are unique. I'll be a repeat customer for sure."
              </p>
              <div className="font-medium dark:text-gray-200">
                <p className="text-gray-900">Jamie L.</p>
                <p className="text-gray-500 text-sm">Verified Customer</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Call to Action */}
      <section className="py-16 bg-gradient-to-r from-teal-600 to-purple-600 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">Ready to Express Your Authentic Self?</h2>
          <p className="text-xl text-white/90 mb-8 max-w-3xl mx-auto">
            Join our community of unique individuals who value both substance and style
          </p>
          <Link 
            to="/shop" 
            className="inline-flex items-center bg-white text-teal-600 hover:bg-gray-100 px-8 py-4 rounded-lg font-bold transition-all duration-300"
          >
            Shop Now
            <svg className="ml-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;