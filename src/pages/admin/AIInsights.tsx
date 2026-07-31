import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, Activity, Zap, Target, TrendingUp, Clock, CheckCircle,
  AlertTriangle, Wrench, Users, Truck, Fuel, Star, Shield,
  BarChart2, Calendar, ChevronRight, Sun, CloudRain, Wind,
} from 'lucide-react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  BarChart, Bar, LineChart, Line, ScatterChart, Scatter,
  PieChart, Pie, Cell,
} from 'recharts';

// ── Mock Data ─────────────────────────────────────────
const AI_METRICS = [
  { module: 'NLP Engine',        accuracy: 97.2, requests: 12450, avgTime: '45ms',  status: 'healthy' },
  { module: 'Vision Engine',     accuracy: 94.8, requests: 8320,  avgTime: '120ms', status: 'healthy' },
  { module: 'Root Cause AI',     accuracy: 91.5, requests: 6200,  avgTime: '180ms', status: 'healthy' },
  { module: 'Risk Assessment',   accuracy: 93.4, requests: 6200,  avgTime: '95ms',  status: 'healthy' },
  { module: 'Cost Estimator',    accuracy: 88.7, requests: 5100,  avgTime: '60ms',  status: 'warning' },
  { module: 'Duplicate Detector',accuracy: 92.1, requests: 12450, avgTime: '80ms',  status: 'healthy' },
  { module: 'Forecast Engine',   accuracy: 85.3, requests: 3200,  avgTime: '220ms', status: 'healthy' },
  { module: 'Chatbot Engine',    accuracy: 88.2, requests: 15230, avgTime: '350ms', status: 'healthy' },
];

const RADAR_DATA = [
  { metric: 'NLP',     A: 97 }, { metric: 'Vision', A: 95 }, { metric: 'RootCause', A: 91 },
  { metric: 'Risk',    A: 93 }, { metric: 'Cost',   A: 89 }, { metric: 'Forecast', A: 85 },
];

const TREND_DATA = [
  { time: '00:00', accuracy: 96.2 }, { time: '04:00', accuracy: 97.1 },
  { time: '08:00', accuracy: 95.8 }, { time: '12:00', accuracy: 98.2 },
  { time: '16:00', accuracy: 97.5 }, { time: '20:00', accuracy: 96.9 },
];

const CLUSTERS = [
  { id: 'CL-001', category: 'Road Damage', complaints: 24, citizens: 312, avgSeverity: 78, trend: '+12%', area: 'East Ward 7', color: '#f97316' },
  { id: 'CL-002', category: 'Garbage',     complaints: 18, citizens: 241, avgSeverity: 55, trend: '+32%', area: 'North Colony', color: '#10b981' },
  { id: 'CL-003', category: 'Water',       complaints: 15, citizens: 198, avgSeverity: 82, trend: '+8%',  area: 'Central Zone', color: '#06b6d4' },
  { id: 'CL-004', category: 'Electricity', complaints: 11, citizens: 167, avgSeverity: 65, trend: '-5%',  area: 'West Block B',  color: '#f59e0b' },
];

const FORECAST_WEEKLY = [
  { day: 'Mon', predicted: 45, actual: 42 }, { day: 'Tue', predicted: 62, actual: 58 },
  { day: 'Wed', predicted: 38, actual: null }, { day: 'Thu', predicted: 70, actual: null },
  { day: 'Fri', predicted: 55, actual: null }, { day: 'Sat', predicted: 30, actual: null },
  { day: 'Sun', predicted: 22, actual: null },
];

const FORECAST_SEASONAL = [
  { month: 'Jan', complaints: 320, season: 'Winter' }, { month: 'Feb', complaints: 280, season: 'Winter' },
  { month: 'Mar', complaints: 340, season: 'Summer' }, { month: 'Apr', complaints: 420, season: 'Summer' },
  { month: 'May', complaints: 580, season: 'Summer' }, { month: 'Jun', complaints: 890, season: 'Monsoon' },
  { month: 'Jul', complaints: 1240, season: 'Monsoon' }, { month: 'Aug', complaints: 1180, season: 'Monsoon' },
  { month: 'Sep', complaints: 780, season: 'Festival' }, { month: 'Oct', complaints: 640, season: 'Festival' },
  { month: 'Nov', complaints: 390, season: 'Winter' }, { month: 'Dec', complaints: 350, season: 'Winter' },
];

