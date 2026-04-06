import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, CreditCard, AlertCircle, ShoppingCart } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { taxAPI, supabase } from '../lib/supabase';
import { Elements } from '@stripe/react-stripe-js'; 
import { getStripe } from '../lib/stripe'; 
import StripeCheckoutForm from '../components/StripeCheckoutForm'; 

const US_STATES = [
  { code: 'AL', name: 'Alabama' },
  { code: 'AK', name: 'Alaska' },
  { code: 'AZ', name: 'Arizona' },
  { code: 'AR', name: 'Arkansas' },
  { code: 'CA', name: 'California' },
  { code: 'CO', name: 'Colorado' },
  { code: 'CT', name: 'Connecticut' },
  { code: 'DE', name: 'Delaware' },
  { code: 'FL', name: 'Florida' },
  { code: 'GA', name: 'Georgia' },
  { code: 'HI', name: 'Hawaii' },
  { code: 'ID', name: 'Idaho' },
  { code: 'IL', name: 'Illinois' },
  { code: 'IN', name: 'Indiana' },
  { code: 'IA', name: 'Iowa' },
  { code: 'KS', name: 'Kansas' },
  { code: 'KY', name: 'Kentucky' },
  { code: 'LA', name: 'Louisiana' },
  { code: 'ME', name: 'Maine' },
  { code: 'MD', name: 'Maryland' },
  { code: 'MA', name: 'Massachusetts' },
  { code: 'MI', name: 'Michigan' },
  { code: 'MN', name: 'Minnesota' },
  { code: 'MS', name: 'Mississippi' },
  { code: 'MO', name: 'Missouri' },
  { code: 'MT', name: 'Montana' },
  { code: 'NE', name: 'Nebraska' },
  { code: 'NV', name: 'Nevada' },
  { code: 'NH', name: 'New Hampshire' },
  { code: 'NJ', name: 'New Jersey' },
  { code: 'NM', name: 'New Mexico' },
  { code: 'NY', name: 'New York' },
  { code: 'NC', name: 'North Carolina' },
  { code: 'ND', name: 'North Dakota' },
  { code: 'OH', name: 'Ohio' },
  { code: 'OK', name: 'Oklahoma' },
  { code: 'OR', name: 'Oregon' },
  { code: 'PA', name: 'Pennsylvania' },
  { code: 'RI', name: 'Rhode Island' },
  { code: 'SC', name: 'South Carolina' },
  { code: 'SD', name: 'South Dakota' },
  { code: 'TN', name: 'Tennessee' },
  { code: 'TX', name: 'Texas' },
  { code: 'UT', name: 'Utah' },
  { code: 'VT', name: 'Vermont' },
  { code: 'VA', name: 'Virginia' },
  { code: 'WA', name: 'Washington' },
  { code: 'WV', name: 'West Virginia' },
  { code: 'WI', name: 'Wisconsin' },
  { code: 'WY', name: 'Wyoming' }
];

const CheckoutPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [clientSecret, setClientSecret] = useState<string>('');
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderId, setOrderId] = useState<string>('');
  const [error, setError] = useState<string | null>('');
  const [formData, setFormData] = useState({
    // Customer Info
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    
    // Billing Address
    billingLine1: '',
    billingLine2: '',
    billingCity: '',
    billingState: '',
    billingZip: '',
    billingCountry: 'US',
    
    // Shipping Address
    sameAsShipping: true,
    shippingLine1: '',
    shippingLine2: '',
    shippingCity: '',
    shippingState: '',
    shippingZip: '',
    shippingCountry: 'US',
  });
  const [totals, setTotals] = useState({
    subtotal: 0,
    shipping: 5.99,
    tax: 0,
    taxRate: 0.09, // Default 9% tax rate for Alabama
    total: 0
  });
  const navigate = useNavigate();
  const { items: cartItems, clearCart, getTotalPrice } = useCart();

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

  // Load tax rates and calculate totals
  useEffect(() => {
    const loadTaxRates = async () => {
      try {
        const rates = await taxAPI.getAll();
        
        // Calculate combined tax rate (Alabama + Local)
        const alabamaRate = rates.find(rate => rate.name === 'Alabama State Tax');
        const localRate = rates.find(rate => rate.name === 'Local Tax');
        
        if (alabamaRate && localRate) {
          const combinedRate = alabamaRate.rate + localRate.rate;
          setTotals(prev => ({ ...prev, taxRate: combinedRate }));
        }
      } catch (error) {
        console.error('Error loading tax rates:', error);
        // Keep default 9% rate
      }
    };

    loadTaxRates();
  }, []);

  // Calculate totals whenever cart items or tax rate changes
  useEffect(() => {
    const subtotal = getTotalPrice();
    const shipping = subtotal >= 50 ? 0 : 5.99;
    const tax = subtotal * totals.taxRate;
    const total = subtotal + shipping + tax;

    setTotals(prev => ({ ...prev, subtotal, shipping, tax, total }));
  }, [cartItems, totals.taxRate, getTotalPrice]);

  // Force scroll to top when clientSecret is set (payment form appears)
  useEffect(() => {
    if (clientSecret && clientSecret.length > 0) {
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
    }
  }, [clientSecret]);

  const handleCheckoutSuccess = (orderId: string) => {
    clearCart();
    navigate(`/checkout/success?order_id=${orderId}`);
  };
  
  const handleCheckoutError = (errorMessage: string) => {
    setError(errorMessage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate ZIP codes format (5 digits or 5+4 digits)
    const zipRegex = /^\d{5}(-\d{4})?$/;
    
    if (!zipRegex.test(formData.billingZip)) {
      setError('Please enter a valid ZIP code (e.g., 12345 or 12345-6789)');
      return;
    }
    
    if (!formData.sameAsShipping && !zipRegex.test(formData.shippingZip)) {
      setError('Please enter a valid shipping ZIP code (e.g., 12345 or 12345-6789)');
      return;
    }
    
    // Validate form
    if (!formData.email || !formData.firstName || !formData.lastName || !formData.billingLine1 || !formData.billingCity || !formData.billingState || !formData.billingZip) {
      setError('Please fill in all required fields');
      return;
    }
    
    setError(null);
    setLoading(true);
    
    try {
      console.log('Starting payment intent creation process');
      
      // Prepare shipping address (use billing if same as shipping)
      const shippingAddress = formData.sameAsShipping
        ? {
            line1: formData.billingLine1,
            line2: formData.billingLine2 || null,
            city: formData.billingCity,
            state: formData.billingState,
            zip: formData.billingZip,
            country: formData.billingCountry
          }
        : {
            line1: formData.shippingLine1,
            line2: formData.shippingLine2 || null,
            city: formData.shippingCity,
            state: formData.shippingState,
            zip: formData.shippingZip,
            country: formData.shippingCountry
          };
      
      // Sanitize phone number - remove all non-digit characters
      const sanitizedPhone = formData.phone ? formData.phone.replace(/\D/g, '') : null;
      
      // Log the request details for debugging
      console.log('Payment intent request details:', {
        amount: Math.round(totals.total * 100),
        currency: 'usd',
        itemCount: cartItems.length,
        customerEmail: formData.email,
        shippingAddress: shippingAddress,
        supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
        hasAnonKey: !!import.meta.env.VITE_SUPABASE_ANON_KEY
      });
      
      // Create a payment intent on your backend (Supabase Edge Function)
      const paymentIntentUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-payment-intent`;
      console.log('Payment intent URL:', paymentIntentUrl);
      
      const response = await fetch(paymentIntentUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          amount: Math.round(totals.total * 100), // Amount in cents
          currency: 'usd',
          items: cartItems,
          customerInfo: {
            email: formData.email,
            name: `${formData.firstName} ${formData.lastName}`,
            phone: sanitizedPhone
          },
          shippingAddress,
          billingAddress: {
            line1: formData.billingLine1,
            line2: formData.billingLine2,
            city: formData.billingCity,
            state: formData.billingState,
            zip: formData.billingZip,
            country: formData.billingCountry
          },
          subtotal: totals.subtotal,
          shippingCost: totals.shipping,
          taxAmount: totals.tax,
          total: totals.total
        })
      });

      console.log('Payment intent response status:', response.status);
      
      if (!response.ok) {
        console.error('Payment intent creation failed:', response.status, response.statusText);
        const errorData = await response.json();
        console.error('Error data:', errorData);
        const errorMessage = errorData.error || 'Failed to create payment intent';
        const errorDetails = errorData.details ? ` - ${errorData.details}` : '';
        throw new Error(`${errorMessage}${errorDetails}`);
      }
      
      const data = await response.json();
      console.log('Payment intent created successfully:', {
        hasClientSecret: !!data.clientSecret,
        hasOrderId: !!data.orderId
      });
      
      if (!data.clientSecret || !data.orderId) {
        console.error('Missing client secret or order ID from payment intent creation');
        throw new Error('Missing client secret or order ID from payment intent creation');
      }
      
      setClientSecret(data.clientSecret);
      setOrderId(data.orderId);
      setLoading(false); // Stop loading, now Stripe form can render
      
      // Scroll to top will be triggered by the useEffect that watches clientSecret
    } catch (err) {
      console.error('Checkout error:', err, err.stack);
      setLoading(false);
      
      let errorMessage = 'An unexpected error occurred';
      if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    }
  };

  // Redirect to shop if cart is empty
  if (cartItems.length === 0 && !orderComplete) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 transition-colors-fix">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center transition-colors-fix">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Your cart is empty
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Add some items to your cart before proceeding to checkout.
            </p>
            <Link
              to="/shop"
              className="inline-block bg-gradient-to-r from-teal-500 to-purple-500 text-white px-8 py-3 rounded-lg font-semibold hover:from-teal-600 hover:to-purple-600 transition-all duration-200 shadow-lg"
            >
              Start Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 mobile-page-reset transition-colors-fix">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center mb-8">
          <button
            onClick={() => navigate('/shop')} 
            className="flex items-center text-teal-600 hover:text-teal-700 font-medium mr-6"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Shop
          </button>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white transition-colors-fix">Checkout</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Checkout Form */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 order-2 lg:order-1 transition-colors-fix">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center transition-colors-fix">
              <CreditCard className="h-6 w-6 mr-2 text-teal-500" /> 
              Checkout
            </h2>

            {/* Error Message */}
            {error && (
              <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 transition-colors-fix">
                <div className="flex">
                  <AlertCircle className="h-5 w-5 text-red-500 dark:text-red-400 mr-2" />
                  <div>
                    <h3 className="text-sm font-medium text-red-800 dark:text-red-300 transition-colors-fix">
                      Error
                    </h3>
                    <div className="mt-1 text-sm text-red-700 dark:text-red-400 transition-colors-fix">
                      <p>{error}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto mb-4"></div>
                <p className="text-lg font-medium text-gray-900 dark:text-white mb-2 transition-colors-fix">
                  Preparing payment...
                </p>
                <p className="text-gray-600 dark:text-gray-400 transition-colors-fix">
                  Please wait while we set up your secure payment.
                </p>
              </div>
            ) : clientSecret && clientSecret.length > 0 ? (
              <Elements 
                stripe={getStripe()} 
                options={{ 
                  clientSecret,
                  appearance: {
                    theme: 'stripe',
                    variables: {
                      colorPrimary: '#0d9488',
                      colorBackground: '#ffffff',
                      colorText: '#1f2937',
                      colorDanger: '#ef4444',
                      fontFamily: 'system-ui, -apple-system, sans-serif',
                      spacingUnit: '4px',
                      borderRadius: '8px'
                    }
                  }
                }}
                key={clientSecret}
              >
                <StripeCheckoutForm
                  onSuccess={handleCheckoutSuccess}
                  onError={handleCheckoutError}
                  clientSecret={clientSecret}
                  orderId={orderId}
                />
              </Elements>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Customer Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 transition-colors-fix">
                    Customer Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      name="firstName"
                      placeholder="First Name"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white transition-colors-fix"
                    />
                    <input
                      type="text"
                      name="lastName"
                      placeholder="Last Name"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white transition-colors-fix"
                    />
                    <input
                      type="email"
                      name="email"
                      placeholder="Email Address"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 md:col-span-2 dark:bg-gray-700 dark:text-white transition-colors-fix"
                    />
                    <input
                      type="tel"
                      name="phone"
                      placeholder="Phone Number (Optional)"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 md:col-span-2 dark:bg-gray-700 dark:text-white transition-colors-fix"
                    />
                  </div>
                </div>

                {/* Billing Address */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 transition-colors-fix">
                    Billing Address
                  </h3>
                  <div className="space-y-4">
                    <input
                      type="text"
                      name="billingLine1"
                      placeholder="Address Line 1"
                      value={formData.billingLine1}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white transition-colors-fix"
                    />
                    <input
                      type="text"
                      name="billingLine2"
                      placeholder="Address Line 2 (Optional)"
                      value={formData.billingLine2}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white transition-colors-fix"
                    />
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      <input
                        type="text"
                        name="billingCity"
                        placeholder="City"
                        value={formData.billingCity}
                        onChange={handleInputChange}
                        required
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white transition-colors-fix"
                      />
                      <select
                        name="billingState"
                        value={formData.billingState}
                        onChange={handleInputChange}
                        required
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white transition-colors-fix"
                      >
                        <option value="">Select State</option>
                        {US_STATES.map((state) => (
                          <option key={state.code} value={state.code}>
                            {state.name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        name="billingZip"
                        placeholder="ZIP Code"
                        value={formData.billingZip}
                        onChange={handleInputChange}
                        required
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white transition-colors-fix"
                      />
                    </div>
                  </div>
                </div>

                {/* Shipping Address */}
                <div>
                  <div className="flex items-center mb-4">
                    <input
                      type="checkbox"
                      name="sameAsShipping"
                      checked={formData.sameAsShipping}
                      onChange={handleInputChange}
                      className="rounded border-gray-300 text-teal-600 focus:ring-teal-500 dark:border-gray-600 dark:bg-gray-700 transition-colors-fix"
                    />
                    <label className="ml-2 text-sm text-gray-700 dark:text-gray-300 transition-colors-fix">
                      Shipping address same as billing
                    </label>
                  </div>

                  {!formData.sameAsShipping && (
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white transition-colors-fix">
                        Shipping Address
                      </h3>
                      <input
                        type="text"
                        name="shippingLine1"
                        placeholder="Address Line 1"
                        value={formData.shippingLine1}
                        onChange={handleInputChange}
                        required={!formData.sameAsShipping}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white transition-colors-fix"
                      />
                      <input
                        type="text"
                        name="shippingLine2"
                        placeholder="Address Line 2 (Optional)"
                        value={formData.shippingLine2}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white transition-colors-fix"
                      />
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <input
                          type="text"
                          name="shippingCity"
                          placeholder="City"
                          value={formData.shippingCity}
                          onChange={handleInputChange}
                          required={!formData.sameAsShipping}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white transition-colors-fix"
                        />
                        <select
                          name="shippingState"
                          value={formData.shippingState}
                          onChange={handleInputChange}
                          required={!formData.sameAsShipping}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white transition-colors-fix"
                        >
                          <option value="">Select State</option>
                          {US_STATES.map((state) => (
                            <option key={state.code} value={state.code}>
                              {state.name}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          name="shippingZip"
                          placeholder="ZIP Code"
                          value={formData.shippingZip}
                          onChange={handleInputChange}
                          required={!formData.sameAsShipping}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white transition-colors-fix"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-teal-500 to-purple-500 text-white py-4 px-6 rounded-xl font-bold hover:from-teal-600 hover:to-purple-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-lg shadow-lg"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-5 w-5 mr-3" />
                      Proceed to Payment
                    </>
                  )}
                </button>

                {/* Security Badge */}
                <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800 text-center transition-colors-fix">
                  <p className="text-sm text-green-800 dark:text-green-300 font-medium transition-colors-fix">
                    🔒 Secure Checkout - Your information is protected
                  </p>
                </div>
              </form>
            )}
          </div>

          {/* Order Summary */}
          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 order-1 lg:order-2 lg:sticky lg:top-8 transition-colors-fix">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center transition-colors-fix">
              <ShoppingCart className="h-5 w-5 mr-2" />
              Order Summary
            </h3>
            
            <div className="space-y-4">
              {cartItems.map((item, index) => (
                <div key={index} className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-700 transition-colors-fix">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white transition-colors-fix">{item.name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 transition-colors-fix">
                      Size: {item.size}, Color: {item.color}, Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="font-medium text-gray-900 dark:text-white transition-colors-fix">
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>

            {/* Order Totals */}
            <div className="mt-4 pt-4 border-t-2 border-gray-300 dark:border-gray-700 transition-colors-fix">
              <div className="space-y-2">
                <div className="flex justify-between text-gray-600 dark:text-gray-400 transition-colors-fix">
                  <span>Subtotal</span>
                  <span>${totals.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600 dark:text-gray-400 transition-colors-fix">
                  <span>Shipping</span>
                  <span>{totals.shipping === 0 ? 'Free' : `$${totals.shipping.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between text-gray-600 dark:text-gray-400 transition-colors-fix">
                  <span>Tax (9%)</span>
                  <span>${totals.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-gray-900 dark:text-white pt-4 border-t border-gray-300 dark:border-gray-700 transition-colors-fix">
                  <span>Total</span>
                  <span>${totals.total.toFixed(2)}</span>
                </div>
              </div>

              {/* Free Shipping Notice */}
              {totals.subtotal < 50 && (
                <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800 transition-colors-fix">
                  <p className="text-sm text-blue-800 dark:text-blue-300 transition-colors-fix">
                    Add ${(50 - totals.subtotal).toFixed(2)} more to qualify for free shipping!
                  </p>
                </div>
              )}

              {/* Payment Methods */}
              <div className="mt-6">
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors-fix">
                  Payment Methods
                </h4>
                <div className="flex flex-wrap gap-2">
                  <div className="bg-white dark:bg-gray-800 p-2 rounded border border-gray-200 dark:border-gray-700 transition-colors-fix">
                    <img src="https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/visa.svg" alt="Visa" className="h-6 w-auto" />
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-2 rounded border border-gray-200 dark:border-gray-700 transition-colors-fix">
                    <img src="https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/mastercard.svg" alt="Mastercard" className="h-6 w-auto" />
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-2 rounded border border-gray-200 dark:border-gray-700 transition-colors-fix">
                    <img src="https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/americanexpress.svg" alt="American Express" className="h-6 w-auto" />
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-2 rounded border border-gray-200 dark:border-gray-700 transition-colors-fix">
                    <img src="https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/discover.svg" alt="Discover" className="h-6 w-auto" />
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-2 rounded border border-gray-200 dark:border-gray-700 transition-colors-fix">
                    <img src="https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/applepay.svg" alt="Apple Pay" className="h-6 w-auto" />
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-2 rounded border border-gray-200 dark:border-gray-700 transition-colors-fix">
                  <img src="https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/stripe.svg" alt="Stripe" className="h-6 w-auto" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;