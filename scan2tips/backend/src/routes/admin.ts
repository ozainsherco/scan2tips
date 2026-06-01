import { Router } from 'express';
import { pool } from '../db';
const router = Router();

// Middleware placeholder
const adminAuth = (req: any, res: any, next: any) => {
  // In production verify JWT and role
  next();
};

router.use(adminAuth);

router.get('/stats/:companyId', async (req, res) => {
  try {
    const cid = req.params.companyId;
    const total = await pool.request().input('cid', cid).query('SELECT SUM(tip_amount) as total, COUNT(*) as cnt FROM Transactions WHERE company_id = @cid');
    const avg = await pool.request().input('cid', cid).query('SELECT AVG(tip_amount) as avg FROM Transactions WHERE company_id = @cid');
    const fees = await pool.request().input('cid', cid).query('SELECT SUM(fee_amount) as fees FROM Transactions WHERE company_id = @cid');
    const workers = await pool.request().input('cid', cid).query('SELECT COUNT(*) as wc FROM Workers WHERE company_id = @cid AND is_active = 1');
    res.json({
      total_tips: total.recordset[0].total || 0,
      transaction_count: total.recordset[0].cnt || 0,
      average_tip: avg.recordset[0].avg || 0,
      total_fees: fees.recordset[0].fees || 0,
      active_workers: workers.recordset[0].wc || 0,
    });
  } catch (e) { res.status(500).json({ error: e }); }
});

router.get('/transactions/:companyId', async (req, res) => {
  try {
    const result = await pool.request().input('cid', req.params.companyId)
      .query('SELECT t.*, w.name as worker_name FROM Transactions t JOIN Workers w ON t.worker_id = w.id WHERE t.company_id = @cid ORDER BY t.created_at DESC');
    res.json(result.recordset);
  } catch (e) { res.status(500).json({ error: e }); }
});

router.post('/workers', async (req, res) => {
  try {
    const { company_id, name, role, avatar_color, initials } = req.body;
    const result = await pool.request()
      .input('company_id', company_id).input('name', name).input('role', role)
      .input('avatar_color', avatar_color).input('initials', initials)
      .query('INSERT INTO Workers (company_id, name, role, avatar_color, initials) OUTPUT INSERTED.* VALUES (@company_id, @name, @role, @avatar_color, @initials)');
    res.json(result.recordset[0]);
  } catch (e) { res.status(500).json({ error: e }); }
});

router.put('/workers/:id', async (req, res) => {
  try {
    const { name, role, is_active } = req.body;
    await pool.request().input('id', req.params.id).input('name', name).input('role', role).input('is_active', is_active)
      .query('UPDATE Workers SET name = @name, role = @role, is_active = @is_active, updated_at = GETDATE() WHERE id = @id');
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e }); }
});

router.put('/companies/:id/fee', async (req, res) => {
  try {
    const { fee_percent } = req.body;
    await pool.request().input('id', req.params.id).input('fee', fee_percent)
      .query('UPDATE Companies SET fee_percent = @fee, updated_at = GETDATE() WHERE id = @id');
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e }); }
});

router.post('/payout', async (req, res) => {
  try {
    const { worker_id, amount, method } = req.body;
    const result = await pool.request()
      .input('worker_id', worker_id).input('amount', amount).input('method', method)
      .query('INSERT INTO Payouts (worker_id, amount, method) OUTPUT INSERTED.* VALUES (@worker_id, @amount, @method)');
    await pool.request().input('worker_id', worker_id).input('amount', amount)
      .query('UPDATE Workers SET daily_balance = daily_balance - @amount WHERE id = @worker_id');
    res.json(result.recordset[0]);
  } catch (e) { res.status(500).json({ error: e }); }
});

export default router;
