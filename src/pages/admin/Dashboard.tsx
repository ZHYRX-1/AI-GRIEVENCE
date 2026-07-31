import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  BarChart3, LineChart, TrendingUp, Brain, Users, CheckCircle,
  Clock, AlertTriangle, Shield, Activity, Map, FileText,
  ArrowUpRight, Zap, Building2, Target
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { useComplaintStore } from '../../store';
import { generateMockComplaints } from '../../services/api';

const MONTHLY_DATA = [
  { month: 'Jan', complaints: 180, resolved: 160, pending: 20 },
  { month: 'Feb', complaints: 220, resolved: 195, pending: 25 },
  { month: 'Mar', complaints: 195, resolved: 178, pending: 17 },
  { month: 'Apr', complaints: 280, resolved: 250, pending: 30 },
  { month: 'May', complaints: 310, resolved: 285, pending: 25 },
  { month: 'Jun', complaints: 350, resolved: 320, pending: 30 },
  { month: 'Jul', complaints: 420, resolved: 390, pending: 30 },
];

const CATEGORY_DATA = [
  { name: 'Road Damage', value: 35, color: '#f97316' },
  { name: 'Garbage', value: 22, color: '#10b981' },
  { name: 'Water', value: 18, color: '#06b6d4' },
  { name: 'Electricity', value: 12, color: '#f59e0b' },
  { name: 'Trees', value: 8, color: '#22c55e' },
  { name: 'Other', value: 5, color: '#8b5cf6' },
];

const DEPT_PERFORMANCE = [
  { dept: 'Public Works', sla: 87, completed: 234, rating: 4.2 },
  { dept: 'Sanitation', sla: 92, completed: 189, rating: 4.5 },
  { dept: 'Electricity', sla: 78, completed: 145, rating: 3.9 },
  { dept: 'Water Auth', sla: 85, completed: 167, rating: 4.1 },
  { dept: 'Forest Dept', sla: 95, completed: 89, rating: 4.7 },
];

const OFFICER_PERFORMANCE = [
  { name: 'Rajesh Kumar', completed: 48, avg_time: '18h', rating: 4.8, rank: 1 },
  { name: 'Priya Nair', completed: 45, avg_time: '22h', rating: 4.6, rank: 2 },
  { name: 'Mohammed Ali', completed: 42, avg_time: '24h', rating: 4.5, rank: 3 },
  { name: 'Anitha George', completed: 39, avg_time: '26h', rating: 4.3, rank: 4 },
  { name: 'Suresh Babu', completed: 36, avg_time: '28h', rating: 4.1, rank: 5 },
];

const ADMIN_STATS = [
  { label: 'Total Complaints', value: 12450, change: 12, color: '#4f46e5', icon: <FileText size={22} /> },
  { label: 'Resolved', value: 10920, change: 8, color: '#10b981', icon: <CheckCircle size={22} /> },
  { label: 'Pending', value: 1530, change: -5, color: '#f97316', icon: <Clock size={22} /> },
  { label: 'AI Accuracy', value: 97.3, suffix: '%', change: 2, color: '#8b5cf6', icon: <Brain size={22} /> },
  { label: 'Active Officers', value: 250, change: 15, color: '#06b6d4', icon: <Shield size={22} /> },
  { label: 'Citizen Satisfaction', value: 4.6, suffix: '/5', change: 3, color: '#f59e0b', icon: <Activity size={22} /> },
  { label: 'Duplicate Rate', value: 8.4, suffix: '%', change: -2, color: '#ec4899', icon: <Target size={22} /> },
  { label: 'SLA Compliance', value: 89, suffix: '%', change: 4, color: '#22c55e', icon: <TrendingUp size={22} /> },
];

