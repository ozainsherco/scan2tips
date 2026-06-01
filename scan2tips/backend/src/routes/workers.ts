import { Router } from 'express';
import { pool } from '../db';
const router = Router();

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.request().input('id', req.params.id)
      .query('SELECT id, name, role, avatar_color, initials, daily_balance, total_tips, tip_count FROM Workers WHERE id = @id');
    res.json(result.recordset[0] || null);
  } catch (e) { res.status(500).json({ error: e }); }
});

router.get('/:id/tips', async (req, res) => {
  try {
    const result = await pool.request().input('id', req.params.id)
      .query('SELECT tip_amount, fee_amount, total_amount, payment_method, status, created_at FROM Transactions WHERE worker_id = @id ORDER BY created_at DESC');
    res.json(result.recordset);
  } catch (e) { res.status(500).json({ error: e }); }
});

export default router;
