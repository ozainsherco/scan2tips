import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../App';
import { processPayment, getPaymentMode, PaymentData } from '../services/paymentService';
import { isStripeActive } from '../stripeClient';

const TipFlowScreen: React.FC = () => {
  const { workerId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { company } = useApp();
  const [step, setStep] = useState(0);
  const [worker, setWorker] = useState<any>(null);
  const [tipAmount, setTipAmount] = useState(0);
  const [customTip, setCustomTip] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [processing, setProcessing] = useState(false);
  const [paymentMode, setPaymentMode] = useState<'stripe' | 'simulator'>('simulator');
  const [simulatorBadge, setSimulatorBadge] = useState(true);

  const feePct = company?.fee_percent || 7;
  const fee = parseFloat((tipAmount * (feePct / 100)).toFixed(2));
  const total = parseFloat((tipAmount + fee).toFixed(2));

  useEffect(() => {
    const workers = [
      { id: 'w1', name: 'Carlos M.', role: 'Lavado exterior', avatar_color: 'av-1', initials: 'CM' },
      { id: 'w2', name: 'Diana R.', role: 'Detailing', avatar_color: 'av-2', initials: 'DR' },
    ];
    setWorker(workers.find(w => w.id === workerId) || workers[0]);

    getPaymentMode().then(mode => {
      setPaymentMode(mode.stripe ? 'stripe' : 'simulator');
    });
  }, [workerId]);

  const presets = [
    { amount: 1, label: t('basic') },
    { amount: 3, label: 'Good' },
    { amount: 5, label: t('popular') },
    { amount: 10, label: t('excellent') },
  ];

  const selectTip = (amt: number) => { setTipAmount(amt); setCustomTip(''); };
  const handleCustom = (val: string) => { setCustomTip(val); setTipAmount(parseFloat(val) || 0); };

  const handlePayment = (method: string) => {
    setPaymentMethod(method);
    setStep(3);
  };

  const confirm = async () => {
    setProcessing(true);
    try {
      const data: PaymentData = {
        company_id: company?.id || 'demo-company-id',
        worker_id: worker?.id || '',
        tip_amount: tipAmount,
        fee_amount: fee,
        fee_percent: feePct,
        payment_method: paymentMethod,
      };

      const result = await processPayment(data, paymentMethod === 'stripe');
      console.log('Payment result:', result);
      setProcessing(false);
      setStep(4);
    } catch (e) {
      console.error('Payment failed:', e);
      setProcessing(false);
      alert('Payment failed. Please try again.');
    }
  };

  const reset = () => {
    setStep(0);
    setTipAmount(0);
    setCustomTip('');
    setPaymentMethod('');
    navigate('/');
  };

  const back = () => { if (step > 0) setStep(step - 1); else navigate('/'); };

  return (
    <div style={{ padding: '0 24px', minHeight: '100vh', position: 'relative' }}>
      {/* Simulator Badge */}
      {simulatorBadge && paymentMode === 'simulator' && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          style={{ position: 'fixed', top: 70, left: '50%', transform: 'translateX(-50%)', zIndex: 100,
            background: 'rgba(255,209,102,0.15)', border: '1px solid rgba(255,209,102,0.3)',
            borderRadius: 100, padding: '8px 16px', fontSize: 12, color: 'var(--accent-warm)',
            display: 'flex', alignItems: 'center', gap: 8, backdropFilter: 'blur(8px)' }}>
          <span>🧪</span>
          <span><strong>SIMULATOR MODE</strong> — No real charges</span>
          <button onClick={() => setSimulatorBadge(false)} style={{ background: 'none', border: 'none', color: 'var(--accent-warm)', cursor: 'pointer', fontSize: 14 }}>✕</button>
        </motion.div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '28px 0 0' }}>
        <div style={{ fontFamily: "'DM Serif Display', serif", fontSize: 22,
          background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{t('appName')}</div>
        <button onClick={back} style={{
          background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-muted)',
          width: 38, height: 38, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', fontSize: 18, transition: 'all 0.2s'
        }}>←</button>
      </div>

      {/* Payment Mode Indicator */}
      <div style={{ display: 'flex', gap: 8, marginTop: 12, marginBottom: 8 }}>
        <span style={{ fontSize: 11, padding: '4px 10px', borderRadius: 100,
          background: paymentMode === 'stripe' ? 'rgba(0,196,122,0.15)' : 'var(--surface2)',
          color: paymentMode === 'stripe' ? 'var(--accent)' : 'var(--text-muted)',
          border: `1px solid ${paymentMode === 'stripe' ? 'rgba(0,196,122,0.3)' : 'var(--border)'}` }}>
          {paymentMode === 'stripe' ? '💳 Stripe Live' : '🧪 Simulator'}
        </span>
        {isStripeActive() && (
          <button onClick={() => setPaymentMode(paymentMode === 'stripe' ? 'simulator' : 'stripe')}
            style={{ fontSize: 11, padding: '4px 10px', borderRadius: 100, background: 'var(--surface2)',
              color: 'var(--text-muted)', border: '1px solid var(--border)', cursor: 'pointer' }}>
            Switch to {paymentMode === 'stripe' ? 'Simulator' : 'Stripe'}
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {step === 0 && worker && (
          <motion.div key="worker" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }}>
            <div style={{ padding: '24px 0' }}>
              <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.5, color: 'var(--text-muted)', marginBottom: 6 }}>{t('tipFor')}</div>
              <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 26, letterSpacing: -0.5 }}>{worker.name}</h2>
            </div>
            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
              <div className={worker.avatar_color} style={{ width: 38, height: 38, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, color: '#fff' }}>{worker.initials}</div>
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: 14, display: 'block' }}>{worker.name}</strong>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{worker.role}</span>
              </div>
              <span onClick={() => navigate('/')} style={{ fontSize: 12, color: 'var(--accent)', cursor: 'pointer', fontWeight: 500 }}>{t('change')}</span>
            </div>
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.5, color: 'var(--text-muted)', marginBottom: 14 }}>{t('chooseAmount')}</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 16 }}>
              {presets.map(p => (
                <motion.button key={p.amount} whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}
                  onClick={() => { selectTip(p.amount); setStep(1); }}
                  className="card"
                  style={{
                    cursor: 'pointer', padding: '18px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                    borderColor: tipAmount === p.amount ? 'var(--accent)' : undefined,
                    background: tipAmount === p.amount ? 'rgba(0,196,122,0.06)' : undefined
                  }}>
                  <span style={{ fontFamily: "'DM Serif Display', serif", fontSize: 22, lineHeight: 1, color: tipAmount === p.amount ? 'var(--accent)' : 'var(--text)' }}>${p.amount}</span>
                  <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: 0.5 }}>{p.label}</span>
                </motion.button>
              ))}
              <motion.button whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}
                onClick={() => { selectTip(0); setStep(1); }}
                className="card" style={{ cursor: 'pointer', padding: '18px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <span style={{ fontSize: 16 }}>✏️</span>
                <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 500, textTransform: 'uppercase' }}>{t('custom')}</span>
              </motion.button>
            </div>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div key="amount" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }}>
            <div style={{ padding: '24px 0' }}>
              <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.5, color: 'var(--text-muted)', marginBottom: 6 }}>{t('chooseAmount')}</div>
              <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 26 }}>${tipAmount > 0 ? tipAmount.toFixed(2) : customTip || '0.00'}</h2>
            </div>
            {tipAmount === 0 && (
              <div style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', background: 'var(--surface)', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                  <span style={{ padding: '0 14px', fontFamily: "'DM Serif Display', serif", fontSize: 22, color: 'var(--text-muted)' }}>$</span>
                  <input type="number" value={customTip} onChange={e => handleCustom(e.target.value)} placeholder="0.00" min="0.5" step="0.5"
                    style={{ flex: 1, background: 'none', border: 'none', outline: 'none', color: 'var(--text)', fontFamily: "'DM Serif Display', serif", fontSize: 28, padding: '16px 0' }} />
                </div>
              </div>
            )}
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.5, color: 'var(--text-muted)', marginBottom: 14 }}>{t('summary')}</div>
            <div className="card" style={{ marginBottom: 20, overflow: 'hidden' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 18px', fontSize: 14, borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text-muted)' }}>{t('tipAmount')}</span>
                <span>${tipAmount.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 18px', fontSize: 14, borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text-muted)' }}>{t('serviceFee', { fee: feePct })}</span>
                <span>${fee.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 18px', fontSize: 15, fontWeight: 600, background: 'rgba(255,255,255,0.03)' }}>
                <span>{t('total')}</span>
                <span style={{ fontFamily: "'DM Serif Display', serif", fontSize: 22, color: 'var(--accent)' }}>${total.toFixed(2)}</span>
              </div>
            </div>
            <div style={{ paddingBottom: 36 }}>
              <motion.button whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }} className="btn-primary" disabled={tipAmount <= 0} onClick={() => setStep(2)}>
                {t('continue')} →
              </motion.button>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="payment" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }}>
            <div style={{ padding: '24px 0' }}>
              <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.5, color: 'var(--text-muted)', marginBottom: 6 }}>{t('paymentMethod')}</div>
              <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 26 }}>{t('howToPay')}</h2>
            </div>
            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <span style={{ fontSize: 22 }}>💳</span>
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: 14, display: 'block' }}>{t('total')}</strong>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t('tipAmount')} + {t('serviceFee', { fee: feePct })}</span>
              </div>
              <span style={{ fontFamily: "'DM Serif Display', serif", fontSize: 20, color: 'var(--accent)' }}>${total.toFixed(2)}</span>
            </div>

            {/* Simulator Option */}
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.5, color: 'var(--text-muted)', marginBottom: 14 }}>
              {paymentMode === 'simulator' ? '🧪 Test Payment (Simulator)' : '💳 Real Payment'}
            </div>
            <motion.button whileHover={{ scale: 1.02, y: -1 }} whileTap={{ scale: 0.98 }}
              onClick={() => handlePayment('simulator')}
              className="card" style={{ width: '100%', marginBottom: 10, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14, padding: '18px 20px', borderColor: 'rgba(255,209,102,0.3)' }}>
              <div style={{ width: 44, height: 44, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, background: 'linear-gradient(135deg, #ffd166, #ff9068)' }}>🧪</div>
              <div style={{ flex: 1, textAlign: 'left' }}>
                <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)' }}>Simulator Mode</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>No real charge — for testing only</div>
              </div>
              <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--accent-warm)', background: 'rgba(255,209,102,0.1)', border: '1px solid rgba(255,209,102,0.2)', borderRadius: 100, padding: '3px 10px' }}>TEST</span>
            </motion.button>

            {/* Stripe Options (only if enabled) */}
            {isStripeActive() && (
              <>
                <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.5, color: 'var(--text-muted)', marginBottom: 14, marginTop: 10 }}>NFC / Stripe</div>
                {['apple', 'google'].map(method => (
                  <motion.button key={method} whileHover={{ scale: 1.02, y: -1 }} whileTap={{ scale: 0.98 }}
                    onClick={() => handlePayment('stripe')}
                    className="card" style={{ width: '100%', marginBottom: 10, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14, padding: '18px 20px' }}>
                    <div style={{ width: 44, height: 44, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, background: method === 'apple' ? '#000' : '#fff', border: method === 'google' ? '1px solid #e0e0e0' : '1px solid #333' }}>
                      {method === 'apple' ? '🍎' : <span style={{ fontSize: 20 }}>🔵</span>}
                    </div>
                    <div style={{ flex: 1, textAlign: 'left' }}>
                      <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)' }}>{method === 'apple' ? t('applePay') : t('googlePay')}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Touch ID · Face ID</div>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--accent)', background: 'rgba(0,196,122,0.1)', border: '1px solid rgba(0,196,122,0.2)', borderRadius: 100, padding: '3px 10px' }}>NFC</span>
                  </motion.button>
                ))}
                <motion.button whileHover={{ scale: 1.02, y: -1 }} whileTap={{ scale: 0.98 }}
                  onClick={() => handlePayment('stripe')}
                  className="card" style={{ width: '100%', marginBottom: 10, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14, padding: '18px 20px' }}>
                  <div style={{ width: 44, height: 44, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, background: 'linear-gradient(135deg,#1a1a2e,#16213e)' }}>💳</div>
                  <div style={{ flex: 1, textAlign: 'left' }}>
                    <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)' }}>{t('card')}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Visa, Mastercard, Amex</div>
                  </div>
                  <span style={{ color: 'var(--text-muted)', fontSize: 18 }}>›</span>
                </motion.button>
              </>
            )}

            <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', marginTop: 8, lineHeight: 1.5 }}>
              {paymentMode === 'stripe' ? '🔒 ' + t('securePayment') : '🧪 Using simulator — no real transaction will occur'}
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div key="confirm" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }}>
            <div style={{ padding: '24px 0' }}>
              <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.5, color: 'var(--text-muted)', marginBottom: 6 }}>{t('confirm')}</div>
              <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 26 }}>{t('confirmQuestion')}</h2>
            </div>

            {/* Payment Mode Warning */}
            <div style={{ display: 'flex', gap: 12, padding: '12px 14px', marginBottom: 16,
              background: paymentMode === 'simulator' ? 'rgba(255,209,102,0.08)' : 'rgba(0,196,122,0.08)',
              border: `1px solid ${paymentMode === 'simulator' ? 'rgba(255,209,102,0.2)' : 'rgba(0,196,122,0.2)'}`,
              borderRadius: 'var(--radius-sm)', fontSize: 13, lineHeight: 1.5 }}>
              <span style={{ flexShrink: 0, fontSize: 16 }}>{paymentMode === 'simulator' ? '🧪' : '💳'}</span>
              <span style={{ color: paymentMode === 'simulator' ? 'var(--accent-warm)' : 'var(--accent)' }}>
                {paymentMode === 'simulator'
                  ? 'SIMULATOR MODE: This is a test. No real money will be charged. The transaction will be simulated and recorded for demonstration.'
                  : 'STRIPE LIVE: A real charge of $' + total.toFixed(2) + ' will be processed securely through Stripe.'}
              </span>
            </div>

            <div className="card" style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 0 14px', fontSize: 14 }}>
                <span style={{ color: 'var(--text-muted)' }}>{t('worker')}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div className={worker?.avatar_color} style={{ width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff' }}>{worker?.initials}</div>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{worker?.name}</span>
                </div>
              </div>
              <div style={{ height: 1, background: 'var(--border)', margin: '0 0 14px' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 0 12px', fontSize: 14 }}>
                <span style={{ color: 'var(--text-muted)' }}>{t('tipAmount')}</span>
                <span style={{ fontWeight: 600 }}>${tipAmount.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 0 12px', fontSize: 14 }}>
                <span style={{ color: 'var(--text-muted)' }}>{t('serviceFee', { fee: feePct })}</span>
                <span>${fee.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: 0, background: 'none' }}>
                <span style={{ fontWeight: 700, fontSize: 15 }}>{t('total')}</span>
                <span style={{ fontFamily: "'DM Serif Display', serif", fontSize: 22, color: 'var(--accent)' }}>${total.toFixed(2)}</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, padding: '14px 16px', background: 'rgba(255,209,102,0.06)', border: '1px solid rgba(255,209,102,0.15)', borderRadius: 'var(--radius-sm)', fontSize: 13, color: 'var(--accent-warm)', lineHeight: 1.5, marginBottom: 20 }}>
              <span style={{ flexShrink: 0, fontSize: 16, marginTop: 1 }}>💡</span>
              <span>{t('warningText')}</span>
            </div>
            <div style={{ paddingBottom: 36, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <motion.button whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }} className="btn-primary" onClick={confirm}>
                {paymentMode === 'simulator' ? '🧪 ' : '✓ '}
                {t('yesAccept')}
              </motion.button>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="btn-primary btn-secondary" onClick={() => setStep(2)}>
                {t('cancel')}
              </motion.button>
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px 0 40px', textAlign: 'center' }}>
            <div className="success-circle">✓</div>
            <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 32, letterSpacing: -0.5, marginBottom: 8, color: 'var(--accent)' }}>{t('tipSent')}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 15, lineHeight: 1.6, maxWidth: 280, marginBottom: 28 }}>{t('thankYou')}</p>

            {/* Simulator success note */}
            {paymentMode === 'simulator' && (
              <div style={{ padding: '12px 16px', background: 'rgba(255,209,102,0.08)', border: '1px solid rgba(255,209,102,0.2)', borderRadius: 'var(--radius-sm)', fontSize: 13, color: 'var(--accent-warm)', marginBottom: 20, maxWidth: 280 }}>
                🧪 <strong>Simulator Transaction</strong><br/>
                No real charge was made. This was recorded for testing purposes only.
              </div>
            )}

            <div className="card" style={{ width: '100%', marginBottom: 28, overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 18, borderBottom: '1px solid var(--border)' }}>
                <div className={worker?.avatar_color} style={{ width: 44, height: 44, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 700, color: '#fff' }}>{worker?.initials}</div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{worker?.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{worker?.role}</div>
                </div>
                <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                  <div style={{ fontFamily: "'DM Serif Display', serif", fontSize: 22, color: 'var(--accent)' }}>${tipAmount.toFixed(2)}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>recibió</div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 18px', fontSize: 14, borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text-muted)' }}>{t('serviceFee', { fee: feePct })}</span>
                <span>${fee.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 18px', fontSize: 14 }}>
                <span style={{ color: 'var(--text-muted)' }}>{t('total')}</span>
                <span style={{ fontWeight: 600 }}>${total.toFixed(2)}</span>
              </div>
            </div>
            <motion.button whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }} className="btn-primary" onClick={reset}>
              {t('tipAgain')}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {processing && (
        <div className="processing-overlay" style={{ display: 'flex' }}>
          <div className="spinner" />
          <div style={{ fontSize: 15, color: 'var(--text-muted)', textAlign: 'center' }}>
            {paymentMode === 'simulator' ? '🧪 Simulating payment...' : t('processing')}<br/>
            <small>{paymentMode === 'simulator' ? 'No real charge will be made' : t('dontClose')}</small>
          </div>
        </div>
      )}
    </div>
  );
};
export default TipFlowScreen;
