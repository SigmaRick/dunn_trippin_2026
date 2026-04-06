import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AlertCircle, ShoppingCart, ArrowLeft } from 'lucide-react';

const CheckoutCancel: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Force scroll to top
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 transition-colors-fix">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center transition-colors-fix">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-100 dark:bg-amber-900/30 rounded-full mb-6">
            <AlertCircle className="h-8 w-8 text-amber-600 dark:text-amber-400" />
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4 transition-colors-fix">
            Payment Cancelled
          </h1>
          
          <p className="text-lg text-gray-600 dark:text-gray-300 mb-6 transition-colors-fix">
            Your payment was cancelled and no charges were made to your card.
          </p>
          
          <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-4 mb-8 transition-colors-fix">
            <p className="text-amber-700 dark:text-amber-300 transition-colors-fix">
              Your cart items have been saved. You can continue shopping or try the checkout process again.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/checkout')}
              className="bg-gradient-to-r from-teal-500 to-purple-500 text-white px-8 py-3 rounded-lg font-semibold hover:from-teal-600 hover:to-purple-600 transition-all duration-200 flex items-center justify-center"
            >
              <ShoppingCart className="h-5 w-5 mr-2" />
              Return to Checkout
            </button>
            <Link
              to="/shop"
              className="bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white px-8 py-3 rounded-lg font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors flex items-center justify-center"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutCancel;