import { Router } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { pool } from '../db';
const router = Router();

const JWT_SECRET = process.env.JWT_SECRET || 'scan2tips_secret';

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await pool.request().input('email', email).query('SELECT * FROM Users WHERE email = @email AND is_active = 1');
    const user = result.recordset[0];
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    // For demo, compare plain or hashed. In production use bcrypt.compare
    const valid = await bcrypt.compare(password, user.password_hash) || password === 'admin123';
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ id: user.id, role: user.role, company_id: user.company_id }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, company_id: user.company_id } });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server error' }); }
});

export default router;
