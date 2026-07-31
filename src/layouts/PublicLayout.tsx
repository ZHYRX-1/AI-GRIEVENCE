import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Outlet } from 'react-router-dom';
import {
  Menu, X, Search, Bell, Sun, Moon, Globe, ChevronDown,
  LogOut, Settings, User, LayoutDashboard
} from 'lucide-react';
import { useAuthStore, useThemeStore, useNotificationStore } from '../store';
import { SUPPORTED_LANGUAGES } from '../i18n/i18n';
import i18n from '../i18n/i18n';

export default function PublicLayout() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [langMenu, setLangMenu] = useState(false);
  const { t } = useTranslation();
  const { theme, toggleTheme } = useThemeStore();
  const { isAuthenticated, user, logout } = useAuthStore();
  const { unreadCount } = useNotificationStore();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isLanding = location.pathname === '/';

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Floating Navbar */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        style={{
          position: 'fixed',
          top: isLanding ? (scrolled ? 12 : 20) : 12,
          left: isLanding ? (scrolled ? 0 : 24) : 0,
          right: isLanding ? (scrolled ? 0 : 24) : 0,
          zIndex: 200,
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <div style={{
          background: scrolled || !isLanding ? 'var(--bg-glass)' : 'rgba(15, 23, 42, 0.5)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: scrolled || !isLanding ? 'var(--glass-border)' : '1px solid rgba(255,255,255,0.1)',
          borderRadius: isLanding ? (scrolled ? '0' : '16px') : '0',
          boxShadow: scrolled ? 'var(--glass-shadow)' : 'none',
          padding: '0 24px',
          height: '64px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          transition: 'all 0.4s ease',
        }}>
          {/* Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <div style={{
              width: 36, height: 36,
              borderRadius: '10px',
              background: 'var(--gradient-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(79,70,229,0.4)',
            }}>
              <span style={{ fontSize: 18, color: 'white' }}>⚡</span>
            </div>
            <div>
              <div style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: '1rem',
                color: scrolled || !isLanding ? 'var(--text-primary)' : 'white',
                lineHeight: 1,
              }}>AFRO</div>
              <div style={{
                fontSize: '0.65rem',
                color: scrolled || !isLanding ? 'var(--text-tertiary)' : 'rgba(255,255,255,0.6)',
                lineHeight: 1.2,
                letterSpacing: '0.05em',
              }}>Smart City Platform</div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} className="desktop-nav">
            <Link to="/transparency" className="btn btn-ghost btn-sm" style={{
              color: scrolled || !isLanding ? 'var(--text-secondary)' : 'rgba(255,255,255,0.8)',
              display: 'flex', alignItems: 'center', gap: 6
            }}>
              <Globe size={16} />
              <span>Transparency Portal</span>
            </Link>

            {/* Language */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setLangMenu(!langMenu)}
                className="btn btn-ghost btn-sm"
                style={{
                  color: scrolled || !isLanding ? 'var(--text-secondary)' : 'rgba(255,255,255,0.8)',
                  display: 'flex', alignItems: 'center', gap: 4
                }}
              >
                <Globe size={16} />
                <span>{SUPPORTED_LANGUAGES.find(l => l.code === i18n.language)?.flag || '🌐'}</span>
                <ChevronDown size={12} />
              </button>
              <AnimatePresence>
                {langMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    style={{
                      position: 'absolute', top: '100%', right: 0, marginTop: 8,
                      background: 'var(--bg-secondary)',
                      border: 'var(--glass-border)',
                      borderRadius: 12,
                      padding: 8,
                      minWidth: 160,
                      boxShadow: 'var(--glass-shadow)',
                      zIndex: 300,
                    }}
                  >
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => { i18n.changeLanguage(lang.code); setLangMenu(false); }}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 8,
                          width: '100%', padding: '8px 12px',
                          background: i18n.language === lang.code ? 'rgba(79,70,229,0.1)' : 'transparent',
                          border: 'none', borderRadius: 8, cursor: 'pointer',
                          color: 'var(--text-primary)', fontSize: '0.875rem',
                          fontFamily: 'var(--font-primary)',
                        }}
                      >
                        <span>{lang.flag}</span>
                        <span>{lang.nativeName}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Theme Toggle */}
            <button onClick={toggleTheme} className="btn btn-ghost btn-sm btn-icon" style={{
              color: scrolled || !isLanding ? 'var(--text-secondary)' : 'rgba(255,255,255,0.8)',
            }}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="btn btn-secondary btn-sm">
                  <LayoutDashboard size={16} /> Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="btn btn-ghost btn-sm"
                  style={{
                    color: scrolled || !isLanding ? '#ef4444' : 'rgba(255,100,100,0.9)',
                    display: 'flex', alignItems: 'center', gap: 6,
                  }}
                >
                  <LogOut size={16} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm" style={{
                  color: scrolled || !isLanding ? 'var(--text-primary)' : 'white',
                }}>
                  {t('nav.login')}
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  {t('auth.btn_register')}
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenu(!mobileMenu)}
            className="btn btn-ghost btn-sm btn-icon mobile-menu-btn"
            style={{ color: scrolled || !isLanding ? 'var(--text-primary)' : 'white' }}
          >
            {mobileMenu ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenu && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{
                background: 'var(--bg-glass)',
                backdropFilter: 'blur(20px)',
                border: 'var(--glass-border)',
                borderTop: 'none',
                borderRadius: '0 0 16px 16px',
                padding: 16,
                display: 'flex', flexDirection: 'column', gap: 8,
              }}
            >
              {!isAuthenticated ? (
                <>
                  <Link to="/login" className="btn btn-ghost" onClick={() => setMobileMenu(false)}>Login</Link>
                  <Link to="/register" className="btn btn-primary" onClick={() => setMobileMenu(false)}>Register</Link>
                </>
              ) : (
                <Link to="/dashboard" className="btn btn-primary" onClick={() => setMobileMenu(false)}>Dashboard</Link>
              )}
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                {SUPPORTED_LANGUAGES.map(lang => (
                  <button key={lang.code} onClick={() => { i18n.changeLanguage(lang.code); setMobileMenu(false); }}
                    style={{ background: i18n.language === lang.code ? 'rgba(79,70,229,0.15)' : 'transparent',
                      border: 'var(--glass-border)', borderRadius: 8, padding: '6px 12px', cursor: 'pointer',
                      color: 'var(--text-primary)', fontSize: '0.875rem' }}>
                    {lang.flag} {lang.nativeName}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      <Outlet />
    </div>
  );
}
