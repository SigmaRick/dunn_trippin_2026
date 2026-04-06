import React, { useState, useEffect } from 'react';
import { 
  PaymentElement, 
  useStripe, 
  useElements,
  AddressElement
} from '@stripe/react-stripe-js';
import { Lock, CreditCard, AlertCircle } from 'lucide-react';

interface StripeCheckoutFormProps {
  onSuccess: (orderId: string) => void;
  onError: (error: string) => void;
  clientSecret: string;
  orderId: string;
}

const StripeCheckoutForm: React.FC<StripeCheckoutFormProps> = ({ 
  onSuccess, 
  onError, 
  clientSecret,
  orderId
}) => {
  const stripe = useStripe();
  const elements = useElements();

  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Ensure we have the required props
  useEffect(() => {
    if (!clientSecret) {
      console.error('StripeCheckoutForm: Missing clientSecret prop');
    }
    if (!orderId) {
      console.error('StripeCheckoutForm: Missing orderId prop');
    }
  }, [clientSecret, orderId]);

  useEffect(() => {
    if (!stripe) {
      return;
    }

    if (!clientSecret) {
      return;
    }

    stripe.retrievePaymentIntent(clientSecret).then(({ paymentIntent }) => {
      console.log('Payment intent status:', paymentIntent?.status);
      switch (paymentIntent?.status) {
        case 'succeeded':
          setMessage('Payment succeeded!');
          break;
        case 'processing':
          setMessage('Your payment is processing.');
          break;
        case 'requires_payment_method':
          setMessage('Your payment was not successful, please try again.');
          break;
        default:
          setMessage('Something went wrong.');
          break;
      }
    });
  }, [stripe, clientSecret]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      // Stripe.js has not yet loaded.
      // Make sure to disable form submission until Stripe.js has loaded.
      return;
    }

    setIsLoading(true);
    console.log('Confirming payment with Stripe...');

    const { error } = await stripe.confirmPayment({
      elements, 
      confirmParams: {
        // Make sure to change this to your payment completion page
        return_url: `${window.location.origin}/checkout/success?order_id=${orderId}`,
      },
    });
    console.log('Payment confirmation result:', error ? `Error: ${error.message}` : 'Success');

    // This point will only be reached if there is an immediate error when
    // confirming the payment. Otherwise, your customer will be redirected to
    // your `return_url`. For some payment methods like iDEAL, your customer will
    // be redirected to an intermediate site first to authorize the payment, then
    // redirected to the `return_url`.
    if (error.type === "card_error" || error.type === "validation_error") {
      setMessage(error.message || "An unexpected error occurred.");
      onError(error.message || "An unexpected error occurred.");
    } else {
      setMessage("An unexpected error occurred.");
      onError("An unexpected error occurred.");
    }

    setIsLoading(false);
  };

  return (
    <form id="payment-form" onSubmit={handleSubmit}>
      <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-xl transition-colors-fix">
        <div className="flex items-center">
          <div className="text-blue-500 mr-3">🔒</div>
          <div className="flex-1">
            <div className="text-sm font-medium text-blue-800 dark:text-blue-300 transition-colors-fix">
              Secure Payment Processing
            </div>
            <div className="text-xs text-blue-700 dark:text-blue-400 mt-1 transition-colors-fix">
              Your information is encrypted and secure.
            </div>
          </div>
        </div>
      </div>

      <PaymentElement 
        id="payment-element" 
        className="mb-6"
        options={{
          layout: 'tabs',
          paymentMethodOrder: ['card'],
          defaultValues: { billingDetails: { email: '' } }
        }}
      />

      <button 
        disabled={isLoading || !stripe || !elements} 
        id="submit"
        className="w-full mt-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-6 px-8 rounded-2xl font-bold hover:from-blue-700 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center relative text-xl touch-target shadow-2xl hover:shadow-3xl transform hover:scale-105 border-2 border-blue-500"
      >
        {isLoading ? (
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
        ) : (
          <Lock className="h-6 w-6 mr-3" />
        )}
        <span id="button-text">{isLoading ? "Processing..." : "Pay Now"}</span>
      </button>
      {/* Show any error or success messages */}
      {message && (
        <div id="payment-message" className="mt-4 text-center text-sm text-red-500">
          {message}
        </div>
      )}
    </form>
  );
};

export default StripeCheckoutForm;