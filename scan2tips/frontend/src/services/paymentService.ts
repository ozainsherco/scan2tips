import { isStripeActive } from '../stripeClient';

const API = process.env.REACT_APP_API_URL || 'http://localhost:4000';

export interface PaymentData {
  company_id: string;
  worker_id: string;
  tip_amount: number;
  fee_amount: number;
  fee_percent: number;
  payment_method: string;
}

export const getPaymentMode = async (): Promise<{ stripe: boolean; simulator: boolean; mode: string }> => {
  const res = await fetch(`${API}/api/health`);
  const data = await res.json();
  return {
    stripe: data.stripe,
    simulator: data.simulator,
    mode: data.stripe ? 'stripe' : 'simulator',
  };
};

export const createStripeIntent = async (amount: number, metadata: any) => {
  const res = await fetch(`${API}/api/stripe/create-intent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount, currency: 'usd', metadata }),
  });
  if (!res.ok) throw new Error('Failed to create payment intent');
  return res.json();
};

export const confirmStripePayment = async (paymentIntentId: string, data: PaymentData) => {
  const res = await fetch(`${API}/api/stripe/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ paymentIntentId, ...data }),
  });
  if (!res.ok) throw new Error('Failed to confirm payment');
  return res.json();
};

export const simulatePayment = async (data: PaymentData) => {
  const res = await fetch(`${API}/api/simulator/process`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Simulator failed');
  return res.json();
};

export const processPayment = async (data: PaymentData, useStripe: boolean): Promise<any> => {
  if (useStripe && isStripeActive()) {
    const intent = await createStripeIntent(data.tip_amount + data.fee_amount, {
      worker_id: data.worker_id,
      company_id: data.company_id,
    });
    return confirmStripePayment(intent.paymentIntentId, data);
  } else {
    return simulatePayment(data);
  }
};
