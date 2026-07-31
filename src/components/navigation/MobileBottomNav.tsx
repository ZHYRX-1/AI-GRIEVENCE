import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileText, Plus, MapPin, User, LogOut } from 'lucide-react';
import { useAuthStore, useNotificationStore } from '../../store';

export default function MobileBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { unreadCount } = useNotificationStore();

  const roleBase = user?.role === 'citizen' ? '/citizen' :
    user?.role === 'officer' ? '/officer' : '/admin';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const tabs = [
    { icon: <LayoutDashboard size={20} />, label: 'Home', path: roleBase },
    { icon: <FileText size={20} />, label: 'Cases', path: `${roleBase}/complaints` },
    ...(user?.role === 'citizen' ? [
      { icon: <Plus size={24} />, label: 'Report', path: `${roleBase}/complaint/new`, isPrimary: true },
    ] : []),
    { icon: <MapPin size={20} />, label: 'Map', path: `${roleBase}/map` },
    { icon: <User size={20} />, label: 'Profile', path: `${roleBase}/profile` },
  ];

  const isActive = (path: string) => {
    if (path === roleBase) return location.pathname === roleBase || location.pathname === roleBase + '/';
    return location.pathname.startsWith(path);
  };

  return (
    <nav
      className="mobile-only-nav"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: '64px',
        background: 'rgba(10, 15, 30, 0.92)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        padding: '0 8px',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        zIndex: 500,
      }}
    >
      {tabs.map((tab) => {
        const active = isActive(tab.path);
        if (tab.isPrimary) {
          return (
            <Link
              key={tab.path}
              to={tab.path}
              style={{
                top: '-16px',
                position: 'relative',
                textDecoration: 'none',
              }}
            >
              <div
                style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  boxShadow: '0 6px 16px rgba(79, 70, 229, 0.5)',
                  border: '3px solid #0a0f1e',
                }}
              >
                {tab.icon}
              </div>
            </Link>
          );
        }

        return (
          <Link
            key={tab.path}
            to={tab.path}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '3px',
              flex: 1,
              textDecoration: 'none',
              color: active ? '#818cf8' : 'rgba(255, 255, 255, 0.6)',
              fontSize: '0.68rem',
              fontWeight: active ? 700 : 500,
              transition: 'color 0.2s ease',
            }}
          >
            <div style={{ position: 'relative' }}>
              {tab.icon}
              {tab.label === 'Notifications' && unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: -2,
                    right: -4,
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: '#ef4444',
                  }}
                />
              )}
            </div>
            <span>{tab.label}</span>
          </Link>
        );
      })}

      {/* Logout button */}
      <button
        onClick={handleLogout}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '3px',
          flex: 1,
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: '#f87171',
          fontSize: '0.68rem',
          fontWeight: 500,
          padding: 0,
        }}
      >
        <LogOut size={20} />
        <span>Logout</span>
      </button>
    </nav>
  );
}

