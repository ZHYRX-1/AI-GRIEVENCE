import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Clock, CheckCircle, Navigation, Truck, Activity, Calendar, FileText, Download } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

// ── Mock Data ─────────────────────────────────────────
const WORK_LOG = [
  { id: 'GRV-002', title: 'Streetlight repair', location: 'Main St, North Zone', status: 'Completed', time: '09:30', duration: '45 min', distance: '2.3 km' },
  { id: 'GRV-005', title: 'Manhole cover fix', location: 'Block C, South Area', status: 'Completed', time: '11:00', duration: '30 min', distance: '1.8 km' },
  { id: 'GRV-009', title: 'Pothole repair inspection', location: 'East Ward 7', status: 'In Progress', time: '13:15', duration: '20 min (ongoing)', distance: '3.1 km' },
  { id: 'GRV-011', title: 'Water pipe check', location: 'Central Zone', status: 'Pending', time: '15:00', duration: '—', distance: '1.4 km' },
];

const WEEKLY_DATA = [
  { day: 'Mon', completed: 4, visited: 5 }, { day: 'Tue', completed: 3, visited: 4 },
  { day: 'Wed', completed: 5, visited: 6 }, { day: 'Thu', completed: 2, visited: 3 },
  { day: 'Fri', completed: 6, visited: 7 }, { day: 'Sat', completed: 2, visited: 3 },
];

const MONTHLY_REPORT = [
  { month: 'May', resolved: 38, distance: 112 }, { month: 'Jun', resolved: 44, distance: 134 },
  { month: 'Jul', resolved: 41, distance: 128 },
];

const ROUTE_HISTORY = [
  { time: '08:30', action: '📍 GPS Check-in', location: 'Municipal Office, Palakkad', type: 'checkin' },
  { time: '09:15', action: '🚗 Departed to site', location: 'En route to Main St', type: 'travel' },
  { time: '09:30', action: '🔧 Started work', location: 'Main St, North Zone', type: 'work' },
  { time: '10:15', action: '✅ Completed repair', location: 'Main St, North Zone', type: 'done' },
  { time: '10:30', action: '🚗 Departed to site', location: 'En route to Block C', type: 'travel' },
  { time: '11:00', action: '🔧 Started work', location: 'Block C, South Area', type: 'work' },
  { time: '11:30', action: '✅ Completed task', location: 'Block C, South Area', type: 'done' },
  { time: '12:00', action: '🍽️ Lunch break', location: 'Municipal Canteen', type: 'break' },
  { time: '13:15', action: '🔧 Started inspection', location: 'East Ward 7', type: 'work' },
];

const TYPE_COLORS: Record<string, string> = {
  checkin: '#4f46e5', travel: '#f59e0b', work: '#8b5cf6', done: '#10b981', break: '#64748b',
};