const MAINTENANCE_RECS = [
  { category: 'Road', action: 'Resurface 12 roads in East Ward', priority: 'critical', cost: '$48K', eta: '2 weeks', icon: '🛣️' },
  { category: 'Drainage', action: 'Clean 8km storm drain before monsoon', priority: 'high', cost: '$12K', eta: '5 days', icon: '🌊' },
  { category: 'Streetlight', action: 'Replace 45 faulty lamps in North Zone', priority: 'high', cost: '$8K', eta: '3 days', icon: '💡' },
  { category: 'Water Pipe', action: 'Replace 500m aged pipe near Central Market', priority: 'medium', cost: '$22K', eta: '1 week', icon: '💧' },
  { category: 'Tree Trimming', action: 'Trim 120 trees near power lines', priority: 'medium', cost: '$6K', eta: '4 days', icon: '🌳' },
  { category: 'Sanitation', action: 'Deep clean 6 public toilets in Market Area', priority: 'low', cost: '$3K', eta: '2 days', icon: '🚽' },
];

const RESOURCES = [
  { label: 'Field Workers', value: 24, unit: 'persons', icon: '👷', color: '#4f46e5' },
  { label: 'Vehicles', value: 8, unit: 'units', icon: '🚗', color: '#10b981' },
  { label: 'Heavy Equipment', value: 3, unit: 'units', icon: '🏗️', color: '#f97316' },
  { label: 'Est. Fuel', value: 280, unit: 'litres', icon: '⛽', color: '#f59e0b' },
  { label: 'Budget Required', value: '$99K', unit: 'total', icon: '💵', color: '#8b5cf6' },
  { label: 'Work Days', value: 12, unit: 'days', icon: '📅', color: '#06b6d4' },
];

const HIGH_PRIORITY_TODAY = [
  { id: 'GRV-001', title: 'Main Road Collapse', area: 'East Ward 7', priority: 'critical', time: '2h ago' },
  { id: 'GRV-004', title: 'Water Main Burst', area: 'Central Zone', priority: 'critical', time: '3h ago' },
  { id: 'GRV-009', title: 'Power Outage Block C', area: 'West Block', priority: 'high', time: '4h ago' },
  { id: 'GRV-012', title: 'Garbage Overflow', area: 'North Colony', priority: 'high', time: '5h ago' },
];

const DECISION_SUPPORT = [
  { title: 'Reassign GRV-007', reason: 'Officer inactive for 6h', action: 'Reassign Officer', color: '#f97316', icon: '🔄' },
  { title: 'Escalate CL-003 Cluster', reason: '15 water complaints in same area', action: 'Escalate Priority', color: '#ef4444', icon: '🚨' },
  { title: 'Close GRV-022', reason: 'Auto-verified resolved by satellite', action: 'Close Complaint', color: '#10b981', icon: '✅' },
];

const PRIORITY_COLORS: Record<string, string> = { critical: '#ef4444', high: '#f97316', medium: '#f59e0b', low: '#10b981' };

