import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, PieChart, Pie, Cell, Legend, LineChart, Line, FunnelChart, Funnel, LabelList,
} from 'recharts';
import { Download, Filter, Calendar, TrendingUp, AlertTriangle, Clock, ArrowRight } from 'lucide-react';

// ── Mock Data ─────────────────────────────────────────
const DAILY = [
  { day: 'Mon', complaints: 45, resolved: 38 }, { day: 'Tue', complaints: 62, resolved: 55 },
  { day: 'Wed', complaints: 38, resolved: 35 }, { day: 'Thu', complaints: 75, resolved: 68 },
  { day: 'Fri', complaints: 55, resolved: 48 }, { day: 'Sat', complaints: 30, resolved: 28 },
  { day: 'Sun', complaints: 20, resolved: 18 },
];

const CAT_DATA = [
  { name: 'Road Damage', value: 35, color: '#f97316' },
  { name: 'Garbage',     value: 22, color: '#10b981' },
  { name: 'Water',       value: 18, color: '#06b6d4' },
  { name: 'Electricity', value: 12, color: '#f59e0b' },
  { name: 'Other',       value: 13, color: '#8b5cf6' },
];

const SATISFACTION_DATA = [
  { month: 'Jan', score: 3.8 }, { month: 'Feb', score: 4.0 }, { month: 'Mar', score: 4.2 },
  { month: 'Apr', score: 4.1 }, { month: 'May', score: 4.4 }, { month: 'Jun', score: 4.5 },
  { month: 'Jul', score: 4.6 },
];

const LIFECYCLE = [
  { stage: 'Registration', label: '📝 Registration', avgHours: 0.2, color: '#4f46e5' },
  { stage: 'AI Processing', label: '🤖 AI Processing', avgHours: 0.05, color: '#8b5cf6' },
  { stage: 'Assignment', label: '👤 Assignment', avgHours: 3.4, color: '#06b6d4' },
  { stage: 'Acceptance', label: '✅ Acceptance', avgHours: 5.8, color: '#f59e0b' },
  { stage: 'Inspection', label: '🔍 Inspection', avgHours: 12.2, color: '#f97316' },
  { stage: 'Repair', label: '🔧 Repair', avgHours: 28.5, color: '#ef4444' },
  { stage: 'Verification', label: '🔎 Verification', avgHours: 4.1, color: '#10b981' },
  { stage: 'Closure', label: '🔒 Closure', avgHours: 1.2, color: '#64748b' },
];

const FLOW_STAGES = [
  { name: 'Registered', value: 1240, color: '#4f46e5' },
  { name: 'AI Processed', value: 1198, color: '#8b5cf6' },
  { name: 'Assigned', value: 1102, color: '#06b6d4' },
  { name: 'In Progress', value: 934, color: '#f59e0b' },
  { name: 'Resolved', value: 841, color: '#10b981' },
  { name: 'Closed', value: 798, color: '#64748b' },
];

const TREND_ALERTS = [
  { category: '🗑️ Garbage', change: +32, period: 'this month', severity: 'high', color: '#ef4444' },
  { category: '💧 Water Leaks', change: +18, period: 'this week', severity: 'medium', color: '#f97316' },
  { category: '🛣️ Road Damage', change: -12, period: 'this week', severity: 'low', color: '#10b981' },
  { category: '💡 Electricity', change: +8, period: 'this month', severity: 'medium', color: '#f59e0b' },
  { category: '🌊 Drainage', change: +45, period: 'pre-monsoon', severity: 'critical', color: '#ef4444' },
];

const SEASONAL_DATA = [
  { month: 'Jan', monsoon: 120, summer: 340, winter: 310, festival: 180 },
  { month: 'Feb', monsoon: 90, summer: 380, winter: 270, festival: 150 },
  { month: 'Mar', monsoon: 80, summer: 520, winter: 180, festival: 130 },
  { month: 'Apr', monsoon: 100, summer: 680, winter: 120, festival: 140 },
  { month: 'May', monsoon: 180, summer: 720, winter: 90, festival: 110 },
  { month: 'Jun', monsoon: 890, summer: 480, winter: 70, festival: 120 },
  { month: 'Jul', monsoon: 1240, summer: 200, winter: 60, festival: 90 },
  { month: 'Aug', monsoon: 1180, summer: 180, winter: 50, festival: 100 },
  { month: 'Sep', monsoon: 640, summer: 220, winter: 80, festival: 480 },
  { month: 'Oct', monsoon: 320, summer: 260, winter: 120, festival: 720 },
  { month: 'Nov', monsoon: 180, summer: 290, winter: 280, festival: 380 },
  { month: 'Dec', monsoon: 120, summer: 310, winter: 350, festival: 220 },
];

