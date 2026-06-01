import Stripe from 'stripe';

export const STRIPE_ENABLED = process.env.STRIPE_ENABLED === 'true';
export const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || '';
export const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || '';

export const stripe = STRIPE_ENABLED && STRIPE_SECRET_KEY
  ? new Stripe(STRIPE_SECRET_KEY, { apiVersion: '2023-10-16' as any })
  : null;

export const isStripeActive = () => STRIPE_ENABLED && stripe !== null;
