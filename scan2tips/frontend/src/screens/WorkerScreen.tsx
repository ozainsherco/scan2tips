import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useApp } from '../App';
import ThemeToggle from '../components/ThemeToggle';
import LanguageSelector from '../components/LanguageSelector';

const WorkerScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, setUser } = useApp();
  const [balance, setBalance] = useState(45.50);
  const [tips, setTips] = useState<any[]>([]);

  useEffect(() => {
    if (!user || user.role !== 'worker') { navigate('/login'); return; }
    setTips([
      { amount: 5.00, from: 'Customer #4821', time: '14:32', method: 'Apple Pay' },
      { amount: 10.00, from: 'Customer #4820', time: '14:15', method: 'Card' },
      { amount: 3.00, from: 'Customer #4819', time: '13:58', method: 'Google Pay' },
      { amount: 5.00, from: 'Customer #4818', time: '13:42', method: 'Apple Pay' },
    ]);
  }, [user, navigate]);

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('scan2tips_user');
    navigate('/');
  };

  const requestPayout = () => {
    if (balance <= 0) return;
    alert(`Payout request for $${balance.toFixed(2)} sent!`);
    setBalance(0);
  };

  return (
    <div style={{ padding: '0 24px', minHeight: '100vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '28px 0 0' }}>
        <div style={{ fontFamily: "'DM Serif Display', serif", fontSize: 22,
          background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{t('appName')}</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <LanguageSelector />
          <ThemeToggle />
          <button onClick={handleLogout} style={{
            background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--danger)',
            borderRadius: 8, padding: '6px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer'
          }}>{t('logout')}</button>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        style={{ textAlign: 'center', padding: '40px 0 30px' }}>
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg, #667eea, #764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 700, color: '#fff', margin: '0 auto 16px' }}>CM</div>
        <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 24, marginBottom: 4 }}>Carlos M.</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Lavado exterior · AutoWash Premium</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}
        className="card" style={{ textAlign: 'center', marginBottom: 24, background: 'linear-gradient(135deg, rgba(0,196,122,0.1), rgba(124,92,252,0.05))', borderColor: 'rgba(0,196,122,0.2)' }}>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1.5, fontWeight: 600, marginBottom: 8 }}>{t('balance')} {t('today')}</div>
        <div style={{ fontFamily: "'DM Serif Display', serif", fontSize: 42, color: 'var(--accent)', lineHeight: 1 }}>${balance.toFixed(2)}</div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 8 }}>{tips.length} tips received</div>
      </motion.div>

      <motion.button whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }} className="btn-primary" onClick={requestPayout} disabled={balance <= 0} style={{ marginBottom: 24 }}>
        💸 {t('pay')} ({t('daily')})
      </motion.button>

      <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.5, color: 'var(--text-muted)', marginBottom: 12 }}>Recent Tips</div>
      {tips.map((tip, i) => (
        <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.1 }}
          className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, padding: '14px 16px' }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>${tip.amount.toFixed(2)}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tip.from} · {tip.method}</div>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tip.time}</div>
        </motion.div>
      ))}
    </div>
  );
};
export default WorkerScreen;
