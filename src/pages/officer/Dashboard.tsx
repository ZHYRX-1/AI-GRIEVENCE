import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FileText, Clock, CheckCircle, MapPin, Navigation2, AlertTriangle, Star, Activity, ChevronRight } from 'lucide-react';
import { useComplaintStore, useAuthStore } from '../../store';
import type { Complaint } from '../../store';
import { generateMockComplaints } from '../../services/api';
import { formatDistanceToNow } from 'date-fns';

const PRIORITY_COLORS: Record<string, string> = {
  critical: '#ef4444', high: '#f97316', medium: '#eab308', low: '#22c55e',
};

export default function OfficerDashboard() {
  const { user } = useAuthStore();
  const { complaints, setComplaints } = useComplaintStore();

  useEffect(() => {
    if (complaints.length === 0) setComplaints(generateMockComplaints(20) as any);
  }, []);

  const assigned = complaints.filter(c => !['resolved', 'closed'].includes(c.status)).slice(0, 6);
  const completed = complaints.filter(c => ['resolved', 'closed'].includes(c.status)).length;
  const critical = complaints.filter(c => c.priority === 'critical' && !['resolved', 'closed'].includes(c.status));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1a2035 50%, #0d1f3c 100%)',
          borderRadius: 24, padding: '28px 32px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16,
          boxShadow: '0 12px 40px rgba(0,0,0,0.3)',
          position: 'relative', overflow: 'hidden',
        }}
      >
        <div style={{ position: 'absolute', top: -30, right: -30, width: 160, height: 160, borderRadius: '50%', background: 'rgba(16,185,129,0.15)', filter: 'blur(40px)' }} />
        <div>
          <div style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.5)', marginBottom: 6 }}>
            🛡️ Officer Dashboard
          </div>
          <h2 style={{ color: 'white', marginBottom: 8 }}>Welcome, {user?.name?.split(' ')[0]} 👷</h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem' }}>
            You have <strong style={{ color: '#f59e0b' }}>{critical.length} critical</strong> and{' '}
            <strong style={{ color: '#06b6d4' }}>{assigned.length} total</strong> complaints assigned.
          </p>
        </div>
        <Link to="/officer/map" style={{ textDecoration: 'none' }}>
          <motion.button className="btn btn-lg" whileHover={{ scale: 1.05 }}
            style={{ background: 'rgba(16,185,129,0.2)', border: '1px solid rgba(16,185,129,0.4)', color: '#10b981' }}>
            <Navigation2 size={20} /> Navigate to Complaints
          </motion.button>
        </Link>
      </motion.div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
        {[
          { icon: <FileText size={22} />, value: assigned.length, label: 'Assigned Today', color: '#4f46e5' },
          { icon: <CheckCircle size={22} />, value: completed, label: 'Completed', color: '#10b981' },
          { icon: <AlertTriangle size={22} />, value: critical.length, label: 'Critical', color: '#ef4444' },
          { icon: <Clock size={22} />, value: '18h', label: 'Avg Resolution', color: '#f59e0b', noCount: true },
          { icon: <Star size={22} />, value: '4.8', label: 'Citizen Rating', color: '#f43f5e', noCount: true },
        ].map((stat, i) => (
          <motion.div key={stat.label}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            whileHover={{ y: -4 }}
            style={{ background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 18, padding: '20px', boxShadow: 'var(--glass-shadow)' }}
          >
            <div style={{ width: 44, height: 44, borderRadius: 12, background: `${stat.color}15`, color: stat.color, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
              {stat.icon}
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: stat.color }}>{stat.value}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24 }}>

        {/* Assigned Complaints */}
        <div style={{ background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 20, padding: '24px' }}>
          <h4 style={{ marginBottom: 20, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={18} style={{ color: '#4f46e5' }} /> Assigned Complaints
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {assigned.map((c, i) => (
              <motion.div key={c.id}
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                whileHover={{ x: 4 }}
                style={{
                  padding: '16px', borderRadius: 14,
                  background: c.priority === 'critical' ? 'rgba(239,68,68,0.06)' : 'var(--bg-tertiary)',
                  border: c.priority === 'critical' ? '1px solid rgba(239,68,68,0.2)' : '1px solid transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 8 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '2px 8px', borderRadius: 20, background: `${PRIORITY_COLORS[c.priority]}15`, color: PRIORITY_COLORS[c.priority] }}>
                        {c.priority.toUpperCase()}
                      </span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', fontWeight: 600 }}>{c.id}</span>
                    </div>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9rem', marginBottom: 4 }}>{c.title}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <MapPin size={12} /> {c.location.address}
                    </div>
                  </div>
                  <Link to={`/officer/complaint/${c.id}`} className="btn btn-secondary btn-sm" style={{ textDecoration: 'none', flexShrink: 0 }}>
                    View <ChevronRight size={14} />
                  </Link>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-success btn-sm">✅ Accept</button>
                  <button className="btn btn-secondary btn-sm"><Navigation2 size={14} /> Navigate</button>
                  <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--text-tertiary)', alignSelf: 'center' }}>
                    {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Today's Route Map Placeholder */}
          <div style={{ background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 20, padding: '20px' }}>
            <h4 style={{ marginBottom: 16, color: 'var(--text-primary)' }}>🗺️ Today's Route</h4>
            <div style={{
              height: 200, borderRadius: 14, background: 'var(--bg-tertiary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 8,
            }}>
              <Navigation2 size={32} style={{ color: '#4f46e5' }} />
              <p style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)', margin: 0 }}>Interactive Map</p>
            </div>
            <Link to="/officer/map" className="btn btn-primary w-full" style={{ textDecoration: 'none', justifyContent: 'center', marginTop: 12, display: 'flex' }}>
              <Navigation2 size={16} /> Open Navigation Map
            </Link>
          </div>

          {/* Performance */}
          <div style={{ background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 20, padding: '20px' }}>
            <h4 style={{ marginBottom: 16, color: 'var(--text-primary)' }}>📊 My Performance</h4>
            {[
              { label: 'This Month', value: completed, unit: 'resolved' },
              { label: 'Avg Resolution', value: '18h', unit: '' },
              { label: 'SLA Compliance', value: '92%', unit: '' },
              { label: 'Citizen Rating', value: '4.8/5', unit: '⭐' },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: 'var(--glass-border)' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{item.label}</span>
                <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9rem' }}>{item.value} {item.unit}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
