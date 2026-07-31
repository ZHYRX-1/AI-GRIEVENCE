import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import CountUp from 'react-countup';

import { useInView } from 'react-intersection-observer';
import {
  Plus, FileText, CheckCircle, Clock, AlertTriangle,
  Star, Award, Zap, MapPin, Bell, TrendingUp,
  ChevronRight, Eye, Brain, Users, Shield, Activity,
  ArrowUpRight, Flame, Target, Calendar, RefreshCw,
} from 'lucide-react';
import { useAuthStore, useComplaintStore } from '../../store';
import type { Complaint } from '../../store';
import { generateMockComplaints } from '../../services/api';
import { formatDistanceToNow } from 'date-fns';

const PRIORITY_COLORS: Record<string, string> = {
  critical: '#ef4444', high: '#f97316', medium: '#eab308', low: '#22c55e',
};

const STATUS_COLORS: Record<string, string> = {
  submitted: '#94a3b8', verified: '#3b82f6', assigned: '#8b5cf6',
  accepted: '#06b6d4', in_progress: '#f59e0b', inspection: '#f97316',
  resolved: '#10b981', closed: '#64748b',
};

const BADGES = [
  { id: 'verified_reporter', icon: '✅', label: 'Verified Reporter', color: '#10b981' },
  { id: 'top_contributor', icon: '🏆', label: 'Top Contributor', color: '#f59e0b' },
  { id: 'new_member', icon: '🌟', label: 'New Member', color: '#8b5cf6' },
  { id: 'community_hero', icon: '🦸', label: 'Community Hero', color: '#f43f5e' },
];

const AI_SUGGESTIONS = [
  { icon: '🔍', text: 'Your area has 3 unresolved drainage issues. Consider verifying nearby complaints.', priority: 'medium' },
  { icon: '⚡', text: 'Complaint #GRV-2024-001 is near SLA breach. Officer has been notified.', priority: 'high' },
  { icon: '🏗️', text: 'Road maintenance is scheduled in your ward next week. Report any issues now.', priority: 'low' },
];

function StatCard({ icon, value, label, color, suffix = '', change, index }: any) {
  const [ref, inView] = useInView({ threshold: 0.3, triggerOnce: true });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -6, scale: 1.01 }}
      style={{
        background: 'var(--bg-glass)',
        backdropFilter: 'blur(20px)',
        border: 'var(--glass-border)',
        borderRadius: 20,
        padding: '24px 20px',
        boxShadow: 'var(--glass-shadow)',
        position: 'relative', overflow: 'hidden',
        cursor: 'default',
      }}
    >
      <div style={{
        position: 'absolute', top: -20, right: -20,
        width: 80, height: 80, borderRadius: '50%',
        background: `${color}15`,
      }} />
      <div style={{
        width: 48, height: 48, borderRadius: 14,
        background: `${color}15`, color,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: 16, border: `1px solid ${color}25`,
      }}>
        {icon}
      </div>
      <div style={{ fontSize: '2rem', fontWeight: 900, fontFamily: 'var(--font-display)', color, lineHeight: 1, marginBottom: 6 }}>
        {value}{suffix}
      </div>
      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</div>
      {change !== undefined && (
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 3, marginTop: 8,
          padding: '2px 8px', borderRadius: 20,
          background: change >= 0 ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
          color: change >= 0 ? '#10b981' : '#ef4444',
          fontSize: '0.75rem', fontWeight: 600,
        }}>
          <TrendingUp size={10} />
          {change >= 0 ? '+' : ''}{change}% this month
        </div>
      )}
    </motion.div>
  );
}

