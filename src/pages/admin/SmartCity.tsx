import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, TrendingUp, TrendingDown, Award, Building2, Users, MapPin, BarChart2, Shield } from 'lucide-react';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

// ── Mock Data ─────────────────────────────────────────
const HEALTH_METRICS = [
  { label: 'Road Health',    score: 78, icon: '🛣️', color: '#f97316', trend: '+3%', desc: '12 repairs pending' },
  { label: 'Drainage',      score: 85, icon: '🌊', color: '#06b6d4', trend: '+8%', desc: 'Pre-monsoon cleaned' },
  { label: 'Street Lighting',score: 91, icon: '💡', color: '#f59e0b', trend: '+2%', desc: '45 faults resolved' },
  { label: 'Sanitation',    score: 94, icon: '🧹', color: '#10b981', trend: '+5%', desc: 'All zones clean' },
  { label: 'Water Supply',  score: 82, icon: '💧', color: '#3b82f6', trend: '-1%', desc: '2 pipe issues' },
  { label: 'Green Spaces',  score: 88, icon: '🌳', color: '#22c55e', trend: '+4%', desc: '120 trees trimmed' },
];

const OVERALL_SCORE = Math.round(HEALTH_METRICS.reduce((a, m) => a + m.score, 0) / HEALTH_METRICS.length);

const WARD_RANKINGS = [
  { rank: 1,  ward: 'Pattambi Municipal',   district: 'Palakkad', complaints: 12, resolved: 12, resTime: '1.2d', satisfaction: 4.9, score: 98, trend: '🔼' },
  { rank: 2,  ward: 'Thrissur Corporation', district: 'Thrissur', complaints: 28, resolved: 27, resTime: '1.5d', satisfaction: 4.7, score: 95, trend: '🔼' },
  { rank: 3,  ward: 'Kozhikode North',      district: 'Kozhikode',complaints: 31, resolved: 29, resTime: '1.8d', satisfaction: 4.6, score: 93, trend: '➡️' },
  { rank: 4,  ward: 'Ernakulam South',      district: 'Ernakulam',complaints: 45, resolved: 41, resTime: '2.1d', satisfaction: 4.4, score: 90, trend: '🔼' },
  { rank: 5,  ward: 'Thiruvananthapuram Central', district: 'TVM', complaints: 52, resolved: 46, resTime: '2.4d', satisfaction: 4.3, score: 88, trend: '🔽' },
  { rank: 6,  ward: 'Kannur Municipality',  district: 'Kannur',   complaints: 38, resolved: 33, resTime: '2.8d', satisfaction: 4.1, score: 84, trend: '➡️' },
  { rank: 7,  ward: 'Malappuram Town',      district: 'Malappuram',complaints: 41, resolved: 35, resTime: '3.1d', satisfaction: 4.0, score: 81, trend: '🔼' },
  { rank: 8,  ward: 'Palakkad Municipality',district: 'Palakkad', complaints: 35, resolved: 29, resTime: '3.4d', satisfaction: 3.8, score: 77, trend: '🔽' },
  { rank: 9,  ward: 'Kasaragod Ward 3',     district: 'Kasaragod',complaints: 29, resolved: 23, resTime: '3.8d', satisfaction: 3.6, score: 73, trend: '🔽' },
  { rank: 10, ward: 'Wayanad North Block',  district: 'Wayanad',  complaints: 22, resolved: 17, resTime: '4.2d', satisfaction: 3.4, score: 68, trend: '🔽' },
];

const TOP_DEPARTMENTS = [
  { name: 'Sanitation Dept', resolved: 342, avgTime: '1.1d', score: 4.8, color: '#10b981' },
  { name: 'Electricity Board', resolved: 289, avgTime: '1.4d', score: 4.6, color: '#f59e0b' },
  { name: 'Water Authority', resolved: 256, avgTime: '1.8d', score: 4.4, color: '#06b6d4' },
  { name: 'Public Works Dept', resolved: 198, avgTime: '2.2d', score: 4.2, color: '#8b5cf6' },
  { name: 'Town Planning', resolved: 145, avgTime: '2.8d', score: 4.0, color: '#f97316' },
];

