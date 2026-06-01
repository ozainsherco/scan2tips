import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../App';
import ThemeToggle from '../components/ThemeToggle';
import LanguageSelector from '../components/LanguageSelector';

const AdminScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, setUser } = useApp();
  const [tab, setTab] = useState('dashboard');
  const [feePercent, setFeePercent] = useState(7);
  const [stripeEnabled, setStripeEnabled] = useState(false);
  const [workers, setWorkers] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [stats, setStats] = useState({ total_tips: 0, transaction_count: 0, average_tip: 0, total_fees: 0, active_workers: 0 });

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    const demoWorkers = [
      { id: 'w1', name: 'Carlos M.', role: 'Lavado exterior', avatar_color: 'av-1', initials: 'CM', daily_balance: 45.50, total_tips: 320, tip_count: 28 },
      { id: 'w2', name: 'Diana R.', role: 'Detailing', avatar_color: 'av-2', initials: 'DR', daily_balance: 62.00, total_tips: 450, tip_count: 35 },
      { id: 'w3', name: 'Marcos T.', role: 'Secado', avatar_color: 'av-3', initials: 'MT', daily_balance: 28.00, total_tips: 180, tip_count: 15 },
    ];
    setWorkers(demoWorkers);
    setStats({ total_tips: 135.50, transaction_count: 78, average_tip: 5.20, total_fees: 9.49, active_workers: 10 });
    setTransactions([
      { worker: 'Carlos M.', initials: 'CM', av: 'av-1', tip: 5.00, charge: 0.35, method: 'Apple Pay', time: '14:32' },
      { worker: 'Diana R.', initials: 'DR', av: 'av-2', tip: 10.00, charge: 0.70, method: 'Card', time: '14:15' },
      { worker: 'Marcos T.', initials: 'MT', av: 'av-3', tip: 3.00, charge: 0.21, method: 'Google Pay', time: '13:58' },
    ]);
    // Check Stripe status from backend
    fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:4000'}/api/stripe/status`)
      .then(r => r.json()).then(d => setStripeEnabled(d.enabled)).catch(() => {});
  }, [user, navigate]);

  const handleLogout = () => { setUser(null); localStorage.removeItem('scan2tips_user'); navigate('/'); };
  const payWorker = (id: string) => { setWorkers(prev => prev.map(w => w.id === id ? { ...w, daily_balance: 0 } : w)); };
  const payAll = () => { setWorkers(prev => prev.map(w => ({ ...w, daily_balance: 0 }))); };

  const toggleStripe = async () => {
    // In real app, this would call backend to update env/config
    setStripeEnabled(!stripeEnabled);
    alert(`Stripe ${!stripeEnabled ? 'enabled' : 'disabled'}. Restart backend to apply changes.`);
  };

  const tabContent = {
    dashboard: (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.5, color: 'var(--text-muted)', marginBottom: 12 }}>
          {t('today')} — {new Date().toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
          {[
            { label: t('totalTips'), value: `$${stats.total_tips.toFixed(2)}`, sub: `${stats.transaction_count} ${t('transactions')}`, accent: true },
            { label: t('averageTip'), value: `$${stats.average_tip.toFixed(2)}`, sub: 'per tip', accent: false },
            { label: t('platformFee'), value: `$${stats.total_fees.toFixed(2)}`, sub: `${feePercent}% ${t('totalTips')}`, accent: false },
            { label: t('activeWorkers'), value: stats.active_workers.toString(), sub: `active ${t('today')}`, accent: false },
          ].map((s, i) => (
            <motion.div key={i} whileHover={{ y: -3 }} className={`stat-card ${s.accent ? 'accent' : ''}`} style={{ animationDelay: `${i * 0.08}s` }}>
              <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--text-muted)', marginBottom: 6 }}>{s.label}</div>
              <div style={{ fontFamily: "'DM Serif Display', serif", fontSize: 26, lineHeight: 1, marginBottom: 4, color: s.accent ? 'var(--accent)' : 'var(--text)' }}>{s.value}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.sub}</div>
            </motion.div>
          ))}
        </div>
        <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.5, color: 'var(--text-muted)', marginBottom: 12 }}>{t('recentTransactions')}</div>
        {transactions.map((tx, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
            className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 10, padding: '14px 16px' }}>
            <div className={tx.av} style={{ width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: '#fff', flexShrink: 0 }}>{tx.initials}</div>
            <div style={{ flex: 1 }}>
              <strong style={{ fontSize: 14, display: 'block' }}>{tx.worker}</strong>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tx.method} · {tx.time}</span>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontFamily: "'DM Serif Display', serif", fontSize: 18, color: 'var(--accent)', display: 'block' }}>${tx.tip.toFixed(2)}</span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>+${tx.charge.toFixed(2)} fee</span>
            </div>
          </motion.div>
        ))}
      </motion.div>
    ),
    workers: (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.5, color: 'var(--text-muted)', marginBottom: 12 }}>{t('today')} — {t('balance')}</div>
        {workers.map((w, i) => (
          <motion.div key={w.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
            className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 10, padding: '14px 16px' }}>
            <div className={w.avatar_color} style={{ width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 700, color: '#fff', flexShrink: 0 }}>{w.initials}</div>
            <div style={{ flex: 1 }}>
              <strong style={{ fontSize: 14, display: 'block' }}>{w.name}</strong>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{w.role} · {w.tip_count} tips</span>
            </div>
            <div style={{ textAlign: 'right', marginRight: 12 }}>
              <span style={{ fontFamily: "'DM Serif Display', serif", fontSize: 18, color: 'var(--accent)', display: 'block' }}>${w.daily_balance.toFixed(2)}</span>
            </div>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => payWorker(w.id)} disabled={w.daily_balance === 0}
              style={{ fontSize: 12, fontWeight: 600, padding: '6px 14px', borderRadius: 100, border: `1.5px solid ${w.daily_balance === 0 ? 'var(--border)' : 'rgba(0,196,122,0.3)'}`, color: w.daily_balance === 0 ? 'var(--text-muted)' : 'var(--accent)', background: w.daily_balance === 0 ? 'none' : 'rgba(0,196,122,0.05)', cursor: w.daily_balance === 0 ? 'not-allowed' : 'pointer', fontFamily: "'DM Sans', sans-serif", whiteSpace: 'nowrap' }}>
              {w.daily_balance === 0 ? 'Paid' : t('pay')}
            </motion.button>
          </motion.div>
        ))}
        <div style={{ marginTop: 20 }}>
          <motion.button whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }} className="btn-primary" onClick={payAll}>
            💸 {t('payAll')}
          </motion.button>
        </div>
      </motion.div>
    ),
    settings: (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.5, color: 'var(--text-muted)', marginBottom: 12 }}>{t('settings')}</div>

        {/* Stripe Toggle */}
        <motion.div whileHover={{ scale: 1.01 }} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, padding: '16px 18px' }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 500 }}>💳 Stripe Payments</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
              {stripeEnabled ? 'Live payments active — real charges will be processed' : 'Simulator mode — no real charges'}
            </div>
          </div>
          <div className={`toggle ${stripeEnabled ? 'on' : ''}`} onClick={toggleStripe} />
        </motion.div>

        {/* Stripe Status Card */}
        <div className="card" style={{ marginBottom: 16, padding: '14px 18px', background: stripeEnabled ? 'rgba(0,196,122,0.05)' : 'rgba(255,209,102,0.05)', borderColor: stripeEnabled ? 'rgba(0,196,122,0.2)' : 'rgba(255,209,102,0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <span style={{ fontSize: 20 }}>{stripeEnabled ? '✅' : '🧪'}</span>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: stripeEnabled ? 'var(--accent)' : 'var(--accent-warm)' }}>
                {stripeEnabled ? 'Stripe Live Mode' : 'Simulator Mode Active'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {stripeEnabled ? 'Using real payment processing' : 'All transactions are simulated'}
              </div>
            </div>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5, padding: '8px 12px', background: 'var(--surface2)', borderRadius: 8 }}>
            {stripeEnabled
              ? 'To use Stripe: set STRIPE_ENABLED=true and add your STRIPE_SECRET_KEY in the backend .env file. Use test keys (sk_test_...) for development.'
              : 'Simulator mode is perfect for testing. No API keys needed. All tips are recorded but no real money moves.'}
          </div>
        </div>

        <div className="card" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 10, marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{t('feeConfig')}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>{t('feeRange', { min: 7, max: 9 })}</div>
            </div>
            <div style={{ fontFamily: "'DM Serif Display', serif", fontSize: 22, color: 'var(--accent)' }}>{feePercent}%</div>
          </div>
          <input type="range" min={7} max={9} step={0.5} value={feePercent} onChange={e => setFeePercent(parseFloat(e.target.value))} style={{ width: '100%' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
            <span>7% (min)</span><span>9% (max)</span>
          </div>
          <div style={{ background: 'var(--surface2)', borderRadius: 10, padding: '10px 12px', fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>
            Example: tip <strong style={{ color: 'var(--text)' }}>$10.00</strong> → fee <strong style={{ color: 'var(--accent)' }}>${(10 * feePercent / 100).toFixed(2)}</strong> → total <strong style={{ color: 'var(--text)' }}>${(10 + 10 * feePercent / 100).toFixed(2)}</strong>
          </div>
        </div>
        {[
          { label: t('showBalance'), sub: 'Real-time visibility' },
          { label: t('autoPayout'), sub: 'Transfer at end of day' },
          { label: t('customTipEnabled'), sub: 'Customer can enter free amount' },
        ].map((item, i) => (
          <motion.div key={i} whileHover={{ scale: 1.01 }} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, padding: '16px 18px' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{item.label}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>{item.sub}</div>
            </div>
            <div className="toggle on" onClick={(e) => (e.target as HTMLElement).classList.toggle('on')} />
          </motion.div>
        ))}
        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, padding: '16px 18px' }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 500 }}>{t('frequency')}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>{t('daily')} / {t('weekly')}</div>
          </div>
          <select style={{ width: 'auto' }}>
            <option>{t('daily')}</option>
            <option>{t('weekly')}</option>
          </select>
        </div>
      </motion.div>
    ),
  };

  return (
    <div style={{ minHeight: '100vh' }}>
      <div style={{ padding: '28px 24px 20px', background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontFamily: "'DM Serif Display', serif", fontSize: 22,
            background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{t('appName')} Admin</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <LanguageSelector />
            <ThemeToggle />
            <button onClick={handleLogout} style={{
              background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--danger)',
              borderRadius: 8, padding: '6px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer'
            }}>{t('logout')}</button>
          </div>
        </div>
        <div style={{ marginTop: 8, fontSize: 13, color: 'var(--text-muted)' }}>AutoWash Premium</div>
      </div>
      <div style={{ display: 'flex', padding: '16px 24px 0', gap: 4, borderBottom: '1px solid var(--border)', background: 'var(--surface)', overflowX: 'auto' }}>
        {['dashboard', 'workers', 'settings'].map(tName => (
          <button key={tName} className={`tab-btn ${tab === tName ? 'active' : ''}`} onClick={() => setTab(tName)}>
            {t(tName)}
          </button>
        ))}
      </div>
      <div style={{ padding: '20px 24px', overflowY: 'auto' }}>
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
            {tabContent[tab as keyof typeof tabContent]}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
export default AdminScreen;