function ComplaintRow({ complaint, index }: { complaint: Complaint; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08 }}
      whileHover={{ x: 4 }}
      style={{
        display: 'flex', alignItems: 'center', gap: 16,
        padding: '14px 16px', borderRadius: 14,
        background: 'var(--bg-glass)',
        border: 'var(--glass-border)',
        cursor: 'pointer',
        transition: 'box-shadow 0.2s ease',
      }}
      onMouseEnter={e => (e.currentTarget.style.boxShadow = 'var(--glass-shadow-hover)')}
      onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}
    >
      <div style={{
        width: 44, height: 44, borderRadius: 12,
        background: `${PRIORITY_COLORS[complaint.priority]}15`,
        border: `1px solid ${PRIORITY_COLORS[complaint.priority]}30`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        color: PRIORITY_COLORS[complaint.priority],
      }}>
        <AlertTriangle size={18} />
      </div>
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {complaint.title}
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 8 }}>
          <MapPin size={11} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{complaint.location.address}</span>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6, flexShrink: 0 }}>
        <span style={{
          padding: '3px 10px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 700,
          background: `${STATUS_COLORS[complaint.status]}15`,
          color: STATUS_COLORS[complaint.status],
          border: `1px solid ${STATUS_COLORS[complaint.status]}30`,
          textTransform: 'capitalize', whiteSpace: 'nowrap',
        }}>
          {complaint.status.replace('_', ' ')}
        </span>
        <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>
          {formatDistanceToNow(new Date(complaint.createdAt), { addSuffix: true })}
        </span>
      </div>
    </motion.div>
  );
}