function AdminStatCard({ stat, index }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
      whileHover={{ y: -6 }}
      style={{
        background: 'var(--bg-glass)', backdropFilter: 'blur(20px)',
        border: 'var(--glass-border)', borderRadius: 20, padding: '20px',
        boxShadow: 'var(--glass-shadow)', position: 'relative', overflow: 'hidden',
      }}
    >
      <div style={{ position: 'absolute', top: -15, right: -15, width: 70, height: 70, borderRadius: '50%', background: `${stat.color}10` }} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ width: 40, height: 40, borderRadius: 12, background: `${stat.color}15`, color: stat.color, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${stat.color}25` }}>
          {stat.icon}
        </div>
        <div style={{
          padding: '2px 8px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 700,
          background: stat.change >= 0 ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
          color: stat.change >= 0 ? '#10b981' : '#ef4444',
        }}>
          {stat.change >= 0 ? '↑' : '↓'} {Math.abs(stat.change)}%
        </div>
      </div>
      <div style={{ fontSize: '1.75rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: stat.color, lineHeight: 1, marginBottom: 4 }}>
        {stat.value}{stat.suffix || ''}
      </div>
      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{stat.label}</div>
    </motion.div>
  );
}

export default function AdminDashboard() {
  const { complaints, setComplaints } = useComplaintStore();

  useEffect(() => {
    if (complaints.length === 0) setComplaints(generateMockComplaints(50) as any);
  }, []);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: 'var(--bg-glass)', backdropFilter: 'blur(20px)',
          border: 'var(--glass-border)', borderRadius: 12, padding: '12px 16px',
          boxShadow: 'var(--glass-shadow)',
        }}>
          <p style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 }}>{label}</p>
          {payload.map((p: any) => (
            <p key={p.name} style={{ fontSize: '0.85rem', color: p.color, margin: '2px 0' }}>
              {p.name}: <strong>{p.value}</strong>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ marginBottom: 4 }}>🛡️ Admin Dashboard</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>System-wide analytics and performance metrics</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/admin/ai-insights" className="btn btn-secondary btn-sm"><Brain size={16} /> AI Insights</Link>
          <button className="btn btn-primary btn-sm"><FileText size={16} /> Export Report</button>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
        {ADMIN_STATS.map((stat, i) => (
          <AdminStatCard key={stat.label} stat={stat} index={i} />
        ))}
      </div>

      {/* Charts Row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
        {/* Area Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 20, padding: '24px' }}
        >
          <h4 style={{ marginBottom: 20, color: 'var(--text-primary)' }}>📈 Complaint Trends (2024)</h4>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={MONTHLY_DATA}>
              <defs>
                <linearGradient id="colorComplaints" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.1)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Area type="monotone" dataKey="complaints" name="Total" stroke="#4f46e5" fill="url(#colorComplaints)" strokeWidth={2} dot={{ r: 4, fill: '#4f46e5' }} />
              <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#10b981" fill="url(#colorResolved)" strokeWidth={2} dot={{ r: 4, fill: '#10b981' }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Pie Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          style={{ background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 20, padding: '24px' }}
        >
          <h4 style={{ marginBottom: 20, color: 'var(--text-primary)' }}>📊 By Category</h4>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={CATEGORY_DATA} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                {CATEGORY_DATA.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [`${value}%`, '']} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 12 }}>
            {CATEGORY_DATA.slice(0, 4).map(cat => (
              <div key={cat.name} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: cat.color, flexShrink: 0 }} />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', flex: 1 }}>{cat.name}</span>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>{cat.value}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Charts Row 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Department Performance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{ background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 20, padding: '24px' }}
        >
          <h4 style={{ marginBottom: 20, color: 'var(--text-primary)' }}>🏢 Department SLA Compliance</h4>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={DEPT_PERFORMANCE} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.1)" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
              <YAxis type="category" dataKey="dept" tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="sla" name="SLA %" fill="#4f46e5" radius={[0, 6, 6, 0]}>
                {DEPT_PERFORMANCE.map((entry, index) => (
                  <Cell key={index} fill={entry.sla >= 90 ? '#10b981' : entry.sla >= 80 ? '#4f46e5' : '#f97316'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Officer Leaderboard */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          style={{ background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 20, padding: '24px' }}
        >
          <h4 style={{ marginBottom: 20, color: 'var(--text-primary)' }}>🏆 Top Officers This Month</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {OFFICER_PERFORMANCE.map((officer, i) => (
              <motion.div
                key={officer.name}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '12px 14px', borderRadius: 14,
                  background: i === 0 ? 'rgba(245,158,11,0.1)' : 'var(--bg-tertiary)',
                  border: i === 0 ? '1px solid rgba(245,158,11,0.3)' : '1px solid transparent',
                }}
              >
                <span style={{ fontSize: '1.2rem' }}>{['🥇', '🥈', '🥉', '4️⃣', '5️⃣'][i]}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{officer.name}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>Avg: {officer.avg_time} • Rating: ⭐{officer.rating}</div>
                </div>
                <div style={{
                  fontWeight: 900, fontFamily: 'var(--font-display)',
                  color: i === 0 ? '#f59e0b' : '#4f46e5', fontSize: '1.1rem',
                }}>
                  {officer.completed}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Live Activity Feed */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        style={{ background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 20, padding: '24px' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', animation: 'pulse-ring 2s ease-out infinite' }} />
          <h4 style={{ color: 'var(--text-primary)' }}>Live Activity Feed</h4>
          <span style={{ marginLeft: 'auto', padding: '2px 8px', borderRadius: 20, background: 'rgba(16,185,129,0.1)', color: '#10b981', fontSize: '0.7rem', fontWeight: 700 }}>
            REAL-TIME
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { time: 'Just now', action: 'New complaint submitted', detail: 'Pothole near MG Road by Rajan M.', icon: '📤', color: '#4f46e5' },
            { time: '2m ago', action: 'Complaint resolved', detail: 'GRV-2024-089 marked resolved by Officer Priya', icon: '✅', color: '#10b981' },
            { time: '5m ago', action: 'SLA Warning triggered', detail: 'GRV-2024-067 approaching deadline', icon: '⚠️', color: '#f97316' },
            { time: '8m ago', action: 'AI Analysis complete', detail: 'GRV-2024-091 classified as Water Leakage (97.2%)', icon: '🤖', color: '#8b5cf6' },
            { time: '12m ago', action: 'Officer dispatched', detail: 'Officer Rajesh assigned to GRV-2024-088', icon: '🚗', color: '#06b6d4' },
          ].map((activity, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.08 }}
              style={{
                display: 'flex', gap: 14, alignItems: 'flex-start',
                padding: '12px 14px', borderRadius: 12,
                background: 'var(--bg-tertiary)',
                borderLeft: `3px solid ${activity.color}`,
              }}>
              <span style={{ fontSize: '1.1rem' }}>{activity.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{activity.action}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{activity.detail}</div>
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', flexShrink: 0 }}>{activity.time}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
