import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, BarChart2, Clock, CheckCircle, Building2, Globe, TrendingUp, Search, Filter } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const PUBLIC_COMPLAINTS = [
  { id: 'GRV-001', title: 'Pothole near Market Junction', category: 'Road Damage', status: 'In Progress', ward: 'East Ward 7', date: '2d ago', priority: 'high' },
  { id: 'GRV-002', title: 'Streetlight not working on Main St', category: 'Electricity', status: 'Resolved', ward: 'North Zone', date: '3d ago', priority: 'medium' },
  { id: 'GRV-003', title: 'Garbage pile at Bus Stand', category: 'Sanitation', status: 'Assigned', ward: 'Central Area', date: '1d ago', priority: 'high' },
  { id: 'GRV-004', title: 'Water pipe burst near School', category: 'Water', status: 'Resolved', ward: 'West Colony', date: '5d ago', priority: 'critical' },
  { id: 'GRV-005', title: 'Open manhole cover', category: 'Sanitation', status: 'Closed', ward: 'South Block', date: '1w ago', priority: 'high' },
  { id: 'GRV-006', title: 'Tree blocking road after storm', category: 'Environment', status: 'In Progress', ward: 'North Zone', date: '1d ago', priority: 'medium' },
  { id: 'GRV-007', title: 'Broken footpath tiles', category: 'Road Damage', status: 'Submitted', ward: 'East Ward 3', date: '4h ago', priority: 'low' },
  { id: 'GRV-008', title: 'Overflowing drain near market', category: 'Drainage', status: 'Assigned', ward: 'Market Zone', date: '6h ago', priority: 'high' },
];

const DEPT_PERFORMANCE = [
  { dept: 'Sanitation', resolved: 342, avg: '1.1d', score: 4.8, color: '#10b981' },
  { dept: 'Electricity', resolved: 289, avg: '1.4d', score: 4.6, color: '#f59e0b' },
  { dept: 'Water', resolved: 256, avg: '1.8d', score: 4.4, color: '#06b6d4' },
  { dept: 'Roads', resolved: 198, avg: '2.2d', score: 4.2, color: '#8b5cf6' },
  { dept: 'Environment', resolved: 145, avg: '2.8d', score: 4.0, color: '#f97316' },
];

const MONTHLY_DATA = [
  { month: 'Mar', total: 234, resolved: 210 }, { month: 'Apr', total: 312, resolved: 280 },
  { month: 'May', total: 289, resolved: 255 }, { month: 'Jun', total: 401, resolved: 355 },
  { month: 'Jul', total: 378, resolved: 340 },
];

const CAT_DATA = [
  { name: 'Road', value: 35, color: '#f97316' }, { name: 'Garbage', value: 22, color: '#10b981' },
  { name: 'Water', value: 18, color: '#06b6d4' }, { name: 'Electric', value: 12, color: '#f59e0b' },
  { name: 'Other', value: 13, color: '#8b5cf6' },
];

const STATUS_COLOR: Record<string, string> = {
  'Submitted': '#94a3b8', 'Assigned': '#8b5cf6', 'In Progress': '#f59e0b',
  'Resolved': '#10b981', 'Closed': '#64748b', 'Verified': '#3b82f6',
};