const LIFECYCLE_BAR = LIFECYCLE.map(l => ({ stage: l.stage.split(' ')[0], hours: l.avgHours, color: l.color }));

export default function AnalyticsOverview() {
  const [timeFilter, setTimeFilter] = useState(1);
  const [activeSection, setActiveSection] = useState<'overview' | 'lifecycle' | 'trends' | 'seasonal'>('overview');

  const card = { background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 20, padding: '24px', boxShadow: 'var(--glass-shadow)' };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload) return null;
    return (
      <div style={{ background: 'var(--bg-secondary)', border: 'var(--glass-border)', borderRadius: 10, padding: '10px 14px' }}>
        <p style={{ fontWeight: 700, marginBottom: 4 }}>{label}</p>
        {payload.map((p: any) => <p key={p.name} style={{ color: p.color || p.fill, fontSize: '0.85rem' }}>{p.name}: {p.value}</p>)}
      </div>
    );
  };

  const sections = [
    { id: 'overview',  label: '📊 Overview' },
    { id: 'lifecycle', label: '⏱️ Lifecycle' },
    { id: 'trends',    label: '📢 Trends' },
    { id: 'seasonal',  label: '🌧️ Seasonal' },
  ] as const;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ marginBottom: 4 }}>📊 Analytics Command Center</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Comprehensive complaint analytics, lifecycle timing, AI trends & seasonal predictions</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary btn-sm"><Filter size={16} /> Filter</button>
          <button className="btn btn-secondary btn-sm"><Calendar size={16} /> Date Range</button>
          <button className="btn btn-primary btn-sm"><Download size={16} /> Export PDF</button>
        </div>
      </div>

      {/* Section Nav */}
      <div style={{ display: 'flex', gap: 6, background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 16, padding: 6 }}>
        {sections.map(s => (
          <button key={s.id} onClick={() => setActiveSection(s.id)}
            style={{ padding: '8px 16px', borderRadius: 10, border: 'none', background: activeSection === s.id ? 'var(--gradient-primary)' : 'transparent', color: activeSection === s.id ? 'white' : 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer', fontSize: '0.85rem', fontFamily: 'var(--font-primary)', transition: 'all 0.2s' }}>
            {s.label}
          </button>
        ))}
      </div>

      {/* Time Filters */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {['Today', 'This Week', 'This Month', 'This Year', 'All Time'].map((f, i) => (
          <button key={f} onClick={() => setTimeFilter(i)}
            style={{ padding: '6px 16px', borderRadius: 20, border: 'var(--glass-border)', background: timeFilter === i ? 'var(--gradient-primary)' : 'var(--bg-glass)', color: timeFilter === i ? 'white' : 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', backdropFilter: 'blur(10px)', fontFamily: 'var(--font-primary)', transition: 'all 0.2s' }}>
            {f}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* ── Overview ── */}
        {activeSection === 'overview' && (
          <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={card}>
                <h4 style={{ marginBottom: 20, color: 'var(--text-primary)' }}>📅 Daily Complaint Trend</h4>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={DAILY}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.1)" />
                    <XAxis dataKey="day" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar dataKey="complaints" name="Total" fill="#4f46e5" radius={[6,6,0,0]} />
                    <Bar dataKey="resolved" name="Resolved" fill="#10b981" radius={[6,6,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={card}>
                <h4 style={{ marginBottom: 20, color: 'var(--text-primary)' }}>📂 Category Split</h4>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={CAT_DATA} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value">
                      {CAT_DATA.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip formatter={(v: any) => [`${v}%`, '']} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {CAT_DATA.map(cat => (
                    <div key={cat.name} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: cat.color }} />
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', flex: 1 }}>{cat.name}</span>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>{cat.value}%</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={card}>
              <h4 style={{ marginBottom: 20, color: 'var(--text-primary)' }}>⭐ Citizen Satisfaction Trend</h4>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={SATISFACTION_DATA}>
                  <defs>
                    <linearGradient id="satGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.1)" />
                  <XAxis dataKey="month" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[3, 5]} tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(v: any) => [`${v}/5`, 'Satisfaction']} contentStyle={{ background: 'var(--bg-secondary)', border: 'var(--glass-border)', borderRadius: 10 }} />
                  <Area type="monotone" dataKey="score" stroke="#f59e0b" fill="url(#satGrad)" strokeWidth={2} dot={{ r: 5, fill: '#f59e0b' }} />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>
          </motion.div>
        )}

        {/* ── Lifecycle Analytics ── */}
        {activeSection === 'lifecycle' && (
          <motion.div key="lifecycle" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={card}>
              <h3 style={{ marginBottom: 6 }}>⏱️ Complaint Lifecycle Analytics</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 24 }}>Average time spent at each stage of the complaint resolution process.</p>
              {/* Timeline Visual */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 28 }}>
                {LIFECYCLE.map((stage, i) => (
                  <motion.div key={stage.stage} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
                    style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{ width: 130, flexShrink: 0, textAlign: 'right' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{stage.label}</span>
                    </div>
                    <div style={{ flex: 1, height: 32, borderRadius: 8, background: 'var(--bg-tertiary)', overflow: 'hidden', position: 'relative' }}>
                      <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, (stage.avgHours / 30) * 100)}%` }} transition={{ duration: 1, delay: i * 0.07 + 0.2 }}
                        style={{ height: '100%', background: `linear-gradient(90deg, ${stage.color}, ${stage.color}99)`, borderRadius: 8, display: 'flex', alignItems: 'center', paddingLeft: 10 }}>
                        <span style={{ color: 'white', fontSize: '0.75rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
                          {stage.avgHours < 1 ? `${Math.round(stage.avgHours * 60)}m` : `${stage.avgHours}h`}
                        </span>
                      </motion.div>
                    </div>
                  </motion.div>
                ))}
              </div>
              <h4 style={{ marginBottom: 16 }}>📊 Avg Hours Per Stage</h4>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={LIFECYCLE_BAR}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.1)" />
                  <XAxis dataKey="stage" tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} axisLine={false} tickLine={false} unit="h" />
                  <Tooltip formatter={(v: any) => [`${v}h`, 'Avg Duration']} contentStyle={{ background: 'var(--bg-secondary)', border: 'var(--glass-border)', borderRadius: 10 }} />
                  <Bar dataKey="hours" name="Avg Hours" radius={[6,6,0,0]}>
                    {LIFECYCLE_BAR.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Complaint Flow */}
            <div style={card}>
              <h4 style={{ marginBottom: 6 }}>🔀 Complaint Flow Diagram</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 20 }}>How complaints flow through the system — showing drop-off at each stage.</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 0, overflowX: 'auto', paddingBottom: 12 }}>
                {FLOW_STAGES.map((stage, i) => (
                  <React.Fragment key={stage.name}>
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 110, gap: 8 }}>
                      <div style={{ width: `${60 + (stage.value / 1240) * 40}px`, height: `${40 + (stage.value / 1240) * 60}px`, borderRadius: 12, background: `${stage.color}25`, border: `2px solid ${stage.color}50`, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s' }}>
                        <span style={{ fontWeight: 900, fontFamily: 'var(--font-display)', color: stage.color, fontSize: '1rem' }}>{stage.value}</span>
                      </div>
                      <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)', textAlign: 'center' }}>{stage.name}</span>
                      {i > 0 && (
                        <span style={{ fontSize: '0.65rem', color: '#ef4444', fontWeight: 700 }}>
                          -{Math.round(((FLOW_STAGES[i-1].value - stage.value) / FLOW_STAGES[i-1].value) * 100)}% drop
                        </span>
                      )}
                    </motion.div>
                    {i < FLOW_STAGES.length - 1 && (
                      <div style={{ color: 'var(--text-tertiary)', flexShrink: 0, padding: '0 4px' }}>→</div>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ── AI Trend Detection ── */}
        {activeSection === 'trends' && (
          <motion.div key="trends" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={card}>
              <h3 style={{ marginBottom: 6 }}>📢 AI Trend Detection</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 20 }}>AI-detected complaint spikes and drops across categories. Automatically flagged for attention.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {TREND_ALERTS.map((alert, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                    style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '18px', borderRadius: 16, background: `${alert.color}08`, border: `1px solid ${alert.color}30` }}>
                    <div style={{ width: 48, height: 48, borderRadius: 14, background: `${alert.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0 }}>
                      {alert.category.split(' ')[0]}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.95rem', marginBottom: 4 }}>
                        {alert.category.split(' ').slice(1).join(' ')} complaints
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        Detected significant change {alert.period}
                      </div>
                    </div>
                    <div style={{ textAlign: 'center', flexShrink: 0 }}>
                      <div style={{ fontSize: '1.8rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: alert.color }}>
                        {alert.change > 0 ? '+' : ''}{alert.change}%
                      </div>
                      <div style={{ fontSize: '0.7rem', color: alert.color, fontWeight: 700 }}>
                        {alert.change > 0 ? '📈 Increased' : '📉 Decreased'}
                      </div>
                    </div>
                    <div style={{ padding: '4px 14px', borderRadius: 20, fontWeight: 800, fontSize: '0.72rem', background: `${alert.color}20`, color: alert.color, flexShrink: 0 }}>
                      {alert.severity.toUpperCase()}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ── Seasonal Analysis ── */}
        {activeSection === 'seasonal' && (
          <motion.div key="seasonal" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={card}>
              <h3 style={{ marginBottom: 6 }}>🌧️ Seasonal Complaint Prediction</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 24 }}>AI-predicted complaint volumes by season across the year. Plan resources accordingly.</p>
              {/* Season badges */}
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 }}>
                {[
                  { label: '🌧️ Monsoon', note: 'Jun–Aug: Peak complaints — drainage, flooding', color: '#3b82f6' },
                  { label: '☀️ Summer', note: 'Mar–May: Heat-related, water shortage', color: '#f97316' },
                  { label: '❄️ Winter', note: 'Nov–Feb: Low volume, road wear', color: '#06b6d4' },
                  { label: '🎉 Festival', note: 'Sep–Oct: Garbage, public space issues', color: '#f59e0b' },
                ].map(s => (
                  <div key={s.label} style={{ padding: '8px 16px', borderRadius: 12, background: `${s.color}12`, border: `1px solid ${s.color}30` }}>
                    <div style={{ fontWeight: 700, color: s.color, fontSize: '0.85rem' }}>{s.label}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>{s.note}</div>
                  </div>
                ))}
              </div>
              <ResponsiveContainer width="100%" height={320}>
                <AreaChart data={SEASONAL_DATA}>
                  <defs>
                    <linearGradient id="monsoonGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} /><stop offset="95%" stopColor="#3b82f6" stopOpacity={0} /></linearGradient>
                    <linearGradient id="summerGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f97316" stopOpacity={0.3} /><stop offset="95%" stopColor="#f97316" stopOpacity={0} /></linearGradient>
                    <linearGradient id="winterGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#06b6d4" stopOpacity={0.2} /><stop offset="95%" stopColor="#06b6d4" stopOpacity={0} /></linearGradient>
                    <linearGradient id="festivalGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} /><stop offset="95%" stopColor="#f59e0b" stopOpacity={0} /></linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.1)" />
                  <XAxis dataKey="month" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: 'var(--glass-border)', borderRadius: 10 }} />
                  <Legend />
                  <Area type="monotone" dataKey="monsoon" name="🌧️ Monsoon" stroke="#3b82f6" fill="url(#monsoonGrad)" strokeWidth={2} />
                  <Area type="monotone" dataKey="summer" name="☀️ Summer" stroke="#f97316" fill="url(#summerGrad)" strokeWidth={2} />
                  <Area type="monotone" dataKey="winter" name="❄️ Winter" stroke="#06b6d4" fill="url(#winterGrad)" strokeWidth={2} />
                  <Area type="monotone" dataKey="festival" name="🎉 Festival" stroke="#f59e0b" fill="url(#festivalGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
