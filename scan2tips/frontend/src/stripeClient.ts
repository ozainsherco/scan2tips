// Stripe.js loader - only loads if Stripe is enabled
let stripePromise: Promise<any> | null = null;

export const STRIPE_PUBLISHABLE_KEY = process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY || '';
export const STRIPE_ENABLED = process.env.REACT_APP_STRIPE_ENABLED === 'true';

export const isStripeActive = () => STRIPE_ENABLED && STRIPE_PUBLISHABLE_KEY.length > 0;

export const loadStripe = async () => {
  if (!isStripeActive()) return null;
  if (!stripePromise) {
    const { loadStripe: loader } = await import('@stripe/stripe-js');
    stripePromise = loader(STRIPE_PUBLISHABLE_KEY);
  }
  return stripePromise;
};
