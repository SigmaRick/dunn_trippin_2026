import { loadStripe, Stripe } from '@stripe/stripe-js';

let stripePromise: Promise<Stripe | null>;

export const getStripe = (): Promise<Stripe | null> => {
  if (!stripePromise) {
    const stripeKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
    
    if (!stripeKey) {
      console.error('VITE_STRIPE_PUBLISHABLE_KEY is missing in environment variables');
      return Promise.resolve(null);
    }
    
    stripePromise = loadStripe(stripeKey);
  }
  
  return stripePromise;
}