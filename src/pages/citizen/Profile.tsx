import React from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../store';
import { Star, Award, FileText, CheckCircle, Clock, Shield, Edit2, Camera, Trophy, Medal, Zap, Heart } from 'lucide-react';

const BADGE_INFO: Record<string, { icon: string; label: string; color: string; desc: string }> = {
  verified_reporter: { icon: '✅', label: 'Verified Reporter', color: '#10b981', desc: 'Submitted 5+ verified complaints' },
  top_contributor:   { icon: '🏆', label: 'Top Contributor',   color: '#f59e0b', desc: 'Ranked in top 10 community contributors' },
  new_member:        { icon: '🌟', label: 'New Member',        color: '#8b5cf6', desc: 'Joined AFRO community' },
  community_hero:    { icon: '🦸', label: 'Community Hero',    color: '#f43f5e', desc: 'Helped verify 50+ complaints' },
  road_guardian:     { icon: '🛣️', label: 'Road Guardian',     color: '#f97316', desc: 'Reported 10+ road damage issues' },
  clean_city_hero:   { icon: '🧹', label: 'Clean City Hero',   color: '#10b981', desc: 'Active in sanitation & waste management' },
  water_saver:       { icon: '💧', label: 'Water Saver',       color: '#06b6d4', desc: 'Reported 5+ water leakage hazards' },
  smart_citizen:     { icon: '📱', label: 'Smart Citizen',     color: '#4f46e5', desc: 'Used AI features 20+ times' },
};

export default function CitizenProfile() {
  const { user } = useAuthStore();

  const userBadges = user?.badges || ['verified_reporter', 'new_member', 'road_guardian', 'clean_city_hero', 'smart_citizen'];

  return (
    <div style={{ maxWidth: 850, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* Profile Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          background: 'var(--gradient-hero)', borderRadius: 24, padding: '32px',
          position: 'relative', overflow: 'hidden', boxShadow: '0 12px 40px rgba(79,70,229,0.3)',
        }}
      >
        <div style={{ position: 'absolute', top: -30, right: -30, width: 160, height: 160, borderRadius: '50%', background: 'rgba(79,70,229,0.2)', filter: 'blur(40px)' }} />

        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 24, flexWrap: 'wrap', position: 'relative', zIndex: 1 }}>
          {/* Avatar */}
          <div style={{ position: 'relative' }}>
            <div style={{
              width: 88, height: 88, borderRadius: '50%',
              background: 'var(--gradient-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2.5rem', fontWeight: 900, color: 'white',
              border: '4px solid rgba(255,255,255,0.3)',
              boxShadow: '0 8px 24px rgba(79,70,229,0.5)',
            }}>
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <button style={{
              position: 'absolute', bottom: 0, right: 0,
              width: 28, height: 28, borderRadius: '50%',
              background: 'white', border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
            }}>
              <Camera size={14} style={{ color: '#4f46e5' }} />
            </button>
          </div>

          {/* Info */}
          <div style={{ flex: 1 }}>
            <h2 style={{ color: 'white', marginBottom: 4 }}>{user?.name}</h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', marginBottom: 12 }}>{user?.email}</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ padding: '4px 14px', borderRadius: 20, background: 'rgba(255,255,255,0.15)', color: 'white', fontSize: '0.8rem', fontWeight: 600 }}>
                👤 {user?.role?.replace('_', ' ').toUpperCase()}
              </span>
              <span style={{ padding: '4px 14px', borderRadius: 20, background: 'rgba(245,158,11,0.25)', color: '#f59e0b', fontSize: '0.8rem', fontWeight: 600 }}>
                ⭐ Level {user?.level || 5}
              </span>
              <span style={{ padding: '4px 14px', borderRadius: 20, background: 'rgba(79,70,229,0.25)', color: '#a78bfa', fontSize: '0.8rem', fontWeight: 600 }}>
                📍 Thrissur, Kerala
              </span>
            </div>
          </div>

          {/* Score */}
          <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.1)', borderRadius: 16, padding: '16px 24px' }}>
            <div style={{ fontSize: '2.5rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#f59e0b' }}>
              {user?.reputationScore || 87}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)' }}>Reputation Score</div>
            <div style={{ fontSize: '0.9rem', color: 'white', fontWeight: 700, marginTop: 4 }}>
              {(user?.communityPoints || 1250).toLocaleString()} pts
            </div>
          </div>
        </div>
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>

        {/* Stats */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          style={{ background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 20, padding: '24px' }}
        >
          <h4 style={{ marginBottom: 20, color: 'var(--text-primary)' }}>📊 My Activity</h4>
          {[
            { icon: <FileText size={18} />, label: 'Complaints Filed', value: 24, color: '#4f46e5' },
            { icon: <CheckCircle size={18} />, label: 'Resolved', value: 21, color: '#10b981' },
            { icon: <Clock size={18} />, label: 'Pending', value: 3, color: '#f97316' },
            { icon: <Shield size={18} />, label: 'Verified by Community', value: 18, color: '#8b5cf6' },
            { icon: <Star size={18} />, label: 'Avg. Rating Given', value: '4.3/5', color: '#f59e0b' },
          ].map(stat => (
            <div key={stat.label} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: 'var(--glass-border)' }}>
              <div style={{ color: stat.color }}>{stat.icon}</div>
              <span style={{ flex: 1, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{stat.label}</span>
              <span style={{ fontWeight: 700, color: stat.color }}>{stat.value}</span>
            </div>
          ))}
        </motion.div>

        {/* Badges & Achievements */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          style={{ background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 20, padding: '24px' }}
        >
          <h4 style={{ marginBottom: 20, color: 'var(--text-primary)' }}>🏅 Citizen Achievement Badges</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {userBadges.map(badgeId => {
              const badge = BADGE_INFO[badgeId];
              if (!badge) return null;
              return (
                <div key={badgeId} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 14, background: `${badge.color}08`, border: `1px solid ${badge.color}20` }}>
                  <div style={{ fontSize: '1.75rem' }}>{badge.icon}</div>
                  <div>
                    <div style={{ fontWeight: 700, color: badge.color, fontSize: '0.875rem' }}>{badge.label}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{badge.desc}</div>
                  </div>
                </div>
              );
            })}
            <div style={{ padding: '14px', borderRadius: 14, background: 'var(--bg-tertiary)', border: '1px dashed rgba(100,116,139,0.3)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>🎯</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>File 3 more complaints to earn Community Hero badge</div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Edit Profile */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        style={{ background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 20, padding: '24px' }}
      >
        <h4 style={{ marginBottom: 20, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Edit2 size={18} style={{ color: '#4f46e5' }} /> Edit Profile
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {[
            { label: 'Full Name', value: user?.name, type: 'text' },
            { label: 'Email', value: user?.email, type: 'email' },
            { label: 'Phone', value: user?.phone || '+91 98765 43210', type: 'tel' },
            { label: 'Ward', value: 'Ward 12', type: 'text' },
          ].map(field => (
            <div key={field.label} className="form-group">
              <label className="form-label">{field.label}</label>
              <input className="form-input" type={field.type} defaultValue={field.value || ''} />
            </div>
          ))}
        </div>
        <button className="btn btn-primary" style={{ marginTop: 16 }}>Save Changes</button>
      </motion.div>
    </div>
  );
}