export default function CitizenDashboard() {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const { complaints, setComplaints } = useComplaintStore();
  const [time, setTime] = useState(new Date());
  const [weatherEmoji] = useState(['☀️', '⛅', '🌤️'][Math.floor(Math.random() * 3)]);
  const [weatherTemp] = useState(Math.floor(26 + Math.random() * 8));

  useEffect(() => {
    if (complaints.length === 0) setComplaints(generateMockComplaints(12) as any);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const myComplaints = complaints.slice(0, 8);
  const pending = myComplaints.filter(c => !['resolved', 'closed'].includes(c.status)).length;
  const resolved = myComplaints.filter(c => ['resolved', 'closed'].includes(c.status)).length;
  const inProgress = myComplaints.filter(c => c.status === 'in_progress').length;
  const slaBreached = myComplaints.filter(c => c.sla.breached).length;

  const hour = time.getHours();
  const greeting = hour < 12 ? '🌅 Good Morning' : hour < 17 ? '☀️ Good Afternoon' : '🌙 Good Evening';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          background: 'var(--gradient-hero)',
          borderRadius: 24,
          padding: '32px 32px',
          position: 'relative', overflow: 'hidden',
          boxShadow: '0 12px 40px rgba(79,70,229,0.3)',
        }}
      >
        {/* BG decoration */}
        <div style={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200, borderRadius: '50%', background: 'rgba(79,70,229,0.2)', filter: 'blur(40px)' }} />
        <div style={{ position: 'absolute', bottom: -20, right: 100, width: 150, height: 150, borderRadius: '50%', background: 'rgba(139,92,246,0.15)', filter: 'blur(40px)' }} />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, position: 'relative', zIndex: 1 }}>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.6)', marginBottom: 6, fontWeight: 500 }}>
              {greeting} • {time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
            </div>
            <h2 style={{ color: 'white', marginBottom: 4, fontSize: '1.75rem' }}>
              {t('dashboard.welcome')}, {user?.name?.split(' ')[0]}! 👋
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem', marginBottom: 20 }}>
              You have <strong style={{ color: 'white' }}>{pending} pending</strong> complaints and <strong style={{ color: '#10b981' }}>{resolved} resolved</strong> this month.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/citizen/complaint/new" style={{ textDecoration: 'none' }}>
                <motion.button className="btn btn-primary btn-lg" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                  <Plus size={20} /> {t('dashboard.quick_report')}
                </motion.button>
              </Link>
              <Link to="/citizen/complaint/GRV-2024-001" style={{ textDecoration: 'none' }}>
                <motion.button
                  className="btn btn-lg"
                  whileHover={{ scale: 1.05 }}
                  style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: 'white' }}
                >
                  <Eye size={20} /> Track Complaint
                </motion.button>
              </Link>
            </div>
          </div>

          {/* Right: Reputation Card */}
          <motion.div
            whileHover={{ scale: 1.03 }}
            style={{
              background: 'rgba(255,255,255,0.1)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: 20, padding: '20px 24px',
              textAlign: 'center', minWidth: 180,
            }}
          >
            <div style={{ fontSize: '2.5rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#f59e0b', lineHeight: 1 }}>
              {user?.reputationScore || 87}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', marginBottom: 12 }}>Reputation Score</div>
            <div style={{ display: 'flex', gap: 4, justifyContent: 'center', flexWrap: 'wrap' }}>
              {(user?.badges || ['verified_reporter']).map(badgeId => {
                const badge = BADGES.find(b => b.id === badgeId);
                if (!badge) return null;
                return (
                  <span key={badgeId} title={badge.label} style={{
                    padding: '3px 10px', borderRadius: 20, fontSize: '0.7rem',
                    background: `${badge.color}25`, color: badge.color,
                    border: `1px solid ${badge.color}40`, fontWeight: 600,
                  }}>
                    {badge.icon} {badge.label}
                  </span>
                );
              })}
            </div>
            <div style={{ marginTop: 12, fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>
              ⭐ Level {user?.level || 5} • {user?.communityPoints?.toLocaleString() || '1,250'} pts
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
        <StatCard icon={<FileText size={22} />} value={myComplaints.length} label={t('dashboard.total')} color="#4f46e5" index={0} change={12} />
        <StatCard icon={<Clock size={22} />} value={pending} label={t('dashboard.pending')} color="#f97316" index={1} />
        <StatCard icon={<Activity size={22} />} value={inProgress} label={t('dashboard.in_progress')} color="#8b5cf6" index={2} />
        <StatCard icon={<CheckCircle size={22} />} value={resolved} label={t('dashboard.resolved')} color="#10b981" index={3} change={8} />
        {slaBreached > 0 && (
          <StatCard icon={<AlertTriangle size={22} />} value={slaBreached} label="SLA Breached" color="#ef4444" index={4} />
        )}
      </div>

      {/* Main Content Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24 }}>

        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

          {/* AI Suggestions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            style={{
              background: 'var(--bg-glass)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(79,70,229,0.2)',
              borderRadius: 20, padding: '20px 24px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Brain size={16} style={{ color: 'white' }} />
              </div>
              <h4 style={{ color: 'var(--text-primary)' }}>{t('dashboard.ai_suggestions')}</h4>
              <span style={{ marginLeft: 'auto', padding: '2px 8px', borderRadius: 20, background: 'rgba(79,70,229,0.1)', color: '#4f46e5', fontSize: '0.7rem', fontWeight: 700 }}>
                AI POWERED
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {AI_SUGGESTIONS.map((s, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.1 }}
                  style={{
                    display: 'flex', gap: 12, alignItems: 'flex-start',
                    padding: '12px 14px', borderRadius: 12,
                    background: s.priority === 'high' ? 'rgba(249,115,22,0.08)' : s.priority === 'medium' ? 'rgba(234,179,8,0.08)' : 'rgba(79,70,229,0.06)',
                    border: `1px solid ${s.priority === 'high' ? 'rgba(249,115,22,0.2)' : 'rgba(79,70,229,0.1)'}`,
                  }}
                >
                  <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>{s.icon}</span>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>{s.text}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Recent Complaints */}
          <div style={{
            background: 'var(--bg-glass)', backdropFilter: 'blur(20px)',
            border: 'var(--glass-border)', borderRadius: 20, padding: '20px 24px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <h4 style={{ color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <FileText size={18} style={{ color: '#4f46e5' }} />
                {t('dashboard.recent')}
              </h4>
              <Link to="/citizen/complaints" style={{ fontSize: '0.8rem', color: '#4f46e5', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                {t('common.see_all')} <ChevronRight size={14} />
              </Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {myComplaints.slice(0, 5).map((c, i) => (
                <Link key={c.id} to={`/citizen/complaint/${c.id}`} style={{ textDecoration: 'none' }}>
                  <ComplaintRow complaint={c} index={i} />
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Weather & Location */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            style={{
              background: 'linear-gradient(135deg, rgba(6,182,212,0.15) 0%, rgba(79,70,229,0.15) 100%)',
              border: '1px solid rgba(6,182,212,0.2)',
              borderRadius: 20, padding: '20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '2rem' }}>{weatherEmoji}</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>{weatherTemp}°C</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Thrissur, Kerala</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Humidity: 78%</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Wind: 12 km/h</div>
                <div style={{ marginTop: 8, padding: '4px 10px', borderRadius: 20, background: 'rgba(16,185,129,0.15)', color: '#10b981', fontSize: '0.7rem', fontWeight: 600 }}>
                  ✅ Good Conditions
                </div>
              </div>
            </div>
          </motion.div>

          {/* Quick Actions */}
          <div style={{ background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 20, padding: '20px' }}>
            <h4 style={{ marginBottom: 16, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Zap size={16} style={{ color: '#f59e0b' }} /> Quick Actions
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { icon: <Plus size={18} />, label: 'Report New Issue', path: '/citizen/complaint/new', color: '#4f46e5' },
                { icon: <Eye size={18} />, label: 'Track My Complaint', path: '/citizen/complaint/GRV-2024-001', color: '#10b981' },
                { icon: <MapPin size={18} />, label: 'View Area Map', path: '/citizen/map', color: '#06b6d4' },
                { icon: <BarChart3 size={18} />, label: 'View Analytics', path: '/citizen/analytics', color: '#8b5cf6' },
              ].map(action => (
                <Link key={action.path} to={action.path} style={{ textDecoration: 'none' }}>
                  <motion.div whileHover={{ x: 4, scale: 1.01 }} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '12px 14px', borderRadius: 12,
                    background: `${action.color}10`, border: `1px solid ${action.color}20`,
                    cursor: 'pointer',
                  }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: `${action.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: action.color }}>
                      {action.icon}
                    </div>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', flex: 1 }}>{action.label}</span>
                    <ArrowUpRight size={14} style={{ color: 'var(--text-tertiary)' }} />
                  </motion.div>
                </Link>
              ))}
            </div>
          </div>

          {/* Community Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            style={{
              background: 'var(--bg-glass)', backdropFilter: 'blur(20px)',
              border: 'var(--glass-border)', borderRadius: 20, padding: '20px',
            }}
          >
            <h4 style={{ marginBottom: 16, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Users size={16} style={{ color: '#f43f5e' }} /> Community Leaderboard
            </h4>
            {[
              { name: 'Rajan M.', pts: 3420, rank: 1, badge: '🥇' },
              { name: 'Priya N.', pts: 2890, rank: 2, badge: '🥈' },
              { name: user?.name?.split(' ')[0] || 'You', pts: user?.communityPoints || 1250, rank: 4, badge: '⭐', isMe: true },
            ].map(entry => (
              <div key={entry.name} style={{
                display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10,
                padding: '10px 12px', borderRadius: 10,
                background: entry.isMe ? 'rgba(79,70,229,0.1)' : 'transparent',
                border: entry.isMe ? '1px solid rgba(79,70,229,0.2)' : '1px solid transparent',
              }}>
                <span style={{ fontSize: '1.1rem' }}>{entry.badge}</span>
                <span style={{ fontSize: '0.875rem', fontWeight: entry.isMe ? 700 : 500, color: 'var(--text-primary)', flex: 1 }}>{entry.name}</span>
                <span style={{ fontSize: '0.8rem', color: '#4f46e5', fontWeight: 700 }}>{entry.pts.toLocaleString()} pts</span>
              </div>
            ))}
          </motion.div>

          {/* Nearby Issues */}
          <div style={{ background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 20, padding: '20px' }}>
            <h4 style={{ marginBottom: 16, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <MapPin size={16} style={{ color: '#10b981' }} /> {t('dashboard.nearby')}
            </h4>
            {[
              { title: 'Pothole on Shornur Road', distance: '0.3 km', votes: 12, priority: 'high' },
              { title: 'Garbage near Park Gate', distance: '0.7 km', votes: 8, priority: 'medium' },
              { title: 'Broken Streetlight', distance: '1.2 km', votes: 5, priority: 'medium' },
            ].map((issue, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10,
                background: 'var(--bg-tertiary)', borderRadius: 10,
                padding: '8px 12px',
              }}>
                <div style={{
                  width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                  background: PRIORITY_COLORS[issue.priority],
                  boxShadow: `0 0 6px ${PRIORITY_COLORS[issue.priority]}60`,
                }} />
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{issue.title}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>{issue.distance} • {issue.votes} reports</div>
                </div>
                <button style={{
                  background: 'rgba(79,70,229,0.1)', border: '1px solid rgba(79,70,229,0.2)',
                  borderRadius: 8, padding: '4px 10px', cursor: 'pointer',
                  color: '#4f46e5', fontSize: '0.7rem', fontWeight: 700,
                  fontFamily: 'var(--font-primary)',
                }}>Verify</button>
              </div>
            ))}
            <Link to="/citizen/map" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 8, color: '#4f46e5', fontSize: '0.85rem', fontWeight: 600, textDecoration: 'none' }}>
              Open Map <ChevronRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function BarChart3(props: any) { return <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 20} height={props.size || 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>; }
