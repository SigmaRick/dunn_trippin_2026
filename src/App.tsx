import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { CartProvider } from './contexts/CartContext';
import ScrollToTop from './components/ScrollToTop';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductPage from './pages/ProductPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import PhotoUpload from './pages/PhotoUpload';
import ManageOrdersPage from './pages/ManageOrdersPage';
import ManageProductsPage from './pages/ManageProductsPage';
import PhotoGalleryPage from './pages/PhotoGalleryPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsOfUsePage from './pages/TermsOfUsePage';
import CheckoutPage from './pages/CheckoutPage';
import CartDrawer from './components/CartDrawer';

function App() {
  // Force scroll to top on initial load
  useEffect(() => {
    // Disable browser's automatic scroll restoration
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    
    // Aggressive scroll reset function
    const forceScrollToTop = () => {
      window.scrollTo(0, 0);
      window.scrollTo({ top: 0, behavior: 'auto' });
      
      if (document.documentElement) {
        document.documentElement.scrollTop = 0;
      }
      
      if (document.body) {
        document.body.scrollTop = 0;
      }
    };
    
    // Apply multiple scroll resets with different timings
    forceScrollToTop();
    requestAnimationFrame(forceScrollToTop);
    setTimeout(forceScrollToTop, 0);
    setTimeout(forceScrollToTop, 100);
    setTimeout(forceScrollToTop, 500);
  }, []);

  return (
    <ThemeProvider>
      <CartProvider>
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          {/* Cart Drawer - Moved here to avoid remounting issues */}
          <CartDrawer />
          <ScrollToTop />
          <Routes>
            <Route path="/admin" element={<AdminLogin />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/photo-upload" element={<PhotoUpload />} />
            <Route path="/admin/orders" element={<ManageOrdersPage />} />
            <Route path="/admin/products" element={<ManageProductsPage />} />
            <Route path="/admin/photo-gallery" element={<PhotoGalleryPage />} />
            <Route path="/*" element={
              <Layout>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/shop" element={<ShopPage />} />
                  <Route path="/product/:id" element={<ProductPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/checkout/success" element={React.lazy(() => import('./pages/CheckoutSuccess'))} />
                  <Route path="/checkout/cancel" element={React.lazy(() => import('./pages/CheckoutCancel'))} />
                  <Route path="/checkout/success" element={React.lazy(() => import('./pages/CheckoutSuccess'))} />
                  <Route path="/checkout/cancel" element={React.lazy(() => import('./pages/CheckoutCancel'))} />
                  <Route path="/checkout/success" element={React.lazy(() => import('./pages/CheckoutSuccess'))} />
                  <Route path="/checkout/cancel" element={React.lazy(() => import('./pages/CheckoutCancel'))} />
                  <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                  <Route path="/terms-of-use" element={<TermsOfUsePage />} />
                </Routes>
              </Layout>
            } />
          </Routes>
        </Router>
      </CartProvider>
    </ThemeProvider>
  );
}

export default App;