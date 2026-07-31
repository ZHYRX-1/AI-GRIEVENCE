import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Mail, Lock, Eye, EyeOff, Smartphone, Loader2, ArrowRight, Zap } from 'lucide-react';
import { useAuthStore } from '../../store';
import toast from 'react-hot-toast';

type LoginMode = 'email' | 'otp' | 'google';

export default function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [mode, setMode] = useState<LoginMode>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState<'citizen' | 'officer' | 'admin'>('citizen');

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 1200));
    // Demo login
    login({
      id: `user-${Date.now()}`,
      name: email.split('@')[0].replace('.', ' ').replace(/\b\w/g, c => c.toUpperCase()),
      email,
      role,
      reputationScore: 87,
      level: 5,
      communityPoints: 1250,
      badges: ['verified_reporter', 'top_contributor'],
      createdAt: new Date().toISOString(),
    }, `demo_token_${Date.now()}`);
    toast.success(`Welcome back! Logged in as ${role}`);
    setLoading(false);
    navigate('/dashboard');
  };

  const handleSendOTP = async () => {
    if (!phone || phone.length < 10) { toast.error('Enter a valid phone number'); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    setOtpSent(true);
    setLoading(false);
    toast.success('OTP sent to ' + phone);
  };

  const handleOTPLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    login({
      id: `user-${Date.now()}`,
      name: 'Citizen User',
      email: `${phone}@phone.local`,
      phone,
      role,
      reputationScore: 72,
      level: 3,
      communityPoints: 840,
      badges: ['verified_reporter'],
      createdAt: new Date().toISOString(),
    }, `demo_token_${Date.now()}`);
    toast.success('Login successful!');
    setLoading(false);
    navigate('/dashboard');
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--gradient-hero)',
      padding: '100px 24px 40px',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* BG Orbs */}
      <div style={{ position: 'absolute', top: '20%', left: '10%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(79,70,229,0.2) 0%, transparent 70%)', filter: 'blur(60px)' }} />
      <div style={{ position: 'absolute', bottom: '20%', right: '10%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 70%)', filter: 'blur(60px)' }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          width: '100%', maxWidth: 440,
          background: 'rgba(255,255,255,0.08)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.15)',
          borderRadius: 24,
          padding: 40,
          boxShadow: '0 32px 80px rgba(0,0,0,0.4)',
        }}
      >
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 16,
            background: 'var(--gradient-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px',
            boxShadow: '0 8px 32px rgba(79,70,229,0.5)',
            fontSize: 28,
          }}>⚡</div>
          <h2 style={{ color: 'white', marginBottom: 4 }}>{t('auth.login_title')}</h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>{t('auth.login_subtitle')}</p>
        </div>

        {/* Role Selector */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24, background: 'rgba(0,0,0,0.2)', borderRadius: 12, padding: 4 }}>
          {(['citizen', 'officer', 'admin'] as const).map(r => (
            <button key={r} onClick={() => setRole(r)} style={{
              flex: 1, padding: '8px 4px', borderRadius: 8, border: 'none',
              background: role === r ? 'var(--gradient-primary)' : 'transparent',
              color: role === r ? 'white' : 'rgba(255,255,255,0.5)',
              fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer',
              textTransform: 'capitalize', letterSpacing: '0.03em',
              transition: 'all 0.2s ease',
            }}>
              {(r as string) === 'department_head' ? 'Dept. Head' : r.charAt(0).toUpperCase() + r.slice(1)}
            </button>
          ))}
        </div>

        {/* Login Mode Tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
          {(['email', 'otp'] as LoginMode[]).map(m => (
            <button key={m} onClick={() => setMode(m)} style={{
              flex: 1, padding: '10px', borderRadius: 10,
              background: mode === m ? 'rgba(79,70,229,0.3)' : 'rgba(255,255,255,0.05)',
              color: mode === m ? 'white' : 'rgba(255,255,255,0.5)',
              fontWeight: 600, cursor: 'pointer', fontSize: '0.875rem',
              border: mode === m ? '1px solid rgba(79,70,229,0.5)' : '1px solid transparent',
              transition: 'all 0.2s ease',
            }}>

              {m === 'email' ? '✉️ Email' : '📱 Phone OTP'}
            </button>
          ))}
        </div>

        {/* Email Login Form */}
        {mode === 'email' && (
          <form onSubmit={handleEmailLogin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.875rem', fontWeight: 600 }}>
                {t('auth.email')}
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }} />
                <input
                  type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  style={{
                    width: '100%', padding: '12px 14px 12px 44px',
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: 12, color: 'white', fontSize: '0.9375rem',
                    outline: 'none', fontFamily: 'var(--font-primary)',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            </div>
            <div className="form-group">
              <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.875rem', fontWeight: 600 }}>
                {t('auth.password')}
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }} />
                <input
                  type={showPassword ? 'text' : 'password'} required value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{
                    width: '100%', padding: '12px 44px 12px 44px',
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: 12, color: 'white', fontSize: '0.9375rem',
                    outline: 'none', fontFamily: 'var(--font-primary)',
                    boxSizing: 'border-box',
                  }}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{
                  position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)',
                }}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Link to="/forgot-password" style={{ fontSize: '0.85rem', color: 'rgba(139,92,246,0.9)' }}>
                {t('auth.forgot_password')}
              </Link>
            </div>
            <motion.button
              type="submit" disabled={loading}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              style={{
                padding: '14px', borderRadius: 12, border: 'none',
                background: 'var(--gradient-primary)', color: 'white',
                fontWeight: 700, fontSize: '1rem', cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                opacity: loading ? 0.8 : 1,
                boxShadow: '0 4px 20px rgba(79,70,229,0.5)',
              }}
            >
              {loading ? <Loader2 size={20} className="animate-spin" /> : <><ArrowRight size={20} /> {t('auth.btn_login')}</>}
            </motion.button>
          </form>
        )}

        {/* OTP Login Form */}
        {mode === 'otp' && (
          <form onSubmit={otpSent ? handleOTPLogin : e => { e.preventDefault(); handleSendOTP(); }}
            style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.875rem', fontWeight: 600 }}>
                {t('auth.phone')}
              </label>
              <div style={{ position: 'relative' }}>
                <Smartphone size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }} />
                <input
                  type="tel" value={phone} onChange={e => setPhone(e.target.value)}
                  placeholder="+91 98765 43210" disabled={otpSent}
                  style={{
                    width: '100%', padding: '12px 14px 12px 44px',
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: 12, color: 'white', fontSize: '0.9375rem',
                    outline: 'none', fontFamily: 'var(--font-primary)', boxSizing: 'border-box',
                    opacity: otpSent ? 0.6 : 1,
                  }}
                />
              </div>
            </div>
            {otpSent && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="form-group">
                <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.875rem', fontWeight: 600 }}>{t('auth.otp')}</label>
                <input
                  type="text" value={otp} onChange={e => setOtp(e.target.value)} placeholder="123456"
                  maxLength={6}
                  style={{
                    width: '100%', padding: '12px 14px',
                    background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(79,70,229,0.5)',
                    borderRadius: 12, color: 'white', fontSize: '1.5rem',
                    outline: 'none', fontFamily: 'var(--font-display)', textAlign: 'center',
                    letterSpacing: '0.3em', boxSizing: 'border-box',
                  }}
                />
                <p style={{ textAlign: 'center', fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', marginTop: 8 }}>
                  {t('auth.otp_sent')} • <button type="button" onClick={() => { setOtpSent(false); setOtp(''); }} style={{ background: 'none', border: 'none', color: 'rgba(139,92,246,0.9)', cursor: 'pointer', fontSize: '0.8rem' }}>{t('auth.otp_resend')}</button>
                </p>
              </motion.div>
            )}
            <motion.button type="submit" disabled={loading}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              style={{
                padding: '14px', borderRadius: 12, border: 'none',
                background: 'var(--gradient-primary)', color: 'white',
                fontWeight: 700, fontSize: '1rem', cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                boxShadow: '0 4px 20px rgba(79,70,229,0.5)',
              }}>
              {loading ? <Loader2 size={20} className="animate-spin" /> :
                otpSent ? <>{t('auth.btn_login')}</> : <>{t('auth.btn_otp')}</>}
            </motion.button>
          </form>
        )}

        {/* Google */}
        <div style={{ marginTop: 16 }}>
          <button
            onClick={async () => {
              setLoading(true);
              await new Promise(r => setTimeout(r, 800));
              login({ id: 'google-user', name: 'Google User', email: 'user@gmail.com', role, reputationScore: 60, level: 2, communityPoints: 500, badges: [], createdAt: new Date().toISOString() }, 'google_token');
              toast.success('Signed in with Google!');
              setLoading(false);
              navigate('/dashboard');
            }}
            style={{
              width: '100%', padding: '12px', borderRadius: 12,
              background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)',
              color: 'white', fontWeight: 600, cursor: 'pointer', fontSize: '0.9375rem',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              transition: 'background 0.2s',
              fontFamily: 'var(--font-primary)',
            }}>
            <span style={{ fontSize: '1.1rem' }}>🔵</span> {t('auth.btn_google')}
          </button>
        </div>

        <p style={{ textAlign: 'center', marginTop: 24, color: 'rgba(255,255,255,0.5)', fontSize: '0.875rem' }}>
          {t('auth.no_account')}{' '}
          <Link to="/register" style={{ color: 'rgba(139,92,246,0.9)', fontWeight: 600 }}>
            {t('auth.btn_register')}
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
