import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Mail, Lock, Eye, EyeOff, User, Smartphone, Loader2, ArrowRight, CheckCircle } from 'lucide-react';
import { useAuthStore } from '../../store';
import toast from 'react-hot-toast';

export default function Register() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<'citizen' | 'officer'>('citizen');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) { toast.error('Please agree to terms'); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 1500));
    login({
      id: `user-${Date.now()}`,
      name,
      email,
      phone,
      role,
      reputationScore: 50,
      level: 1,
      communityPoints: 100,
      badges: ['new_member'],
      createdAt: new Date().toISOString(),
    }, `token_${Date.now()}`);
    toast.success('Account created successfully! Welcome to AFRO!');
    setLoading(false);
    navigate('/dashboard');
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--gradient-hero)', padding: '100px 24px 40px',
      position: 'relative', overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', top: '15%', right: '10%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)', filter: 'blur(60px)' }} />
      <div style={{ position: 'absolute', bottom: '15%', left: '10%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(79,70,229,0.15) 0%, transparent 70%)', filter: 'blur(60px)' }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          width: '100%', maxWidth: 480,
          background: 'rgba(255,255,255,0.08)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.15)',
          borderRadius: 24, padding: 40,
          boxShadow: '0 32px 80px rgba(0,0,0,0.4)',
        }}
      >
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: 28, boxShadow: '0 8px 32px rgba(79,70,229,0.5)' }}>⚡</div>
          <h2 style={{ color: 'white', marginBottom: 4 }}>{t('auth.register_title')}</h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>{t('auth.register_subtitle')}</p>
        </div>

        {/* Role Selector */}
        <div style={{ marginBottom: 24 }}>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.875rem', fontWeight: 600, marginBottom: 10, textAlign: 'center' }}>
            {t('auth.i_am')}
          </p>
          <div style={{ display: 'flex', gap: 12 }}>
            {(['citizen', 'officer'] as const).map(r => (
              <motion.button
                key={r} onClick={() => setRole(r)}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                style={{
                  flex: 1, padding: '16px 12px', borderRadius: 12, cursor: 'pointer',
                  background: role === r ? 'rgba(79,70,229,0.3)' : 'rgba(255,255,255,0.05)',
                  border: role === r ? '1px solid rgba(79,70,229,0.5)' : '1px solid rgba(255,255,255,0.1)',

                  color: role === r ? 'white' : 'rgba(255,255,255,0.5)',
                  fontWeight: 600, fontSize: '0.9rem',
                  textAlign: 'center', transition: 'all 0.2s ease',
                  fontFamily: 'var(--font-primary)',
                }}
              >
                <div style={{ fontSize: '1.5rem', marginBottom: 6 }}>{r === 'citizen' ? '👤' : '🛡️'}</div>
                {r === 'citizen' ? t('auth.role_citizen') : t('auth.role_officer')}
                {role === r && <CheckCircle size={14} style={{ marginLeft: 6, display: 'inline' }} />}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[
            { icon: <User size={18} />, label: t('auth.name'), value: name, onChange: setName, type: 'text', placeholder: 'John Doe', required: true },
            { icon: <Mail size={18} />, label: t('auth.email'), value: email, onChange: setEmail, type: 'email', placeholder: 'you@example.com', required: true },
            { icon: <Smartphone size={18} />, label: t('auth.phone'), value: phone, onChange: setPhone, type: 'tel', placeholder: '+91 98765 43210', required: false },
          ].map(field => (
            <div key={field.label} className="form-group">
              <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.8rem', fontWeight: 600 }}>{field.label}</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }}>{field.icon}</span>
                <input type={field.type} required={field.required} value={field.value}
                  onChange={e => field.onChange(e.target.value)} placeholder={field.placeholder}
                  style={{
                    width: '100%', padding: '12px 14px 12px 44px',
                    background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: 12, color: 'white', fontSize: '0.9375rem',
                    outline: 'none', fontFamily: 'var(--font-primary)', boxSizing: 'border-box',
                  }} />
              </div>
            </div>
          ))}

          <div className="form-group">
            <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.8rem', fontWeight: 600 }}>{t('auth.password')}</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }} />
              <input type={showPassword ? 'text' : 'password'} required value={password}
                onChange={e => setPassword(e.target.value)} placeholder="Min 8 characters"
                style={{
                  width: '100%', padding: '12px 44px 12px 44px',
                  background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)',
                  borderRadius: 12, color: 'white', fontSize: '0.9375rem',
                  outline: 'none', fontFamily: 'var(--font-primary)', boxSizing: 'border-box',
                }} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} style={{
                position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)',
              }}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {/* Password strength */}
            {password && (
              <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
                {[1, 2, 3, 4].map(i => (
                  <div key={i} style={{
                    flex: 1, height: 3, borderRadius: 2,
                    background: password.length >= i * 2 ?
                      (password.length < 6 ? '#ef4444' : password.length < 8 ? '#f59e0b' : '#10b981') :
                      'rgba(255,255,255,0.1)',
                  }} />
                ))}
              </div>
            )}
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)}
              style={{ width: 16, height: 16, accentColor: '#4f46e5' }} />
            <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>
              I agree to the <a href="#" style={{ color: 'rgba(139,92,246,0.9)' }}>Terms of Service</a> and <a href="#" style={{ color: 'rgba(139,92,246,0.9)' }}>Privacy Policy</a>
            </span>
          </label>

          <motion.button type="submit" disabled={loading}
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            style={{
              padding: '14px', borderRadius: 12, border: 'none',
              background: 'var(--gradient-primary)', color: 'white',
              fontWeight: 700, fontSize: '1rem', cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              boxShadow: '0 4px 20px rgba(79,70,229,0.5)',
              marginTop: 8,
            }}>
            {loading ? <Loader2 size={20} className="animate-spin" /> : <><ArrowRight size={20} /> {t('auth.btn_register')}</>}
          </motion.button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, color: 'rgba(255,255,255,0.5)', fontSize: '0.875rem' }}>
          {t('auth.already_account')}{' '}
          <Link to="/login" style={{ color: 'rgba(139,92,246,0.9)', fontWeight: 600 }}>
            {t('auth.btn_login')}
          </Link>
        </p>
      </motion.div>
    </div>
  );
}