const TOP_OFFICERS = [
  { name: 'Rajesh Kumar',  dept: 'Public Works', resolved: 48, avgTime: '1.1d', rating: 4.9, avatar: 'R', color: '#4f46e5' },
  { name: 'Priya Menon',   dept: 'Sanitation',   resolved: 44, avgTime: '1.3d', rating: 4.8, avatar: 'P', color: '#10b981' },
  { name: 'Arjun Nair',    dept: 'Electricity',  resolved: 41, avgTime: '1.5d', rating: 4.7, avatar: 'A', color: '#f97316' },
  { name: 'Deepa Thomas',  dept: 'Water Dept',   resolved: 38, avgTime: '1.8d', rating: 4.6, avatar: 'D', color: '#8b5cf6' },
  { name: 'Suresh Pillai', dept: 'Town Planning',resolved: 35, avgTime: '2.0d', rating: 4.5, avatar: 'S', color: '#06b6d4' },
];

const TOP_CITIZENS = [
  { name: 'Anita Sharma',  badges: 8, reports: 32, karma: 1850, badge: '🏆', color: '#f59e0b' },
  { name: 'Ravi Krishnan', badges: 6, reports: 28, karma: 1640, badge: '🥈', color: '#94a3b8' },
  { name: 'Meena Jose',    badges: 5, reports: 24, karma: 1420, badge: '🥉', color: '#f97316' },
  { name: 'Anil Varma',    badges: 4, reports: 21, karma: 1280, badge: '🌟', color: '#10b981' },
  { name: 'Lakshmi Devi',  badges: 3, reports: 18, karma: 1100, badge: '⭐', color: '#8b5cf6' },
];

const RADAR_DATA = HEALTH_METRICS.map(m => ({ metric: m.label.split(' ')[0], A: m.score }));

const WARD_BAR = WARD_RANKINGS.slice(0, 8).map(w => ({ ward: w.ward.split(' ')[0], score: w.score }));

