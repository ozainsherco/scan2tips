import { Router } from 'express';
import { stripe, isStripeActive } from '../stripe';
import { pool } from '../db';
const router = Router();

// Create Stripe PaymentIntent
router.post('/create-intent', async (req, res) => {
  try {
    if (!isStripeActive()) {
      return res.status(503).json({ error: 'Stripe is not enabled' });
    }
    const { amount, currency = 'usd', metadata } = req.body;
    const paymentIntent = await stripe!.paymentIntents.create({
      amount: Math.round(amount * 100), // cents
      currency,
      metadata: {
        ...metadata,
        platform: 'scan2tips',
      },
      automatic_payment_methods: { enabled: true },
    });
    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    });
  } catch (e: any) {
    console.error('Stripe intent error:', e);
    res.status(500).json({ error: e.message });
  }
});

// Confirm payment (called after frontend confirms)
router.post('/confirm', async (req, res) => {
  try {
    const { paymentIntentId, company_id, worker_id, tip_amount, fee_amount, fee_percent } = req.body;

    if (isStripeActive()) {
      // Verify with Stripe
      const intent = await stripe!.paymentIntents.retrieve(paymentIntentId);
      if (intent.status !== 'succeeded') {
        return res.status(400).json({ error: 'Payment not succeeded' });
      }
    }

    // Record transaction in DB
    const total = parseFloat((tip_amount + fee_amount).toFixed(2));
    const tx = await pool.request()
      .input('company_id', company_id)
      .input('worker_id', worker_id)
      .input('tip_amount', tip_amount)
      .input('fee_amount', fee_amount)
      .input('total_amount', total)
      .input('fee_percent_applied', fee_percent)
      .input('payment_method', isStripeActive() ? 'stripe' : 'simulator')
      .input('payment_ref', paymentIntentId || 'SIM-' + Date.now())
      .query(`INSERT INTO Transactions (company_id, worker_id, tip_amount, fee_amount, total_amount, fee_percent_applied, payment_method, payment_ref)
              OUTPUT INSERTED.*
              VALUES (@company_id, @worker_id, @tip_amount, @fee_amount, @total_amount, @fee_percent_applied, @payment_method, @payment_ref)`);

    // Update worker balance
    await pool.request()
      .input('worker_id', worker_id)
      .input('tip', tip_amount)
      .query('UPDATE Workers SET daily_balance = daily_balance + @tip, total_tips = total_tips + @tip, tip_count = tip_count + 1 WHERE id = @worker_id');

    res.json({ success: true, transaction: tx.recordset[0] });
  } catch (e: any) {
    console.error('Confirm error:', e);
    res.status(500).json({ error: e.message });
  }
});

// Webhook handler for Stripe events
router.post('/webhook', async (req, res) => {
  if (!isStripeActive()) return res.status(503).json({ error: 'Stripe not enabled' });

  const sig = req.headers['stripe-signature'] as string;
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

  let event;
  try {
    event = stripe!.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err: any) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'payment_intent.succeeded') {
    const intent = event.data.object as Stripe.PaymentIntent;
    console.log('Payment succeeded:', intent.id);
    // Transaction already recorded via /confirm, but could update status here
  }

  res.json({ received: true });
});

// Get Stripe status for admin
router.get('/status', (_, res) => {
  res.json({
    enabled: isStripeActive(),
    mode: process.env.STRIPE_SECRET_KEY?.startsWith('sk_test') ? 'test' : 'live',
  });
});

export default router;