export default function OfficerAttendance() {
  const [checkedIn, setCheckedIn] = useState(false);
  const [checkInTime, setCheckInTime] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'today' | 'history' | 'report'>('today');
  const [loading, setLoading] = useState(false);

  const handleCheckIn = () => {
    setLoading(true);
    setTimeout(() => {
      setCheckedIn(true);
      setCheckInTime(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
      setLoading(false);
    }, 1500);
  };
  const handleCheckOut = () => {
    setLoading(true);
    setTimeout(() => { setCheckedIn(false); setCheckInTime(null); setLoading(false); }, 1500);
  };

  const card = { background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 20, padding: '24px', boxShadow: 'var(--glass-shadow)' };

  const tabs = [
    { id: 'today',   label: '📅 Today' },
    { id: 'history', label: '🗺️ Route History' },
    { id: 'report',  label: '📊 Work Report' },
  ] as const;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div>
        <h2 style={{ marginBottom: 4, display: 'flex', alignItems: 'center', gap: 10 }}>
          <MapPin size={26} style={{ color: '#4f46e5' }} /> Smart Attendance
        </h2>
        <p style={{ color: 'var(--text-secondary)' }}>GPS-based field attendance, route tracking, and auto-generated work logs</p>
      </div>

      {/* GPS Check-in Card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        style={{ ...card, background: checkedIn ? 'linear-gradient(135deg, rgba(16,185,129,0.1) 0%, rgba(6,182,212,0.08) 100%)' : 'linear-gradient(135deg, rgba(79,70,229,0.1) 0%, rgba(139,92,246,0.08) 100%)', border: `1px solid ${checkedIn ? 'rgba(16,185,129,0.3)' : 'rgba(79,70,229,0.3)'}` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <motion.div animate={{ scale: checkedIn ? [1, 1.1, 1] : 1 }} transition={{ repeat: checkedIn ? Infinity : 0, duration: 2 }}
              style={{ width: 64, height: 64, borderRadius: 20, background: checkedIn ? 'rgba(16,185,129,0.2)' : 'rgba(79,70,229,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>
              {checkedIn ? '📍' : '📵'}
            </motion.div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: 4 }}>
                {checkedIn ? '🟢 Checked In' : '⚪ Not Checked In'}
              </div>
              {checkedIn && checkInTime && (
                <div style={{ fontSize: '0.85rem', color: '#10b981' }}>Since {checkInTime} • GPS Verified ✅</div>
              )}
              {!checkedIn && (
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>GPS location required for attendance</div>
              )}
              <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: 4 }}>📍 Municipal Office, Palakkad</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {!checkedIn ? (
              <button onClick={handleCheckIn} disabled={loading}
                style={{ padding: '12px 28px', borderRadius: 14, background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', border: 'none', color: 'white', fontWeight: 800, fontSize: '0.95rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-primary)', opacity: loading ? 0.7 : 1 }}>
                {loading ? '📡 Locating...' : '📍 GPS Check-In'}
              </button>
            ) : (
              <button onClick={handleCheckOut} disabled={loading}
                style={{ padding: '12px 28px', borderRadius: 14, background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)', color: '#ef4444', fontWeight: 800, fontSize: '0.95rem', cursor: 'pointer', fontFamily: 'var(--font-primary)' }}>
                {loading ? 'Processing...' : '🏁 Check-Out'}
              </button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Today Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px,1fr))', gap: 14 }}>
        {[
          { label: 'Tasks Completed', value: '2/4', icon: '✅', color: '#10b981' },
          { label: 'Distance Travelled', value: '7.2 km', icon: '🚗', color: '#4f46e5' },
          { label: 'Hours Active', value: '4.5h', icon: '⏱️', color: '#f59e0b' },
          { label: 'Sites Visited', value: '3', icon: '📍', color: '#8b5cf6' },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            style={{ padding: '18px', borderRadius: 16, background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: `1px solid ${stat.color}30`, textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: 6 }}>{stat.icon}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: stat.color }}>{stat.value}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Tab Nav */}
      <div style={{ display: 'flex', gap: 6, background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 16, padding: 6 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            style={{ padding: '8px 18px', borderRadius: 10, border: 'none', background: activeTab === t.id ? 'var(--gradient-primary)' : 'transparent', color: activeTab === t.id ? 'white' : 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer', fontSize: '0.85rem', fontFamily: 'var(--font-primary)', transition: 'all 0.2s' }}>
            {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* ── Today's Work ── */}
        {activeTab === 'today' && (
          <motion.div key="today" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={card}>
            <h4 style={{ marginBottom: 20 }}>📋 Today's Work Log (Auto-Generated)</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {WORK_LOG.map((task, i) => (
                <motion.div key={task.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                  style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px', borderRadius: 14, background: 'var(--bg-tertiary)' }}>
                  <span style={{ padding: '2px 10px', borderRadius: 8, background: 'rgba(79,70,229,0.15)', color: '#818cf8', fontSize: '0.7rem', fontWeight: 800, flexShrink: 0 }}>{task.id}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.875rem', marginBottom: 2 }}>{task.title}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>📍 {task.location} • 🕐 {task.time} • ⏱ {task.duration}</div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <span style={{ padding: '3px 12px', borderRadius: 20, fontSize: '0.72rem', fontWeight: 700, background: task.status === 'Completed' ? 'rgba(16,185,129,0.15)' : task.status === 'In Progress' ? 'rgba(245,158,11,0.15)' : 'rgba(100,116,139,0.15)', color: task.status === 'Completed' ? '#10b981' : task.status === 'In Progress' ? '#f59e0b' : '#64748b' }}>
                      {task.status}
                    </span>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-tertiary)', marginTop: 4 }}>🚗 {task.distance}</div>
                  </div>
                </motion.div>
              ))}
            </div>
            <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 14, background: 'rgba(79,70,229,0.08)', border: '1px solid rgba(79,70,229,0.2)', display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: '1.2rem' }}>🤖</span>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                AI auto-generates your work log based on GPS check-in/out and complaint status updates. Export as PDF or share with supervisor.
              </div>
              <button style={{ padding: '6px 14px', borderRadius: 10, background: 'var(--gradient-primary)', border: 'none', color: 'white', fontWeight: 700, fontSize: '0.78rem', cursor: 'pointer', flexShrink: 0, fontFamily: 'var(--font-primary)' }}>
                <Download size={12} style={{ display: 'inline', marginRight: 4 }} /> Export
              </button>
            </div>
          </motion.div>
        )}

        {/* ── Route History ── */}
        {activeTab === 'history' && (
          <motion.div key="history" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={card}>
            <h4 style={{ marginBottom: 20 }}>🗺️ Officer Route History — Today</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {ROUTE_HISTORY.map((event, i) => (
                <div key={i} style={{ display: 'flex', gap: 16 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                    <div style={{ width: 12, height: 12, borderRadius: '50%', background: TYPE_COLORS[event.type], marginTop: 4, flexShrink: 0 }} />
                    {i < ROUTE_HISTORY.length - 1 && <div style={{ width: 2, flex: 1, background: 'var(--bg-tertiary)', margin: '4px 0', minHeight: 28 }} />}
                  </div>
                  <div style={{ paddingBottom: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: '0.7rem', fontWeight: 700, color: TYPE_COLORS[event.type], fontFamily: 'var(--font-display)' }}>{event.time}</span>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{event.action}</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: 2 }}>📍 {event.location}</div>
                  </div>
                </div>
              ))}
            </div>
            {/* Summary */}
            <div style={{ marginTop: 8, padding: '16px', borderRadius: 14, background: 'var(--bg-tertiary)', display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, textAlign: 'center' }}>
              {[
                { label: 'Total Distance', value: '7.2 km', icon: '🚗' },
                { label: 'Active Time', value: '4h 15m', icon: '⏱️' },
                { label: 'Sites Visited', value: '3', icon: '📍' },
              ].map(s => (
                <div key={s.label}>
                  <div style={{ fontSize: '1.2rem', marginBottom: 4 }}>{s.icon}</div>
                  <div style={{ fontWeight: 900, fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontSize: '1.1rem' }}>{s.value}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>{s.label}</div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* ── Work Report ── */}
        {activeTab === 'report' && (
          <motion.div key="report" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={card}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <h4 style={{ margin: 0 }}>📊 Smart Work Report — July 2026</h4>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['Daily','Weekly','Monthly'].map(r => (
                    <button key={r} style={{ padding: '6px 14px', borderRadius: 20, border: 'var(--glass-border)', background: r === 'Monthly' ? 'var(--gradient-primary)' : 'var(--bg-tertiary)', color: r === 'Monthly' ? 'white' : 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-primary)' }}>{r}</button>
                  ))}
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px,1fr))', gap: 12, marginBottom: 24 }}>
                {[
                  { label: 'Complaints Resolved', value: '41', icon: '✅', color: '#10b981' },
                  { label: 'Total Distance', value: '128 km', icon: '🚗', color: '#4f46e5' },
                  { label: 'Avg Rating', value: '4.7 ⭐', icon: '🌟', color: '#f59e0b' },
                  { label: 'Attendance', value: '22/23 days', icon: '📅', color: '#8b5cf6' },
                ].map((s, i) => (
                  <div key={s.label} style={{ padding: '14px', borderRadius: 14, background: 'var(--bg-tertiary)', textAlign: 'center' }}>
                    <div style={{ fontSize: '1.3rem', marginBottom: 4 }}>{s.icon}</div>
                    <div style={{ fontWeight: 900, fontFamily: 'var(--font-display)', color: s.color, fontSize: '1.2rem' }}>{s.value}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>{s.label}</div>
                  </div>
                ))}
              </div>
              <h5 style={{ marginBottom: 14 }}>📅 Monthly Performance</h5>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={MONTHLY_REPORT}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.1)" />
                  <XAxis dataKey="month" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: 'var(--glass-border)', borderRadius: 10 }} />
                  <Bar dataKey="resolved" name="Resolved" fill="#4f46e5" radius={[6,6,0,0]} />
                  <Bar dataKey="distance" name="Distance (km)" fill="#10b981" radius={[6,6,0,0]} />
                </BarChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                {['📄 Daily Report','📊 Weekly PDF','📁 Monthly Excel'].map(r => (
                  <button key={r} style={{ padding: '8px 16px', borderRadius: 12, background: 'rgba(79,70,229,0.1)', border: '1px solid rgba(79,70,229,0.2)', color: '#818cf8', fontWeight: 600, fontSize: '0.78rem', cursor: 'pointer', fontFamily: 'var(--font-primary)' }}>{r}</button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
