import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, FileText, MapPin, BarChart3, Settings,
  HelpCircle, LogOut, ChevronLeft, ChevronRight, Bell,
  User, Sun, Moon, Globe, MessageSquare, Shield, Users,
  Building2, Brain, Menu, X, Plus, AlertTriangle, ChevronDown,
  Landmark, CalendarCheck,
} from 'lucide-react';
import { useAuthStore, useThemeStore, useNotificationStore, useSidebarStore } from '../store';
import { SUPPORTED_LANGUAGES } from '../i18n/i18n';
import i18n from '../i18n/i18n';
import OfflineBanner from '../components/pwa/OfflineBanner';
import PWAInstallPrompt from '../components/pwa/PWAInstallPrompt';
import MobileBottomNav from '../components/navigation/MobileBottomNav';


interface NavItem {
  icon: React.ReactNode;
  label: string;
  path: string;
  badge?: number;
  roles?: string[];
}

export default function AppLayout() {
  const { t } = useTranslation();
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const { unreadCount } = useNotificationStore();
  const { isCollapsed, toggleCollapse, isMobileOpen, setMobileOpen } = useSidebarStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [langOpen, setLangOpen] = useState(false);

  const roleBase = user?.role === 'citizen' ? '/citizen' :
    user?.role === 'officer' ? '/officer' : '/admin';

  const navItems: NavItem[] = [
    { icon: <LayoutDashboard size={20} />, label: 'Dashboard', path: roleBase },
    ...(user?.role === 'citizen' ? [
      { icon: <Plus size={20} />, label: 'New Complaint', path: `${roleBase}/complaint/new` },
      { icon: <FileText size={20} />, label: 'My Complaints', path: `${roleBase}/complaints` },
    ] : []),
    ...(user?.role === 'officer' ? [
      { icon: <FileText size={20} />, label: 'Assigned Cases', path: `${roleBase}/complaints` },
      { icon: <CalendarCheck size={20} />, label: 'Attendance', path: `${roleBase}/attendance` },
    ] : []),
    ...(user?.role === 'admin' || user?.role === 'department_head' ? [
      { icon: <FileText size={20} />, label: 'All Complaints', path: `${roleBase}/complaints` },
      { icon: <Users size={20} />, label: 'Officers', path: `${roleBase}/officers` },
      { icon: <Building2 size={20} />, label: 'Departments', path: `${roleBase}/departments` },
      { icon: <Brain size={20} />, label: 'AI Insights', path: `${roleBase}/ai-insights` },
      { icon: <Landmark size={20} />, label: 'Smart City', path: `${roleBase}/smart-city` },
    ] : []),
    { icon: <MapPin size={20} />, label: 'Maps', path: `${roleBase}/map` },
    { icon: <BarChart3 size={20} />, label: 'Analytics', path: `${roleBase}/analytics` },
    { icon: <Bell size={20} />, label: 'Notifications', path: `${roleBase}/notifications`, badge: unreadCount },
    { icon: <MessageSquare size={20} />, label: 'AI Chatbot', path: '#chatbot' },
    { icon: <Settings size={20} />, label: 'Settings', path: `${roleBase}/settings` },
    { icon: <HelpCircle size={20} />, label: 'Help', path: `${roleBase}/help` },
  ];

  const isActive = (path: string) => {
    if (path === roleBase) return location.pathname === roleBase || location.pathname === roleBase + '/';
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const sidebarWidth = isCollapsed ? 72 : 260;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Offline Status Notification */}
      <OfflineBanner />

      {/* PWA In-App Install Prompt Banner */}
      <PWAInstallPrompt />

      {/* Mobile Bottom Navigation Bar */}
      <MobileBottomNav />

      {/* Mobile Overlay */}

      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            style={{
              position: 'fixed', inset: 0, zIndex: 250,
              background: 'var(--bg-overlay)',
              backdropFilter: 'blur(4px)',
            }}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        animate={{ width: sidebarWidth }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        style={{
          position: 'fixed',
          left: 0, top: 0, bottom: 0,
          zIndex: 300,
          background: 'var(--bg-glass)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          borderRight: 'var(--glass-border)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Sidebar Header */}
        <div style={{
          padding: '20px 16px',
          display: 'flex', alignItems: 'center',
          gap: 12, borderBottom: 'var(--glass-border)',
          minHeight: 72,
        }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10, flexShrink: 0,
            background: 'var(--gradient-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(79,70,229,0.4)',
          }}>
            <span style={{ fontSize: 20 }}>⚡</span>
          </div>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
              >
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-primary)', lineHeight: 1 }}>
                  AFRO
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)', letterSpacing: '0.05em' }}>
                  Smart City Platform
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <motion.button
            onClick={toggleCollapse}
            style={{ marginLeft: 'auto', flexShrink: 0 }}
            className="btn btn-ghost btn-sm btn-icon"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </motion.button>
        </div>

        {/* User Profile */}
        <div style={{
          padding: '16px',
          borderBottom: 'var(--glass-border)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
              background: 'var(--gradient-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1rem', fontWeight: 700, color: 'white',
              boxShadow: '0 4px 12px rgba(79,70,229,0.3)',
            }}>
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <AnimatePresence>
              {!isCollapsed && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  style={{ overflow: 'hidden' }}
                >
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 140 }}>
                    {user?.name || 'User'}
                  </div>
                  <div style={{
                    fontSize: '0.7rem', fontWeight: 600,
                    padding: '1px 8px', borderRadius: 20, display: 'inline-block', marginTop: 2,
                    background: user?.role === 'admin' ? 'rgba(239,68,68,0.15)' :
                      user?.role === 'officer' ? 'rgba(16,185,129,0.15)' : 'rgba(79,70,229,0.15)',
                    color: user?.role === 'admin' ? '#ef4444' :
                      user?.role === 'officer' ? '#10b981' : '#4f46e5',
                  }}>
                    {user?.role?.replace('_', ' ').toUpperCase()}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: '8px', overflowY: 'auto', overflowX: 'hidden' }}>
          {navItems.map((item) => (
            <motion.div key={item.path} whileHover={{ x: 2 }} whileTap={{ scale: 0.98 }}>
              <Link
                to={item.path === '#chatbot' ? '#' : item.path}
                onClick={item.path === '#chatbot' ? (e) => {
                  e.preventDefault();
                  document.getElementById('chatbot-fab')?.click();
                } : undefined}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 12px', borderRadius: 12, marginBottom: 2,
                  textDecoration: 'none', position: 'relative',
                  background: isActive(item.path) ? 'var(--gradient-primary)' : 'transparent',
                  color: isActive(item.path) ? 'white' : 'var(--text-secondary)',
                  fontFamily: 'var(--font-primary)', fontSize: '0.875rem', fontWeight: 500,
                  transition: 'all 0.2s ease',
                  boxShadow: isActive(item.path) ? '0 4px 12px rgba(79,70,229,0.3)' : 'none',
                  whiteSpace: 'nowrap', overflow: 'hidden',
                }}
              >
                <span style={{ flexShrink: 0, opacity: isActive(item.path) ? 1 : 0.7 }}>{item.icon}</span>
                <AnimatePresence>
                  {!isCollapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      style={{ flex: 1 }}
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
                {item.badge && item.badge > 0 && (
                  <span style={{
                    position: isCollapsed ? 'absolute' : 'relative',
                    top: isCollapsed ? 6 : 'auto',
                    right: isCollapsed ? 6 : 'auto',
                    background: '#ef4444', color: 'white',
                    borderRadius: '50%', width: 18, height: 18,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.65rem', fontWeight: 700, flexShrink: 0,
                  }}>
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </Link>
            </motion.div>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div style={{ padding: '8px', borderTop: 'var(--glass-border)' }}>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex', alignItems: 'center', gap: 12,
              width: '100%', padding: '10px 12px', borderRadius: 12,
              background: 'transparent', border: 'none', cursor: 'pointer',
              color: '#ef4444', fontFamily: 'var(--font-primary)',
              fontSize: '0.875rem', fontWeight: 500,
              transition: 'background 0.2s ease',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(239,68,68,0.1)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            <LogOut size={20} style={{ flexShrink: 0 }} />
            <AnimatePresence>
              {!isCollapsed && (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  Logout
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div style={{
        flex: 1,
        marginLeft: sidebarWidth,
        transition: 'margin-left 0.3s ease',
        minHeight: '100vh',
        display: 'flex', flexDirection: 'column',
      }}>
        {/* Top Navbar */}
        <header style={{
          position: 'sticky', top: 0, zIndex: 200,
          height: 64,
          background: 'var(--bg-glass)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: 'var(--glass-border)',
          display: 'flex', alignItems: 'center',
          padding: '0 24px', gap: 16,
        }}>
          {/* Page Title */}
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-primary)' }}>
              {navItems.find(n => isActive(n.path))?.label || 'Dashboard'}
            </div>
          </div>

          {/* Right Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {/* Language */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setLangOpen(!langOpen)}
                className="btn btn-ghost btn-sm btn-icon"
                style={{ color: 'var(--text-secondary)' }}
              >
                <Globe size={18} />
              </button>
              <AnimatePresence>
                {langOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    style={{
                      position: 'absolute', top: '100%', right: 0, marginTop: 8,
                      background: 'var(--bg-secondary)', border: 'var(--glass-border)',
                      borderRadius: 12, padding: 8, minWidth: 160,
                      boxShadow: 'var(--glass-shadow)', zIndex: 300,
                    }}
                  >
                    {SUPPORTED_LANGUAGES.map(lang => (
                      <button key={lang.code}
                        onClick={() => { i18n.changeLanguage(lang.code); setLangOpen(false); }}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 8,
                          width: '100%', padding: '8px 12px',
                          background: i18n.language === lang.code ? 'rgba(79,70,229,0.1)' : 'transparent',
                          border: 'none', borderRadius: 8, cursor: 'pointer',
                          color: 'var(--text-primary)', fontSize: '0.875rem',
                          fontFamily: 'var(--font-primary)',
                        }}>
                        {lang.flag} {lang.nativeName}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Theme */}
            <button onClick={toggleTheme} className="btn btn-ghost btn-sm btn-icon">
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Notifications */}
            <Link to={`${roleBase}/notifications`} style={{ position: 'relative' }}>
              <button className="btn btn-ghost btn-sm btn-icon">
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span style={{
                    position: 'absolute', top: 4, right: 4,
                    background: '#ef4444', color: 'white',
                    borderRadius: '50%', width: 16, height: 16,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.6rem', fontWeight: 700,
                  }}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
            </Link>

            {/* Profile */}
            <Link to={`${roleBase}/profile`}>
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'var(--gradient-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.875rem', fontWeight: 700, color: 'white', cursor: 'pointer',
                border: '2px solid rgba(79,70,229,0.3)',
                transition: 'all 0.2s ease',
              }}>
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
            </Link>

            {/* Logout */}
            <button
              onClick={handleLogout}
              title="Logout"
              className="btn btn-ghost btn-sm btn-icon"
              style={{
                color: '#ef4444',
                border: '1px solid transparent',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.12)';
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(239,68,68,0.3)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'transparent';
              }}
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main style={{ flex: 1, padding: '24px 28px', maxWidth: '1600px', margin: '0 auto', width: '100%' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

