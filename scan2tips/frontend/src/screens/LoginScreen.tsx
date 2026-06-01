import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useApp } from '../App';

const LoginScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { setUser } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    // Demo login
    if (email === 'admin@scan2tips.com' && password === 'admin123') {
      const user = { id: '1', name: 'Admin', email, role: 'superadmin', token: 'demo_token' };
      setUser(user);
      localStorage.setItem('scan2tips_user', JSON.stringify(user));
      navigate('/admin');
    } else if (email === 'worker@scan2tips.com' && password === 'worker123') {
      const user = { id: 'w1', name: 'Carlos M.', email, role: 'worker', company_id: 'demo-company-id', token: 'demo_token_w' };
      setUser(user);
      localStorage.setItem('scan2tips_user', JSON.stringify(user));
      navigate('/worker');
    } else {
      setError(t('invalidCredentials'));
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: '0 24px', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 20 }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ fontFamily: "'DM Serif Display', serif", fontSize: 32, marginBottom: 8,
            background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{t('appName')}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>{t('tagline')}</div>
        </div>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6, display: 'block' }}>{t('email')}</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@scan2tips.com" required />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6, display: 'block' }}>{t('password')}</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••" required />
          </div>
          {error && <div style={{ color: 'var(--danger)', fontSize: 13, textAlign: 'center' }}>{error}</div>}
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" className="btn-primary" disabled={loading}>
            {loading ? '...' : t('login')}
          </motion.button>
        </form>

        <div style={{ marginTop: 24, padding: 16, background: 'var(--surface)', borderRadius: 12, border: '1px solid var(--border)' }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8, fontWeight: 600 }}>Demo Credentials:</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>
            Admin: admin@scan2tips.com / admin123<br/>
            Worker: worker@scan2tips.com / worker123
          </div>
        </div>
      </motion.div>
    </div>
  );
};
export default LoginScreen;