export default function Transparency() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = PUBLIC_COMPLAINTS.filter(c =>
    (statusFilter === 'All' || c.status === statusFilter) &&
    (c.title.toLowerCase().includes(search.toLowerCase()) || c.category.toLowerCase().includes(search.toLowerCase()))
  );

  const card = { background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 20, padding: '24px', boxShadow: 'var(--glass-shadow)' };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', padding: '32px 24px', maxWidth: 1200, margin: '0 auto' }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: 'center', marginBottom: 40 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '6px 20px', borderRadius: 20, background: 'rgba(6,182,212,0.12)', border: '1px solid rgba(6,182,212,0.3)', marginBottom: 16 }}>
          <Globe size={16} style={{ color: '#06b6d4' }} />
          <span style={{ color: '#06b6d4', fontWeight: 700, fontSize: '0.85rem' }}>Public Transparency Portal</span>
        </div>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 900, background: 'linear-gradient(135deg, #4f46e5, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 8 }}>
          🌐 AFRO Open Governance
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', maxWidth: 600, margin: '0 auto' }}>
          Real-time view of all public complaints, department performance, and resolution statistics. No login required.
        </p>
      </motion.div>

      {/* Quick Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))', gap: 16, marginBottom: 32 }}>
        {[
          { label: 'Open Complaints', value: '124', icon: '📋', color: '#f97316' },
          { label: 'Resolved This Month', value: '1,340', icon: '✅', color: '#10b981' },
          { label: 'Avg Resolution Time', value: '2.1 Days', icon: '⏱️', color: '#4f46e5' },
          { label: 'Citizen Satisfaction', value: '4.6 / 5', icon: '⭐', color: '#f59e0b' },
          { label: 'Active Officers', value: '48', icon: '👮', color: '#8b5cf6' },
          { label: 'AI Accuracy', value: '94.8%', icon: '🤖', color: '#06b6d4' },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} whileHover={{ y: -4 }}
            style={{ padding: '20px', borderRadius: 18, background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: `1px solid ${stat.color}30`, textAlign: 'center', boxShadow: 'var(--glass-shadow)' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: 6 }}>{stat.icon}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: stat.color }}>{stat.value}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24, marginBottom: 32 }}>
        <div style={card}>
          <h4 style={{ marginBottom: 20 }}>📊 Monthly Complaints vs Resolved</h4>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={MONTHLY_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.1)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: 'var(--glass-border)', borderRadius: 10 }} />
              <Bar dataKey="total" name="Total" fill="#4f46e5" radius={[6,6,0,0]} />
              <Bar dataKey="resolved" name="Resolved" fill="#10b981" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={card}>
          <h4 style={{ marginBottom: 16 }}>📂 By Category</h4>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={CAT_DATA} cx="50%" cy="50%" innerRadius={35} outerRadius={60} paddingAngle={3} dataKey="value">
                {CAT_DATA.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip formatter={(v: any) => [`${v}%`, '']} />
            </PieChart>
          </ResponsiveContainer>
          {CAT_DATA.map(c => (
            <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: c.color }} />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', flex: 1 }}>{c.name}</span>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-primary)' }}>{c.value}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Department Performance */}
      <div style={{ ...card, marginBottom: 32 }}>
        <h4 style={{ marginBottom: 20 }}>🏢 Department Performance</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {DEPT_PERFORMANCE.map((d, i) => (
            <div key={d.dept} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', borderRadius: 14, background: 'var(--bg-tertiary)' }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: `${d.color}20`, color: d.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, flexShrink: 0 }}>#{i+1}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 }}>{d.dept} Department</div>
                <div style={{ height: 6, borderRadius: 3, background: 'var(--bg-glass)', overflow: 'hidden' }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${(d.score / 5) * 100}%` }} transition={{ duration: 1, delay: i * 0.1 }}
                    style={{ height: '100%', background: d.color, borderRadius: 3 }} />
                </div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontWeight: 700, color: d.color }}>✅ {d.resolved}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>Avg: {d.avg} • ⭐ {d.score}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Complaints Table */}
      <div style={card}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
          <h4 style={{ margin: 0 }}>📋 Public Complaints Feed</h4>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 12, background: 'var(--bg-tertiary)', border: 'var(--glass-border)' }}>
              <Search size={14} style={{ color: 'var(--text-tertiary)' }} />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search complaints..."
                style={{ background: 'none', border: 'none', outline: 'none', color: 'var(--text-primary)', fontSize: '0.875rem', width: 180, fontFamily: 'var(--font-primary)' }} />
            </div>
            {['All','Submitted','In Progress','Resolved','Closed'].map(s => (
              <button key={s} onClick={() => setStatusFilter(s)}
                style={{ padding: '6px 14px', borderRadius: 20, border: 'none', background: statusFilter === s ? 'var(--gradient-primary)' : 'var(--bg-tertiary)', color: statusFilter === s ? 'white' : 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-primary)' }}>
                {s}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px', borderRadius: 14, background: 'var(--bg-tertiary)' }}>
              <span style={{ padding: '2px 10px', borderRadius: 8, background: 'rgba(79,70,229,0.15)', color: '#818cf8', fontSize: '0.7rem', fontWeight: 800, flexShrink: 0 }}>{c.id}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.875rem', marginBottom: 2 }}>{c.title}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>📂 {c.category} • 📍 {c.ward} • 🕐 {c.date}</div>
              </div>
              <span style={{ padding: '3px 12px', borderRadius: 20, fontWeight: 700, fontSize: '0.72rem', background: `${STATUS_COLOR[c.status] || '#64748b'}20`, color: STATUS_COLOR[c.status] || '#64748b', flexShrink: 0 }}>
                {c.status}
              </span>
            </motion.div>
          ))}
          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-tertiary)' }}>
              <div style={{ fontSize: '2rem', marginBottom: 8 }}>🔍</div>
              <p>No complaints match your filter.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