export default function AIInsights() {
  const [activeSection, setActiveSection] = useState<'overview' | 'clustering' | 'forecast' | 'maintenance' | 'resources' | 'briefing'>('overview');

  const card = { background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 20, padding: '24px', boxShadow: 'var(--glass-shadow)' };

  const sections = [
    { id: 'overview',     label: '🤖 AI Modules' },
    { id: 'clustering',   label: '🔗 Clustering' },
    { id: 'forecast',     label: '📈 Forecast' },
    { id: 'maintenance',  label: '🔧 Maintenance' },
    { id: 'resources',    label: '👷 Resources' },
    { id: 'briefing',     label: '📋 Daily Briefing' },
  ] as const;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ marginBottom: 4, display: 'flex', alignItems: 'center', gap: 10 }}>
            <Brain size={28} style={{ color: '#8b5cf6' }} /> AI Intelligence Hub
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>Full AI engine insights, clustering, forecasting & resource planning</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ padding: '6px 14px', borderRadius: 20, background: 'rgba(16,185,129,0.15)', color: '#10b981', fontSize: '0.8rem', fontWeight: 700 }}>
            🟢 All Systems Operational
          </div>
        </div>
      </div>

      {/* Section Nav */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 16, padding: 6 }}>
        {sections.map(s => (
          <button key={s.id} onClick={() => setActiveSection(s.id)}
            style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: activeSection === s.id ? 'var(--gradient-primary)' : 'transparent', color: activeSection === s.id ? 'white' : 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer', fontSize: '0.8rem', whiteSpace: 'nowrap', fontFamily: 'var(--font-primary)', transition: 'all 0.2s' }}>
            {s.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* ── AI Module Overview ── */}
        {activeSection === 'overview' && (
          <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16 }}>
              {[
                { label: 'Overall AI Accuracy', value: '93.8%', color: '#10b981', icon: <Target size={22} /> },
                { label: 'Total AI Requests', value: '89.2K', color: '#4f46e5', icon: <Activity size={22} /> },
                { label: 'Avg Response Time', value: '145ms', color: '#f59e0b', icon: <Clock size={22} /> },
                { label: 'Models Active', value: '8/8', color: '#06b6d4', icon: <CheckCircle size={22} /> },
                { label: 'Root Causes Found', value: '6.2K', color: '#8b5cf6', icon: <Brain size={22} /> },
                { label: 'Accuracy Trend', value: '+2.1%', color: '#10b981', icon: <TrendingUp size={22} /> },
              ].map((stat, i) => (
                <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} whileHover={{ y: -4 }}
                  style={{ background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 18, padding: '18px', boxShadow: 'var(--glass-shadow)' }}>
                  <div style={{ width: 40, height: 40, borderRadius: 12, background: `${stat.color}15`, color: stat.color, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
                    {stat.icon}
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: stat.color }}>{stat.value}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{stat.label}</div>
                </motion.div>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={card}>
                <h4 style={{ marginBottom: 20 }}>🎯 AI Module Performance</h4>
                <ResponsiveContainer width="100%" height={260}>
                  <RadarChart data={RADAR_DATA}>
                    <PolarGrid stroke="rgba(100,116,139,0.2)" />
                    <PolarAngleAxis dataKey="metric" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                    <Radar name="Accuracy" dataKey="A" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.2} strokeWidth={2} dot={{ r: 4, fill: '#4f46e5' }} />
                  </RadarChart>
                </ResponsiveContainer>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} style={card}>
                <h4 style={{ marginBottom: 20 }}>📈 Accuracy Trend (Today)</h4>
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={TREND_DATA}>
                    <defs>
                      <linearGradient id="aiGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.1)" />
                    <XAxis dataKey="time" tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[85, 100]} tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
                    <Tooltip formatter={(v: any) => [`${v}%`, 'Accuracy']} contentStyle={{ background: 'var(--bg-secondary)', border: 'var(--glass-border)', borderRadius: 10 }} />
                    <Area type="monotone" dataKey="accuracy" stroke="#8b5cf6" fill="url(#aiGrad)" strokeWidth={2} dot={{ r: 4, fill: '#8b5cf6' }} />
                  </AreaChart>
                </ResponsiveContainer>
              </motion.div>
            </div>
            {/* Module Table */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} style={card}>
              <h4 style={{ marginBottom: 20 }}>🤖 All AI Modules Status</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {AI_METRICS.map((mod, i) => (
                  <motion.div key={mod.module} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.06 }}
                    style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 16px', borderRadius: 14, background: 'var(--bg-tertiary)' }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(79,70,229,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>🤖</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.875rem', marginBottom: 6 }}>{mod.module}</div>
                      <div style={{ height: 6, borderRadius: 3, background: 'var(--bg-glass)', overflow: 'hidden' }}>
                        <motion.div initial={{ width: 0 }} animate={{ width: `${mod.accuracy}%` }} transition={{ delay: 0.5 + i * 0.06 }}
                          style={{ height: '100%', background: mod.accuracy > 90 ? '#10b981' : '#f59e0b', borderRadius: 3 }} />
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontWeight: 900, color: mod.accuracy > 90 ? '#10b981' : '#f97316', fontFamily: 'var(--font-display)', fontSize: '1rem' }}>{mod.accuracy}%</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>{mod.avgTime} • {mod.requests.toLocaleString()} req</div>
                    </div>
                    <div style={{ padding: '3px 10px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 700, background: mod.status === 'healthy' ? 'rgba(16,185,129,0.1)' : 'rgba(249,115,22,0.1)', color: mod.status === 'healthy' ? '#10b981' : '#f97316', flexShrink: 0 }}>
                      {mod.status === 'healthy' ? '✅ Healthy' : '⚠️ Warning'}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* ── Complaint Clustering ── */}
        {activeSection === 'clustering' && (
          <motion.div key="clustering" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={card}>
              <h3 style={{ marginBottom: 6 }}>🔗 Smart Complaint Clustering</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 20 }}>AI groups related complaints from the same area into actionable clusters for batch resolution.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {CLUSTERS.map((cluster, i) => (
                  <motion.div key={cluster.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                    style={{ padding: '20px', borderRadius: 18, background: 'var(--bg-tertiary)', border: `1px solid ${cluster.color}30` }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <span style={{ padding: '2px 10px', borderRadius: 20, background: `${cluster.color}20`, color: cluster.color, fontSize: '0.75rem', fontWeight: 800 }}>{cluster.id}</span>
                          <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{cluster.category} Cluster</span>
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>📍 {cluster.area}</div>
                      </div>
                      <div style={{ padding: '4px 14px', borderRadius: 20, background: cluster.trend.startsWith('+') ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)', color: cluster.trend.startsWith('+') ? '#ef4444' : '#10b981', fontWeight: 700, fontSize: '0.85rem' }}>
                        {cluster.trend} this week
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
                      {[
                        { label: 'Total Complaints', value: cluster.complaints, icon: '📋' },
                        { label: 'Affected Citizens', value: cluster.citizens, icon: '👥' },
                        { label: 'Avg Severity', value: `${cluster.avgSeverity}/100`, icon: '🌡️' },
                      ].map(stat => (
                        <div key={stat.label} style={{ padding: '12px', borderRadius: 12, background: 'var(--bg-glass)', textAlign: 'center' }}>
                          <div style={{ fontSize: '1rem', marginBottom: 4 }}>{stat.icon}</div>
                          <div style={{ fontSize: '1.4rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: cluster.color }}>{stat.value}</div>
                          <div style={{ fontSize: '0.68rem', color: 'var(--text-tertiary)' }}>{stat.label}</div>
                        </div>
                      ))}
                    </div>
                    {/* Mini trend bar */}
                    <div style={{ marginBottom: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-tertiary)', marginBottom: 4 }}>
                        <span>Severity Score</span><span>{cluster.avgSeverity}/100</span>
                      </div>
                      <div style={{ height: 8, borderRadius: 4, background: 'var(--bg-glass)', overflow: 'hidden' }}>
                        <motion.div initial={{ width: 0 }} animate={{ width: `${cluster.avgSeverity}%` }} transition={{ duration: 1.2, delay: i * 0.1 }}
                          style={{ height: '100%', background: cluster.color, borderRadius: 4 }} />
                      </div>
                    </div>
                    <button style={{ padding: '8px 20px', borderRadius: 10, background: `${cluster.color}20`, border: `1px solid ${cluster.color}40`, color: cluster.color, fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', fontFamily: 'var(--font-primary)' }}>
                      View All {cluster.complaints} Complaints →
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ── AI Forecast ── */}
        {activeSection === 'forecast' && (
          <motion.div key="forecast" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={card}>
              <h3 style={{ marginBottom: 6 }}>📈 AI Complaint Forecast</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 20 }}>Predictive analytics for complaint volume. AI model trained on 3 years of historical data.</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px,1fr))', gap: 12, marginBottom: 24 }}>
                {[
                  { label: 'Next 7 Days', value: '322', icon: '📅', color: '#4f46e5', note: 'complaints predicted' },
                  { label: 'Next Month', value: '1,840', icon: '📆', color: '#8b5cf6', note: 'estimated total' },
                  { label: 'Monsoon Season', value: '4,200+', icon: '🌧️', color: '#06b6d4', note: 'Jun–Aug surge' },
                  { label: 'Festival Season', value: '2,800', icon: '🎉', color: '#f59e0b', note: 'Oct–Nov spike' },
                ].map(p => (
                  <div key={p.label} style={{ padding: '16px', borderRadius: 16, background: 'var(--bg-tertiary)', border: `1px solid ${p.color}30`, textAlign: 'center' }}>
                    <div style={{ fontSize: '1.5rem', marginBottom: 6 }}>{p.icon}</div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: p.color }}>{p.value}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-primary)', fontWeight: 600 }}>{p.label}</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)' }}>{p.note}</div>
                  </div>
                ))}
              </div>
              <h4 style={{ marginBottom: 14 }}>📅 Weekly Prediction vs Actual</h4>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={FORECAST_WEEKLY}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.1)" />
                  <XAxis dataKey="day" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: 'var(--glass-border)', borderRadius: 10 }} />
                  <Legend />
                  <Bar dataKey="predicted" name="AI Predicted" fill="#4f46e5" radius={[6,6,0,0]} fillOpacity={0.7} />
                  <Bar dataKey="actual" name="Actual" fill="#10b981" radius={[6,6,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div style={card}>
              <h4 style={{ marginBottom: 20 }}>🌧️ Seasonal Complaint Forecast (12 Months)</h4>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={FORECAST_SEASONAL}>
                  <defs>
                    <linearGradient id="seasonGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.1)" />
                  <XAxis dataKey="month" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: 'var(--glass-border)', borderRadius: 10 }} />
                  <Area type="monotone" dataKey="complaints" name="Predicted Complaints" stroke="#06b6d4" fill="url(#seasonGrad)" strokeWidth={2} dot={{ r: 4, fill: '#06b6d4' }} />
                </AreaChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
                {[
                  { season: '❄️ Winter', color: '#06b6d4', note: 'Low volume' },
                  { season: '☀️ Summer', color: '#f97316', note: 'Moderate' },
                  { season: '🌧️ Monsoon', color: '#3b82f6', note: 'Peak volume' },
                  { season: '🎉 Festival', color: '#f59e0b', note: 'High volume' },
                ].map(s => (
                  <div key={s.season} style={{ padding: '6px 14px', borderRadius: 20, background: `${s.color}15`, color: s.color, fontSize: '0.78rem', fontWeight: 700 }}>
                    {s.season}: {s.note}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ── Maintenance Recommendations ── */}
        {activeSection === 'maintenance' && (
          <motion.div key="maintenance" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={card}>
              <h3 style={{ marginBottom: 6 }}>🔧 AI Preventive Maintenance Recommendations</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 20 }}>AI-generated maintenance schedule based on complaint patterns, seasonal data, and infrastructure age.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {MAINTENANCE_RECS.map((rec, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                    style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px', borderRadius: 16, background: 'var(--bg-tertiary)', border: `1px solid ${PRIORITY_COLORS[rec.priority]}30` }}>
                    <div style={{ width: 44, height: 44, borderRadius: 14, background: `${PRIORITY_COLORS[rec.priority]}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', flexShrink: 0 }}>
                      {rec.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9rem', marginBottom: 4 }}>{rec.action}</div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>📂 {rec.category}</span>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>📅 ETA: {rec.eta}</span>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontWeight: 800, color: '#10b981', fontSize: '0.9rem', marginBottom: 4 }}>{rec.cost}</div>
                      <span style={{ padding: '2px 10px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 700, background: `${PRIORITY_COLORS[rec.priority]}20`, color: PRIORITY_COLORS[rec.priority] }}>
                        {rec.priority.toUpperCase()}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ── Resource Optimization ── */}
        {activeSection === 'resources' && (
          <motion.div key="resources" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={card}>
              <h3 style={{ marginBottom: 6 }}>👷 AI Resource Optimization</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 20 }}>AI-calculated resource requirements for all pending and upcoming complaints this week.</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px,1fr))', gap: 16, marginBottom: 24 }}>
                {RESOURCES.map((r, i) => (
                  <motion.div key={r.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} whileHover={{ y: -4 }}
                    style={{ padding: '20px', borderRadius: 18, background: 'var(--bg-tertiary)', border: `1px solid ${r.color}30`, textAlign: 'center' }}>
                    <div style={{ fontSize: '1.8rem', marginBottom: 8 }}>{r.icon}</div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: r.color }}>{r.value}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-primary)', fontWeight: 600 }}>{r.label}</div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-tertiary)' }}>{r.unit}</div>
                  </motion.div>
                ))}
              </div>
              {/* Priority Matrix */}
              <h4 style={{ marginBottom: 14 }}>🎯 Repair Priority Matrix</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { area: 'East Ward 7 — Road Collapse', priority: 1, workers: 8, days: 3 },
                  { area: 'Central Zone — Water Main', priority: 2, workers: 5, days: 2 },
                  { area: 'North Colony — Garbage', priority: 3, workers: 3, days: 1 },
                  { area: 'West Block — Streetlight', priority: 4, workers: 2, days: 1 },
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 12, background: 'var(--bg-glass)' }}>
                    <div style={{ width: 32, height: 32, borderRadius: 10, background: ['#ef4444','#f97316','#f59e0b','#10b981'][i] + '20', color: ['#ef4444','#f97316','#f59e0b','#10b981'][i], display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, flexShrink: 0 }}>
                      #{item.priority}
                    </div>
                    <div style={{ flex: 1, fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{item.area}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>👷 {item.workers} workers • 📅 {item.days}d</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ── Daily Briefing ── */}
        {activeSection === 'briefing' && (
          <motion.div key="briefing" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Daily Briefing */}
            <div style={{ ...card, background: 'linear-gradient(135deg, rgba(79,70,229,0.08) 0%, rgba(139,92,246,0.05) 100%)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>☀️</div>
                <div>
                  <h3 style={{ margin: 0 }}>AI Daily Briefing</h3>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px,1fr))', gap: 12, marginBottom: 20 }}>
                {[
                  { label: 'High Priority Today', value: '4', color: '#ef4444', icon: '🚨' },
                  { label: 'SLA Violations', value: '2', color: '#f97316', icon: '⏰' },
                  { label: 'Officers Available', value: '12/15', color: '#10b981', icon: '👮' },
                  { label: 'Predicted Today', value: '48', color: '#4f46e5', icon: '🤖' },
                ].map(stat => (
                  <div key={stat.label} style={{ padding: '16px', borderRadius: 16, background: `${stat.color}10`, border: `1px solid ${stat.color}30`, textAlign: 'center' }}>
                    <div style={{ fontSize: '1.3rem', marginBottom: 4 }}>{stat.icon}</div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: stat.color }}>{stat.value}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{stat.label}</div>
                  </div>
                ))}
              </div>
              <h4 style={{ marginBottom: 12 }}>🔴 High Priority Complaints Today</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {HIGH_PRIORITY_TODAY.map((c, i) => (
                  <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 12, background: 'var(--bg-glass)' }}>
                    <span style={{ padding: '2px 8px', borderRadius: 8, background: `${PRIORITY_COLORS[c.priority]}20`, color: PRIORITY_COLORS[c.priority], fontSize: '0.7rem', fontWeight: 800, flexShrink: 0 }}>{c.id}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{c.title}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>📍 {c.area} • {c.time}</div>
                    </div>
                    <span style={{ padding: '3px 10px', borderRadius: 20, background: `${PRIORITY_COLORS[c.priority]}15`, color: PRIORITY_COLORS[c.priority], fontSize: '0.7rem', fontWeight: 700 }}>{c.priority.toUpperCase()}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Decision Support */}
            <div style={card}>
              <h4 style={{ marginBottom: 16 }}>🧠 AI Decision Support</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {DECISION_SUPPORT.map((d, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                    style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px', borderRadius: 16, background: `${d.color}08`, border: `1px solid ${d.color}25` }}>
                    <div style={{ width: 40, height: 40, borderRadius: 12, background: `${d.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>
                      {d.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{d.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 2 }}>💡 {d.reason}</div>
                    </div>
                    <button style={{ padding: '8px 16px', borderRadius: 10, background: `${d.color}20`, border: `1px solid ${d.color}40`, color: d.color, fontWeight: 700, fontSize: '0.78rem', cursor: 'pointer', flexShrink: 0, fontFamily: 'var(--font-primary)' }}>
                      {d.action}
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
