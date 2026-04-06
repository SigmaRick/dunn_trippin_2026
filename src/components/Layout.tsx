import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, NavLink } from 'react-router-dom';
import { Menu, X, ShoppingCart, User, Moon, Sun, ChevronDown, Star, Heart, Sparkles, ShoppingBag } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useCart } from '../contexts/CartContext';

// Add CSS for hero image optimization
const heroImageStyles = `
  .hero-image-container {
    height: 30vh;
  }
  
  @media (min-width: 640px) {
    .hero-image-container {
      height: 40vh;
    }
  }
  
  @media (min-width: 768px) {
    .hero-image-container {
      height: 600px;
    }
  }
  
  .hero-image {
    width: 100%;
    height: 100%;
    max-width: 100% !important;
    max-height: 100% !important;
    object-fit: contain !important;
    object-position: center;
    margin: 0 auto;
  }
`;

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false); 
  const location = useLocation();
  const navigate = useNavigate();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const { getTotalItems, isCartOpen, openCart, closeCart } = useCart();

  // Force scroll to top on initial render and when location changes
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
    
    // Immediate scroll reset
    scrollToTop();
    
    // Additional scroll resets with delays for stubborn mobile browsers
    const timeoutId1 = setTimeout(scrollToTop, 0);
    const timeoutId2 = setTimeout(scrollToTop, 100);
    const timeoutId3 = setTimeout(scrollToTop, 500);
    
    return () => {
      clearTimeout(timeoutId1);
      clearTimeout(timeoutId2);
      clearTimeout(timeoutId3);
    };
  }, [location.pathname]);

  const cartItemCount = getTotalItems();

  const navigation = [
    { 
      name: 'Home', 
      href: '/' 
    },
    { 
      name: 'Shop', 
      href: '/shop',
      dropdown: true,
      items: [
        { name: 'Shop ALL', href: '/shop?collectionFilter=all', icon: <ShoppingBag className="h-4 w-4 mr-2" /> },
        { name: 'Best Sellers', href: '/shop?collectionFilter=best-seller', filter: 'best-seller', icon: <Star className="h-4 w-4 mr-2" /> },
        { name: 'Recovery Collection', href: '/shop?collectionFilter=recovery', filter: 'recovery', icon: <Heart className="h-4 w-4 mr-2" /> },
        { name: 'Eccentric Collection', href: '/shop?collectionFilter=eccentric', filter: 'eccentric', icon: <Sparkles className="h-4 w-4 mr-2" /> }
      ]
    },
    { 
      name: 'About', 
      href: '/about' 
    },
    { 
      name: 'Contact', 
      href: '/contact' 
    },
  ];

  const isActive = (path: string) => location.pathname === path;
  
  // State for dropdown menu
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      setOpenDropdown(null);
    };
    
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);
  
  // Handle dropdown toggle
  const toggleDropdown = (e: React.MouseEvent, name: string) => {
    e.stopPropagation();
    setOpenDropdown(openDropdown === name ? null : name);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200 mobile-scroll gpu-accelerated mobile-page-reset force-scroll-top">
      {/* Add style tag for hero image optimization */}
      <style>{heroImageStyles}</style>
      
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-lg sticky top-0 z-50 transition-colors duration-200 safe-area-inset-top gpu-accelerated">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center py-2 min-h-[64px] sm:min-h-[70px]">
            {/* Logo */}
            <Link 
              to="/" 
              className="flex items-center touch-target gpu-accelerated"
              onClick={() => {
                window.scrollTo({
                  top: 0,
                  behavior: 'auto'
                });
              }}
            >
              <img
                src="https://wkddnyxqlsewacuexjyi.supabase.co/storage/v1/object/public/images/Dunn%20Trippin/499250771_122130602198800253_3346588156951475406_n.jpg"
                alt="Dunn Trippin' Apparel"
                className="h-12 w-12 sm:h-16 sm:w-16 md:h-20 md:w-20 lg:h-24 lg:w-24 rounded-full object-cover gpu-accelerated"
                loading="eager"
                decoding="async"
              />
            </Link>

            {/* Spacer to push navigation to the right */}
            <div className="flex-1"></div>

            {/* Navigation aligned to the right */}
            <div className="hidden md:flex items-center">
              <nav className="flex space-x-8 items-center">
                {navigation.map((item) => (
                  <div key={item.name} className="relative">
                    {item.dropdown ? (
                      <div className="relative">
                        <button
                          onClick={(e) => toggleDropdown(e, item.name)}
                          className={`flex items-center px-3 py-2 rounded-md text-lg font-medium transition-colors touch-target ${
                            isActive(item.href) || openDropdown === item.name
                              ? 'text-teal-600 bg-teal-50 dark:bg-teal-900/20 dark:text-teal-400'
                              : 'text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                          }`}
                        >
                          {item.name}
                          <ChevronDown className={`ml-1 h-4 w-4 transition-transform ${openDropdown === item.name ? 'rotate-180' : ''}`} />
                        </button>
                        
                        {/* Dropdown Menu */}
                        {openDropdown === item.name && (
                          <div 
                            className="absolute z-10 mt-2 w-64 rounded-md shadow-lg bg-white dark:bg-gray-800 ring-1 ring-black ring-opacity-5 focus:outline-none"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="py-1" role="menu" aria-orientation="vertical">
                              {item.items?.map((subItem) => (
                                <NavLink
                                  key={subItem.name}
                                  to={subItem.href}
                                  className={({isActive}) => {
                                    // Check if this is a collection filter link that should be active
                                    let isCollectionActive = false;

                                    if (location.pathname === '/shop') {
                                      const currentFilter = new URLSearchParams(location.search).get('collectionFilter') || '';
                                      const linkFilter = subItem.filter || new URL(window.location.origin + subItem.href).searchParams.get('collectionFilter') || '';
                                      
                                      console.log('Checking active state:', { 
                                        currentFilter, 
                                        linkFilter, 
                                        href: subItem.href,
                                        isMatch: currentFilter === linkFilter,
                                        pathname: location.pathname
                                      });
                                      
                                      isCollectionActive = currentFilter === linkFilter;
                                    }
                                    
                                    return `flex items-center px-4 py-3 text-sm transition-colors rounded-md ${
                                      isActive || isCollectionActive
                                        ? 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/20' 
                                        : 'text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                                    }`;
                                  }}
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenDropdown(null);
                                    // Force immediate scroll to top when navigating
                                    window.scrollTo(0, 0);
                                    
                                    // Reset scroll position more aggressively
                                    setTimeout(() => {
                                      window.scrollTo(0, 0);
                                      document.documentElement.scrollTop = 0;
                                      document.body.scrollTop = 0;
                                    }, 0);
                                  }}
                                >
                                  {subItem.icon}
                                  {subItem.name}
                                </NavLink>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <Link
                        to={item.href}
                        className={`px-3 py-2 rounded-md text-lg font-medium transition-colors touch-target ${
                          isActive(item.href)
                            ? 'text-teal-600 bg-teal-50 dark:bg-teal-900/20 dark:text-teal-400'
                            : 'text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        {item.name}
                      </Link>
                    )}
                  </div>
                ))}
              </nav>

              {/* Right side icons */}
              <div className="flex items-center space-x-1 ml-8">
                <button
                  onClick={toggleDarkMode}
                  className="text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 transition-colors p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 touch-target gpu-accelerated"
                  aria-label="Toggle dark mode"
                >
                  {isDarkMode ? <Sun className="h-6 w-6" /> : <Moon className="h-6 w-6" />}
                </button>
                <button 
                  onClick={openCart}
                  className="text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 transition-colors p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 touch-target relative gpu-accelerated"
                >
                  <ShoppingCart className="h-6 w-6" />
                  {cartItemCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center font-medium">
                      {cartItemCount > 99 ? '99+' : cartItemCount}
                    </span>
                  )}
                </button>
                <Link
                  to="/admin"
                  className="text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 transition-colors p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 touch-target gpu-accelerated"
                >
                  <User className="h-6 w-6" />
                </Link>
              </div>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center space-x-1">
              <button
                onClick={toggleDarkMode}
                className="text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 transition-colors p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 touch-target gpu-accelerated"
                aria-label="Toggle dark mode"
              >
                {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
              <button 
                onClick={openCart}
                className="text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 transition-colors p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 touch-target relative gpu-accelerated"
              >
                <ShoppingCart className="h-5 w-5" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                    {cartItemCount > 99 ? '99+' : cartItemCount}
                  </span>
                )}
              </button>
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 touch-target gpu-accelerated"
              >
                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <div className="md:hidden py-4 border-t border-gray-200 dark:border-gray-700 mobile-scroll animate-mobile-slide-up">
              <nav className="flex flex-col">
                {navigation.map((item) => {
                  if (item.dropdown) {
                    return (
                      <div key={item.name} className="mb-2">
                        <button
                          onClick={(e) => toggleDropdown(e, item.name)}
                          className={`flex items-center justify-between w-full px-4 py-4 rounded-lg text-base font-medium transition-colors touch-target mobile-text ${
                            isActive(item.href) || openDropdown === item.name
                              ? 'text-teal-600 bg-teal-50 dark:bg-teal-900/20 dark:text-teal-400'
                              : 'text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                          }`}
                        >
                          {item.name}
                          <ChevronDown className={`ml-1 h-4 w-4 transition-transform ${openDropdown === item.name ? 'rotate-180' : ''}`} />
                        </button>
                        
                        {/* Mobile Dropdown Items */}
                        {openDropdown === item.name && (
                          <div className="ml-4 mt-1 space-y-1 border-l-2 border-gray-200 dark:border-gray-700 pl-4">
                            {item.items?.map((subItem) => (
                              <Link
                                key={subItem.name}
                                to={subItem.href}
                                onClick={(e) => {
                                  setOpenDropdown(null);
                                  setIsMenuOpen(false);

                                  // Force scroll to top when navigating
                                  window.scrollTo(0, 0);
                                  
                                  // Reset scroll position more aggressively
                                  setTimeout(() => {
                                    window.scrollTo(0, 0);
                                    document.documentElement.scrollTop = 0;
                                    document.body.scrollTop = 0;
                                  }, 0);
                                }}
                                className="flex items-center px-4 py-3 text-base text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-teal-600 dark:hover:text-teal-400 transition-colors rounded-lg"
                              >
                                {subItem.icon}
                                {subItem.name}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  } else {
                    return (
                      <Link
                        key={item.name}
                        to={item.href}
                        onClick={() => setIsMenuOpen(false)}
                        className={`px-4 py-4 rounded-lg text-base font-medium transition-colors touch-target mobile-text mb-2 ${
                          isActive(item.href)
                            ? 'text-teal-600 bg-teal-50 dark:bg-teal-900/20 dark:text-teal-400'
                            : 'text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        {item.name}
                      </Link>
                    );
                  }
                })}
                <div className="px-4 py-4 border-t border-gray-200 dark:border-gray-700 mt-4 pt-4">
                  <div className="flex flex-col space-y-3">
                    <Link
                      to="/admin"
                      onClick={() => setIsMenuOpen(false)}
                      className="text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 transition-colors touch-target px-4 py-4 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center gpu-accelerated"
                    >
                      <User className="h-5 w-5 mr-3" />
                      Admin
                    </Link>
                  </div>
                </div>
              </nav>
            </div>
          )}
        </div>
      </header>

      {/* Sigma AI Branding - Bottom of Header */}
      <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-2 transition-colors duration-200 gpu-accelerated">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center">
              <a 
                href="https://sigmacybercorp.com/sigma-ai" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-lg font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors touch-target"
              >
                Powered by Sigma AI
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="gpu-accelerated">{children}</main>

      {/* Footer */}
      <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 text-white transition-colors duration-200 relative overflow-hidden safe-area-inset-bottom gpu-accelerated">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
            {/* Company Info */}
            <div className="col-span-1 md:col-span-2 lg:col-span-2">
              <div className="flex items-center space-x-4 mb-6">
                <img
                  src="https://wkddnyxqlsewacuexjyi.supabase.co/storage/v1/object/public/images/Dunn%20Trippin/499250771_122130602198800253_3346588156951475406_n.jpg"
                  alt="Dunn Trippin' Apparel"
                  className="h-12 w-12 rounded-full object-cover ring-2 ring-white/20"
                />
                <div>
                  <h2 className="text-xl font-bold text-white">Dunn Trippin' Apparel</h2>
                  <p className="text-sm text-gray-400 mt-1">Authentic • Unique • Inspiring</p>
                </div>
              </div>
              <p className="text-gray-300 mb-6 leading-relaxed max-w-md">
                Creating unique apparel for those in recovery and those who appreciate eccentric styles.
              </p>
              <div className="flex items-center space-x-2 text-gray-400 text-sm mb-6">
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
                <span>Based in Eclectic, Alabama</span>
              </div>
              
              {/* Social Links */}
              <div className="flex space-x-4">
                <a 
                  href="https://www.facebook.com/profile.php?id=61574007598145" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="bg-white/10 hover:bg-white/20 p-3 rounded-full transition-all duration-200 hover:scale-110 group cursor-pointer relative z-10"
                  onClick={() => console.log('Facebook link clicked')}
                >
                  <svg className="h-5 w-5 text-gray-300 group-hover:text-white transition-colors" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </a>
                <a 
                  href="https://www.instagram.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="bg-white/10 hover:bg-white/20 p-3 rounded-full transition-all duration-200 hover:scale-110 group cursor-pointer relative z-10"
                  onClick={() => console.log('Instagram link clicked')}
                >
                  <svg className="h-5 w-5 text-gray-300 group-hover:text-white transition-colors" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div className="col-span-1">
              <h3 className="text-lg font-semibold mb-6 text-white relative">
                Quick Links
                <div className="absolute bottom-0 left-0 w-8 h-0.5 bg-gradient-to-r from-teal-400 to-purple-400 rounded-full"></div>
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link
                    to="/about"
                    className="text-gray-300 hover:text-white transition-all duration-200 flex items-center group cursor-pointer relative z-10"
                    onClick={() => console.log('About link clicked')}
                  >
                    <span className="w-1.5 h-1.5 bg-teal-400 rounded-full mr-3 opacity-0 group-hover:opacity-100 transition-opacity"></span>
                    About Us
                  </Link>
                </li>
                <li>
                  <Link
                    to="/contact"
                    className="text-gray-300 hover:text-white transition-all duration-200 flex items-center group cursor-pointer relative z-10"
                    onClick={() => console.log('Contact link clicked')}
                  >
                    <span className="w-1.5 h-1.5 bg-teal-400 rounded-full mr-3 opacity-0 group-hover:opacity-100 transition-opacity"></span>
                    Contact
                  </Link>
                </li>
                <li>
                  <Link
                    to="/shop"
                    className="text-gray-300 hover:text-white transition-all duration-200 flex items-center group cursor-pointer relative z-10"
                    onClick={() => console.log('Shop link clicked')}
                  >
                    <span className="w-1.5 h-1.5 bg-teal-400 rounded-full mr-3 opacity-0 group-hover:opacity-100 transition-opacity"></span>
                    Shop All
                  </Link>
                </li>
              </ul>
            </div>

            {/* Legal Links */}
            <div className="col-span-1">
              <h3 className="text-lg font-semibold mb-6 text-white relative">
                Legal
                <div className="absolute bottom-0 left-0 w-8 h-0.5 bg-gradient-to-r from-teal-400 to-purple-400 rounded-full"></div>
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link
                    to="/privacy-policy"
                    className="text-gray-300 hover:text-white transition-all duration-200 flex items-center group cursor-pointer relative z-10"
                    onClick={() => console.log('Privacy Policy link clicked')}
                  >
                    <span className="w-1.5 h-1.5 bg-purple-400 rounded-full mr-3 opacity-0 group-hover:opacity-100 transition-opacity"></span>
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    to="/terms-of-use"
                    className="text-gray-300 hover:text-white transition-all duration-200 flex items-center group cursor-pointer relative z-10"
                    onClick={() => console.log('Terms of Use link clicked')}
                  >
                    <span className="w-1.5 h-1.5 bg-purple-400 rounded-full mr-3 opacity-0 group-hover:opacity-100 transition-opacity"></span>
                    Terms of Use
                  </Link>
                </li>
                <li>
                  <Link
                    to="/contact"
                    className="text-gray-300 hover:text-white transition-all duration-200 flex items-center group cursor-pointer relative z-10"
                    onClick={() => console.log('Support link clicked')}
                  >
                    <span className="w-1.5 h-1.5 bg-purple-400 rounded-full mr-3 opacity-0 group-hover:opacity-100 transition-opacity"></span>
                    Support
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Section */}
          <div className="border-t border-gray-700/50 mt-12 pt-8 relative z-10">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <div className="text-center md:text-left">
                <p className="text-gray-400 text-sm">
                  &copy; 2025 Dunn Trippin' Apparel. All rights reserved.
                </p>
                <p className="text-gray-500 text-xs mt-1">
                  Crafted with ❤️ in Eclectic, Alabama
                </p>
              </div>
              
              {/* Sigma AI Branding */}
              <div className="text-center md:text-right">
                <a 
                  href="https://sigmacybercorp.com/sigma-ai" 
                  target="_blank"  
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 text-indigo-400 hover:text-indigo-300 transition-all duration-200 group cursor-pointer relative z-20 bg-gray-900/80 px-3 py-2 rounded-lg backdrop-blur-sm"
                  onClick={() => console.log('Sigma AI link clicked')}
                >
                  <span className="text-sm font-medium">Powered by</span>
                  <span className="text-lg font-bold text-indigo-400 group-hover:text-indigo-300">
                    Sigma AI
                  </span>
                  <svg className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;