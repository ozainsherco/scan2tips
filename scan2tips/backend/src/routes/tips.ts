import { Router } from 'express';
import { pool } from '../db';
const router = Router();

router.post('/', async (req, res) => {
  try {
    const { company_id, worker_id, tip_amount, payment_method, fee_percent } = req.body;
    const tip = parseFloat(tip_amount);
    const feePct = parseFloat(fee_percent || 7);
    const fee = parseFloat((tip * (feePct / 100)).toFixed(2));
    const total = parseFloat((tip + fee).toFixed(2));

    const tx = await pool.request()
      .input('company_id', company_id)
      .input('worker_id', worker_id)
      .input('tip_amount', tip)
      .input('fee_amount', fee)
      .input('total_amount', total)
      .input('fee_percent_applied', feePct)
      .input('payment_method', payment_method || 'card')
      .query(`INSERT INTO Transactions (company_id, worker_id, tip_amount, fee_amount, total_amount, fee_percent_applied, payment_method)
              OUTPUT INSERTED.*
              VALUES (@company_id, @worker_id, @tip_amount, @fee_amount, @total_amount, @fee_percent_applied, @payment_method)`);

    await pool.request()
      .input('worker_id', worker_id)
      .input('tip', tip)
      .query('UPDATE Workers SET daily_balance = daily_balance + @tip, total_tips = total_tips + @tip, tip_count = tip_count + 1 WHERE id = @worker_id');

    res.json({ success: true, transaction: tx.recordset[0] });
  } catch (e) { console.error(e); res.status(500).json({ error: e }); }
});

export default router;
