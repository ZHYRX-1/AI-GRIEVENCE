import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import '../src/i18n/i18n';
import { useThemeStore, useAuthStore } from './store';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import AppLayout from './layouts/AppLayout';

// Pages - Public
import Landing from './pages/Landing';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Pages - Citizen
import CitizenDashboard from './pages/citizen/Dashboard';
import ComplaintWizard from './pages/citizen/ComplaintWizard';
import ComplaintTracking from './pages/citizen/ComplaintTracking';
import CitizenProfile from './pages/citizen/Profile';
import Notifications from './pages/citizen/Notifications';

// Pages - Officer
import OfficerDashboard from './pages/officer/Dashboard';
import OfficerComplaintDetail from './pages/officer/ComplaintDetail';

// Pages - Admin
import AdminDashboard from './pages/admin/Dashboard';
import AdminOfficers from './pages/admin/Officers';
import AdminDepartments from './pages/admin/Departments';
import AIInsights from './pages/admin/AIInsights';
import SmartCity from './pages/admin/SmartCity';

// Pages - Shared
import AnalyticsDashboard from './pages/analytics/Overview';
import InteractiveMap from './pages/maps/MapView';
import SettingsPage from './pages/Settings';
import HelpPage from './pages/Help';
import NotFoundPage from './pages/errors/NotFound';
import Transparency from './pages/public/Transparency';
import OfficerAttendance from './pages/officer/Attendance';

// Components
import ChatbotFAB from './components/chatbot/ChatbotFAB';

function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && user && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

// Redirects already-authenticated users away from login/register
function GuestRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function RoleRouter() {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/login" />;
  switch (user.role) {
    case 'admin': return <Navigate to="/admin" />;
    case 'officer': return <Navigate to="/officer" />;
    case 'department_head': return <Navigate to="/admin" />;
    default: return <Navigate to="/citizen" />;
  }
}

export default function App() {
  const { theme, setTheme } = useThemeStore();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      const stored = localStorage.getItem('grievance_theme');
      if (!stored) setTheme(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, [setTheme]);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'var(--bg-glass)',
            backdropFilter: 'blur(20px)',
            border: 'var(--glass-border)',
            color: 'var(--text-primary)',
            borderRadius: '12px',
            fontSize: '0.9rem',
            fontFamily: 'Inter, sans-serif',
          },
        }}
      />

      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
          <Route path="/transparency" element={<Transparency />} />
        </Route>

        {/* Dashboard redirect */}
        <Route path="/dashboard" element={<ProtectedRoute><RoleRouter /></ProtectedRoute>} />

        {/* Citizen Routes */}
        <Route path="/citizen" element={<ProtectedRoute roles={['citizen']}><AppLayout /></ProtectedRoute>}>
          <Route index element={<CitizenDashboard />} />
          <Route path="complaint/new" element={<ComplaintWizard />} />
          <Route path="complaint/:id" element={<ComplaintTracking />} />
          <Route path="profile" element={<CitizenProfile />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="map" element={<InteractiveMap />} />
          <Route path="analytics" element={<AnalyticsDashboard />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="help" element={<HelpPage />} />
        </Route>

        {/* Officer Routes */}
        <Route path="/officer" element={<ProtectedRoute roles={['officer']}><AppLayout /></ProtectedRoute>}>
          <Route index element={<OfficerDashboard />} />
          <Route path="complaint/:id" element={<OfficerComplaintDetail />} />
          <Route path="attendance" element={<OfficerAttendance />} />
          <Route path="map" element={<InteractiveMap />} />
          <Route path="analytics" element={<AnalyticsDashboard />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="help" element={<HelpPage />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute roles={['admin', 'department_head']}><AppLayout /></ProtectedRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="officers" element={<AdminOfficers />} />
          <Route path="departments" element={<AdminDepartments />} />
          <Route path="ai-insights" element={<AIInsights />} />
          <Route path="smart-city" element={<SmartCity />} />
          <Route path="map" element={<InteractiveMap />} />
          <Route path="analytics" element={<AnalyticsDashboard />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="help" element={<HelpPage />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      {/* Global Floating Chatbot */}
      <ChatbotFAB />
    </BrowserRouter>
  );
}
