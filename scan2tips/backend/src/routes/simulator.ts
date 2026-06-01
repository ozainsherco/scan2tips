import { Router } from 'express';
import { pool } from '../db';
const router = Router();

// Simulate a payment without real processor
router.post('/process', async (req, res) => {
  try {
    const { company_id, worker_id, tip_amount, fee_amount, fee_percent, payment_method } = req.body;
    const total = parseFloat((tip_amount + fee_amount).toFixed(2));
    const simRef = 'SIM-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);

    // Simulate processing delay
    await new Promise(r => setTimeout(r, 1500));

    const tx = await pool.request()
      .input('company_id', company_id)
      .input('worker_id', worker_id)
      .input('tip_amount', tip_amount)
      .input('fee_amount', fee_amount)
      .input('total_amount', total)
      .input('fee_percent_applied', fee_percent)
      .input('payment_method', payment_method || 'simulator')
      .input('payment_ref', simRef)
      .query(`INSERT INTO Transactions (company_id, worker_id, tip_amount, fee_amount, total_amount, fee_percent_applied, payment_method, payment_ref)
              OUTPUT INSERTED.*
              VALUES (@company_id, @worker_id, @tip_amount, @fee_amount, @total_amount, @fee_percent_applied, @payment_method, @payment_ref)`);

    await pool.request()
      .input('worker_id', worker_id)
      .input('tip', tip_amount)
      .query('UPDATE Workers SET daily_balance = daily_balance + @tip, total_tips = total_tips + @tip, tip_count = tip_count + 1 WHERE id = @worker_id');

    res.json({
      success: true,
      simulated: true,
      transaction: tx.recordset[0],
      message: 'Payment simulated successfully - no real charge was made',
    });
  } catch (e: any) {
    console.error('Simulator error:', e);
    res.status(500).json({ error: e.message });
  }
});

// Get simulator status
router.get('/status', (_, res) => {
  res.json({ enabled: true, mode: 'simulator', warning: 'This is a test mode. No real charges are made.' });
});

export default router;
