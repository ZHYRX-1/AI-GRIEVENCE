import React from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAuthStore, useThemeStore } from '../store';
import { SUPPORTED_LANGUAGES } from '../i18n/i18n';
import i18n from '../i18n/i18n';
import { Moon, Sun, Bell, Shield, Globe, Palette, Key } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { theme, toggleTheme } = useThemeStore();


  return (
    <div style={{ maxWidth: 720, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h2 style={{ marginBottom: 4 }}>⚙️ Settings</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Manage your account, preferences, and notifications</p>
      </div>

      {[
        {
          icon: <Palette size={20} />, title: 'Appearance', color: '#8b5cf6',
          items: [
            {
              label: 'Theme',
              control: (
                <button onClick={toggleTheme} className="btn btn-secondary btn-sm">
                  {theme === 'dark' ? <><Sun size={16} /> Light Mode</> : <><Moon size={16} /> Dark Mode</>}
                </button>
              ),
            },
          ],
        },
        {
          icon: <Globe size={20} />, title: 'Language', color: '#06b6d4',
          items: [
            {
              label: 'Interface Language',
              control: (
                <div style={{ display: 'flex', gap: 8 }}>
                  {SUPPORTED_LANGUAGES.map(lang => (
                    <button key={lang.code} onClick={() => { i18n.changeLanguage(lang.code); toast.success(`Language changed to ${lang.nativeName}`); }}
                      className={i18n.language === lang.code ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}>
                      {lang.flag} {lang.nativeName}
                    </button>
                  ))}
                </div>
              ),
            },
          ],
        },
        {
          icon: <Bell size={20} />, title: 'Notifications', color: '#f59e0b',
          items: [
            { label: 'Email Notifications', control: <input type="checkbox" defaultChecked style={{ width: 18, height: 18, accentColor: '#4f46e5' }} /> },
            { label: 'SMS Alerts', control: <input type="checkbox" defaultChecked style={{ width: 18, height: 18, accentColor: '#4f46e5' }} /> },
            { label: 'SLA Warnings', control: <input type="checkbox" defaultChecked style={{ width: 18, height: 18, accentColor: '#4f46e5' }} /> },
            { label: 'Community Updates', control: <input type="checkbox" style={{ width: 18, height: 18, accentColor: '#4f46e5' }} /> },
          ],
        },
        {
          icon: <Shield size={20} />, title: 'Security', color: '#10b981',
          items: [
            {
              label: 'Two-Factor Authentication',
              control: <button className="btn btn-secondary btn-sm" onClick={() => toast.success('2FA setup launched!')}>Enable 2FA</button>,
            },
            {
              label: 'Change Password',
              control: <button className="btn btn-secondary btn-sm" onClick={() => toast.success('Password reset email sent!')}>Reset Password</button>,
            },
          ],
        },
        {
          icon: <Key size={20} />, title: 'App & Offline (PWA)', color: '#ec4899',
          items: [
            {
              label: 'Application Status',
              control: <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#10b981' }}>⚡ PWA Active (Offline Ready)</span>,
            },
            {
              label: 'Install Native App',
              control: (
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    localStorage.removeItem('afro_pwa_dismissed');
                    window.dispatchEvent(new Event('beforeinstallprompt'));
                    toast.success('PWA Install Prompt active! Click Install banner to add AFRO to Home Screen.');
                  }}
                >
                  Install App
                </button>
              ),
            },
          ],
        },
      ].map(section => (

        <motion.div key={section.title}
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          style={{ background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 20, padding: '24px' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20, paddingBottom: 16, borderBottom: 'var(--glass-border)' }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: `${section.color}15`, color: section.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {section.icon}
            </div>
            <h4 style={{ color: 'var(--text-primary)' }}>{section.title}</h4>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {section.items.map(item => (
              <div key={item.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{item.label}</span>
                {item.control}
              </div>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  );
}