export default function SmartCity() {
  const [activeTab, setActiveTab] = useState<'health' | 'ranking' | 'leaderboard'>('health');

  const card = { background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 20, padding: '24px', boxShadow: 'var(--glass-shadow)' };
  const scoreColor = (s: number) => s >= 90 ? '#10b981' : s >= 75 ? '#f59e0b' : s >= 60 ? '#f97316' : '#ef4444';

  const tabs = [
    { id: 'health',      label: '🏙️ City Health Index' },
    { id: 'ranking',     label: '🏆 Ward Ranking' },
    { id: 'leaderboard', label: '🥇 Leaderboard' },
  ] as const;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      {/* Header */}
      <div>
        <h2 style={{ marginBottom: 4, display: 'flex', alignItems: 'center', gap: 10 }}>
          <Building2 size={28} style={{ color: '#06b6d4' }} /> Smart City Dashboard
        </h2>
        <p style={{ color: 'var(--text-secondary)' }}>Real-time city health, ward rankings, and performance leaderboard</p>
      </div>

      {/* Tab Nav */}
      <div style={{ display: 'flex', gap: 6, background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 16, padding: 6 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            style={{ padding: '10px 20px', borderRadius: 10, border: 'none', background: activeTab === t.id ? 'var(--gradient-primary)' : 'transparent', color: activeTab === t.id ? 'white' : 'var(--text-secondary)', fontWeight: 700, cursor: 'pointer', fontSize: '0.875rem', fontFamily: 'var(--font-primary)', transition: 'all 0.2s', boxShadow: activeTab === t.id ? '0 4px 12px rgba(79,70,229,0.3)' : 'none' }}>
            {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* ── City Health Index ── */}
        {activeTab === 'health' && (
          <motion.div key="health" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Overall Score Hero */}
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              style={{ ...card, background: 'linear-gradient(135deg, rgba(6,182,212,0.12) 0%, rgba(79,70,229,0.12) 100%)', textAlign: 'center', padding: '40px 24px' }}>
              <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-tertiary)', letterSpacing: '0.1em', marginBottom: 16 }}>🏙️ OVERALL SMART CITY SCORE</div>
              <div style={{ position: 'relative', display: 'inline-block', marginBottom: 16 }}>
                <svg width="180" height="180" style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx="90" cy="90" r="70" fill="none" stroke="rgba(100,116,139,0.15)" strokeWidth="14" />
                  <motion.circle cx="90" cy="90" r="70" fill="none" stroke="#06b6d4" strokeWidth="14"
                    strokeDasharray={`${2 * Math.PI * 70}`}
                    initial={{ strokeDashoffset: 2 * Math.PI * 70 }}
                    animate={{ strokeDashoffset: (2 * Math.PI * 70) * (1 - OVERALL_SCORE / 100) }}
                    transition={{ duration: 2, ease: 'easeOut' }}
                    strokeLinecap="round" />
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
                    style={{ fontSize: '3.5rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#06b6d4', lineHeight: 1 }}>
                    {OVERALL_SCORE}
                  </motion.div>
                  <div style={{ fontSize: '1rem', color: 'var(--text-tertiary)', fontWeight: 600 }}>/ 100</div>
                </div>
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 }}>🌟 Excellent City Performance</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Based on 6 infrastructure health metrics across all wards</div>
            </motion.div>

            {/* Category Scores */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
              {HEALTH_METRICS.map((m, i) => (
                <motion.div key={m.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} whileHover={{ y: -4 }}
                  style={{ padding: '20px', borderRadius: 18, background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: `1px solid ${m.color}30`, boxShadow: 'var(--glass-shadow)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: '1.5rem' }}>{m.icon}</span>
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{m.label}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>{m.desc}</div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '1.6rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: m.color, lineHeight: 1 }}>{m.score}</div>
                      <div style={{ fontSize: '0.68rem', color: m.trend.startsWith('+') ? '#10b981' : '#ef4444', fontWeight: 700 }}>{m.trend} ↗</div>
                    </div>
                  </div>
                  <div style={{ height: 8, borderRadius: 4, background: 'var(--bg-tertiary)', overflow: 'hidden' }}>
                    <motion.div initial={{ width: 0 }} animate={{ width: `${m.score}%` }} transition={{ duration: 1.2, delay: i * 0.07 + 0.2, ease: 'easeOut' }}
                      style={{ height: '100%', background: `linear-gradient(90deg, ${m.color}, ${m.color}aa)`, borderRadius: 4 }} />
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Radar + Bar */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              <div style={card}>
                <h4 style={{ marginBottom: 20 }}>🕸️ City Health Radar</h4>
                <ResponsiveContainer width="100%" height={260}>
                  <RadarChart data={RADAR_DATA}>
                    <PolarGrid stroke="rgba(100,116,139,0.2)" />
                    <PolarAngleAxis dataKey="metric" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                    <Radar name="Score" dataKey="A" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.25} strokeWidth={2} dot={{ r: 4, fill: '#06b6d4' }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <div style={card}>
                <h4 style={{ marginBottom: 20 }}>📊 Top Ward Scores</h4>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={WARD_BAR} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.1)" />
                    <XAxis type="number" domain={[0,100]} tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="ward" tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
                    <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: 'var(--glass-border)', borderRadius: 10 }} />
                    <Bar dataKey="score" name="Score" fill="#4f46e5" radius={[0,8,8,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>
        )}

        {/* ── Ward Ranking ── */}
        {activeTab === 'ranking' && (
          <motion.div key="ranking" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div style={card}>
              <h3 style={{ marginBottom: 6 }}>🏆 Ward / Municipality Ranking</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 20 }}>Ranked by complaint count, resolution speed, and citizen satisfaction score.</p>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--bg-tertiary)' }}>
                      {['Rank','Ward / Municipality','District','Complaints','Resolved','Avg Time','Satisfaction','Score','Trend'].map(h => (
                        <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-tertiary)', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>{h.toUpperCase()}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {WARD_RANKINGS.map((w, i) => (
                      <motion.tr key={w.rank} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                        style={{ borderBottom: '1px solid var(--bg-tertiary)', background: i < 3 ? `rgba(${['245,158,11','148,163,184','249,115,22'][i]},0.04)` : 'transparent' }}>
                        <td style={{ padding: '12px', fontWeight: 900, fontFamily: 'var(--font-display)' }}>
                          <span style={{ fontSize: '1.2rem' }}>{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${w.rank}`}</span>
                        </td>
                        <td style={{ padding: '12px', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{w.ward}</td>
                        <td style={{ padding: '12px', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{w.district}</td>
                        <td style={{ padding: '12px', textAlign: 'center', fontWeight: 700 }}>{w.complaints}</td>
                        <td style={{ padding: '12px', textAlign: 'center', color: '#10b981', fontWeight: 700 }}>{w.resolved}</td>
                        <td style={{ padding: '12px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{w.resTime}</td>
                        <td style={{ padding: '12px', textAlign: 'center' }}>
                          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
                            ⭐ <span style={{ fontWeight: 700 }}>{w.satisfaction}</span>
                          </span>
                        </td>
                        <td style={{ padding: '12px', textAlign: 'center' }}>
                          <span style={{ padding: '4px 12px', borderRadius: 20, fontWeight: 800, fontSize: '0.85rem', background: `${scoreColor(w.score)}20`, color: scoreColor(w.score) }}>{w.score}</span>
                        </td>
                        <td style={{ padding: '12px', textAlign: 'center', fontSize: '1rem' }}>{w.trend}</td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* ── Leaderboard ── */}
        {activeTab === 'leaderboard' && (
          <motion.div key="leaderboard" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px,1fr))', gap: 24 }}>
              {/* Top Departments */}
              <div style={card}>
                <h4 style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}><Building2 size={18} style={{ color: '#4f46e5' }} /> 🏢 Top Departments</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {TOP_DEPARTMENTS.map((d, i) => (
                    <motion.div key={d.name} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                      style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px', borderRadius: 14, background: 'var(--bg-tertiary)' }}>
                      <div style={{ width: 32, height: 32, borderRadius: 10, background: `${d.color}20`, color: d.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '0.9rem', flexShrink: 0 }}>#{i+1}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{d.name}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>✅ {d.resolved} resolved • ⏱ {d.avgTime}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 2, color: '#f59e0b', fontWeight: 700, fontSize: '0.85rem' }}>⭐ {d.score}</div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Top Officers */}
              <div style={card}>
                <h4 style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}><Shield size={18} style={{ color: '#10b981' }} /> 👮 Top Officers</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {TOP_OFFICERS.map((o, i) => (
                    <motion.div key={o.name} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                      style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px', borderRadius: 14, background: 'var(--bg-tertiary)' }}>
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: `linear-gradient(135deg, ${o.color}, ${o.color}aa)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: 'white', flexShrink: 0 }}>{o.avatar}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{o.name}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>{o.dept} • ✅ {o.resolved} • ⏱ {o.avgTime}</div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f59e0b' }}>⭐ {o.rating}</div>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)' }}>#{i+1}</div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            {/* Top Citizens */}
            <div style={card}>
              <h4 style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}><Award size={18} style={{ color: '#f59e0b' }} /> 🏅 Top Citizens — Clean City Heroes</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px,1fr))', gap: 14 }}>
                {TOP_CITIZENS.map((c, i) => (
                  <motion.div key={c.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} whileHover={{ y: -4 }}
                    style={{ padding: '20px', borderRadius: 18, background: 'var(--bg-tertiary)', border: `1px solid ${c.color}30`, textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', marginBottom: 8 }}>{c.badge}</div>
                    <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '0.95rem', marginBottom: 4 }}>{c.name}</div>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 16, fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 10 }}>
                      <span>📋 {c.reports} Reports</span>
                      <span>🏅 {c.badges} Badges</span>
                    </div>
                    <div style={{ padding: '4px 16px', borderRadius: 20, background: `${c.color}20`, color: c.color, fontWeight: 800, fontSize: '0.85rem', display: 'inline-block' }}>
                      ✨ {c.karma.toLocaleString()} Karma
                    </div>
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
