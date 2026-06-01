import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useApp } from '../App';
import ThemeToggle from '../components/ThemeToggle';
import LanguageSelector from '../components/LanguageSelector';

const API = process.env.REACT_APP_API_URL || 'http://localhost:4000';

const HomeScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { company, setCompany } = useApp();
  const [workers, setWorkers] = useState<any[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // For demo, use a hardcoded company ID. In production, read from QR param
  const companyId = 'demo-company-id';

  useEffect(() => {
    // In real app: fetch from /api/companies/public/:id
    // Here we simulate with local data matching the SQL seed
    const demoCompany = {
      id: companyId, name: 'AutoWash Premium', type: 'Autolavado · Miami, FL',
      fee_percent: 7, fee_min: 7, fee_max: 9, theme: 'dark'
    };
    setCompany(demoCompany);
    const demoWorkers = [
      { id: 'w1', name: 'Carlos M.', role: 'Lavado exterior', avatar_color: 'av-1', initials: 'CM', daily_balance: 0 },
      { id: 'w2', name: 'Diana R.', role: 'Detailing', avatar_color: 'av-2', initials: 'DR', daily_balance: 0 },
      { id: 'w3', name: 'Marcos T.', role: 'Secado y abrillantado', avatar_color: 'av-3', initials: 'MT', daily_balance: 0 },
      { id: 'w4', name: 'Sofia V.', role: 'Interior & limpieza', avatar_color: 'av-4', initials: 'SV', daily_balance: 0 },
      { id: 'w5', name: 'Jose L.', role: 'Lavado interior', avatar_color: 'av-5', initials: 'JL', daily_balance: 0 },
      { id: 'w6', name: 'Ana P.', role: 'Caja y atencion', avatar_color: 'av-6', initials: 'AP', daily_balance: 0 },
      { id: 'w7', name: 'Raul G.', role: 'Detailing premium', avatar_color: 'av-7', initials: 'RG', daily_balance: 0 },
      { id: 'w8', name: 'Laura S.', role: 'Encerado y pulido', avatar_color: 'av-8', initials: 'LS', daily_balance: 0 },
      { id: 'w9', name: 'Pedro H.', role: 'Aspirado', avatar_color: 'av-9', initials: 'PH', daily_balance: 0 },
      { id: 'w10', name: 'Valeria K.', role: 'Recepcion', avatar_color: 'av-10', initials: 'VK', daily_balance: 0 },
    ];
    setWorkers(demoWorkers);
    setLoading(false);
  }, [setCompany]);

  const handleContinue = () => {
    if (selected) navigate(`/tip/${selected}`);
  };

  return (
    <div style={{ padding: '0 24px', animation: 'fadeIn 0.5s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '28px 0 0' }}>
        <div style={{ fontFamily: "'DM Serif Display', serif", fontSize: 22, letterSpacing: -0.5,
          background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          {t('appName')}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <LanguageSelector />
          <ThemeToggle />
        </div>
      </div>

      <div style={{ padding: '36px 0 24px', textAlign: 'center' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(0,196,122,0.1)',
            border: '1px solid rgba(0,196,122,0.2)', borderRadius: 100, padding: '6px 14px',
            fontSize: 12, fontWeight: 500, color: 'var(--accent)', marginBottom: 20 }}
        >
          ✦ {t('noCash')}
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          style={{ fontFamily: "'DM Serif Display', serif", fontSize: 34, lineHeight: 1.15, letterSpacing: -1, marginBottom: 10 }}
        >
          {t('heroTitle').split(' ').slice(0, -1).join(' ')} <span style={{
            background: 'linear-gradient(135deg, var(--accent) 0%, var(--accent2) 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
          }}>{t('heroTitle').split(' ').pop()}</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          style={{ color: 'var(--text-muted)', fontSize: 15, lineHeight: 1.6, fontWeight: 300, maxWidth: 300, margin: '0 auto' }}
        >
          {t('heroSubtitle')}
        </motion.p>
      </div>

      {company && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.35 }}
          className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}
        >
          <div style={{ width: 52, height: 52, background: 'linear-gradient(135deg, rgba(0,196,122,0.15), rgba(124,92,252,0.15))',
            borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>🚗</div>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 3 }}>{company.name}</h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{company.type}</p>
          </div>
        </motion.div>
      )}

      <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.5, color: 'var(--text-muted)', marginBottom: 14 }}>
        {t('selectWorker')}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 32 }}>
        {workers.map((w, i) => (
          <motion.div
            key={w.id}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.4 + i * 0.05, type: 'spring', stiffness: 300, damping: 24 }}
            whileHover={{ scale: 1.03, y: -3 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setSelected(w.id)}
            className="card"
            style={{
              cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
              padding: 16, position: 'relative', overflow: 'hidden',
              borderColor: selected === w.id ? 'var(--accent)' : undefined,
              background: selected === w.id ? 'rgba(0,196,122,0.05)' : undefined,
            }}
          >
            {selected === w.id && (
              <div style={{ position: 'absolute', top: 10, right: 10, width: 22, height: 22, background: 'var(--accent)',
                borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#fff' }}>✓</div>
            )}
            <div className={w.avatar_color} style={{
              width: 52, height: 52, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 22, fontWeight: 700, color: '#fff', position: 'relative'
            }}>
              {w.initials}
              <div style={{ position: 'absolute', bottom: 1, right: 1, width: 12, height: 12, background: 'var(--accent)', borderRadius: '50%', border: '2px solid var(--surface)' }} />
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, textAlign: 'center', lineHeight: 1.2 }}>{w.name}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center' }}>{w.role}</div>
            {w.daily_balance > 0 && (
              <div style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600, background: 'rgba(0,196,122,0.1)', borderRadius: 100, padding: '2px 8px' }}>
                ${w.daily_balance.toFixed(2)} {t('today')}
              </div>
            )}
          </motion.div>
        ))}
      </div>

      <div style={{ paddingBottom: 36 }}>
        <motion.button
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
          className="btn-primary"
          disabled={!selected}
          onClick={handleContinue}
        >
          {t('continue')} →
        </motion.button>
      </div>
    </div>
  );
};
export default HomeScreen;
