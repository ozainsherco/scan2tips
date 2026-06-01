import { Router } from 'express';
import { pool } from '../db';
const router = Router();

router.get('/public/:id', async (req, res) => {
  try {
    const result = await pool.request().input('id', req.params.id)
      .query('SELECT id, name, type, address, city, fee_percent, fee_min, fee_max, theme, logo_url FROM Companies WHERE id = @id AND is_active = 1');
    if (!result.recordset[0]) return res.status(404).json({ error: 'Not found' });
    res.json(result.recordset[0]);
  } catch (e) { res.status(500).json({ error: e }); }
});

router.get('/public/:id/presets', async (req, res) => {
  try {
    const result = await pool.request().input('id', req.params.id)
      .query('SELECT amount, label_en, label_es, sort_order FROM TipPresets WHERE company_id = @id AND is_active = 1 ORDER BY sort_order');
    res.json(result.recordset);
  } catch (e) { res.status(500).json({ error: e }); }
});

router.get('/public/:id/workers', async (req, res) => {
  try {
    const result = await pool.request().input('id', req.params.id)
      .query('SELECT id, name, role, avatar_color, initials, daily_balance, total_tips, tip_count FROM Workers WHERE company_id = @id AND is_active = 1 ORDER BY name');
    res.json(result.recordset);
  } catch (e) { res.status(500).json({ error: e }); }
});

export default router;
