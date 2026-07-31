import React from 'react';
import { motion } from 'framer-motion';
import { Bell, Check, CheckCheck, AlertTriangle, FileText, Clock } from 'lucide-react';
import { useNotificationStore } from '../../store';
import { formatDistanceToNow } from 'date-fns';

const TYPE_ICONS: Record<string, string> = {
  complaint_assigned: '📋',
  complaint_updated: '🔄',
  sla_warning: '⚠️',
  officer_assigned: '👷',
  emergency: '🚨',
  general: '🔔',
};

const TYPE_COLORS: Record<string, string> = {
  complaint_assigned: '#4f46e5',
  complaint_updated: '#10b981',
  sla_warning: '#f97316',
  officer_assigned: '#06b6d4',
  emergency: '#ef4444',
  general: '#8b5cf6',
};

export default function NotificationsPage() {
  const { notifications, markAsRead, markAllAsRead, unreadCount } = useNotificationStore();

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ marginBottom: 4, display: 'flex', alignItems: 'center', gap: 10 }}>
            <Bell size={24} style={{ color: '#4f46e5' }} /> Notifications
            {unreadCount > 0 && (
              <span style={{ padding: '2px 10px', borderRadius: 20, background: '#ef4444', color: 'white', fontSize: '0.75rem', fontWeight: 700 }}>
                {unreadCount} new
              </span>
            )}
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>Stay updated on your complaints and alerts</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllAsRead} className="btn btn-secondary btn-sm">
            <CheckCheck size={16} /> Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>🔔</div>
          <h4>No notifications yet</h4>
          <p style={{ color: 'var(--text-secondary)' }}>You'll be notified when there are updates to your complaints.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {notifications.map((notif, i) => (
            <motion.div
              key={notif.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}
              onClick={() => markAsRead(notif.id)}
              style={{
                display: 'flex', gap: 14,
                padding: '16px 20px',
                borderRadius: 16, cursor: 'pointer',
                background: notif.read ? 'var(--bg-glass)' : 'rgba(79,70,229,0.06)',
                border: notif.read ? 'var(--glass-border)' : '1px solid rgba(79,70,229,0.2)',
                borderLeft: `4px solid ${TYPE_COLORS[notif.type]}`,
                transition: 'all 0.2s ease',
              }}
              whileHover={{ x: 4 }}
            >
              <div style={{
                width: 42, height: 42, borderRadius: '50%', flexShrink: 0,
                background: `${TYPE_COLORS[notif.type]}15`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.2rem',
              }}>
                {TYPE_ICONS[notif.type]}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ fontWeight: notif.read ? 500 : 700, color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                    {notif.title}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                      {formatDistanceToNow(new Date(notif.timestamp), { addSuffix: true })}
                    </span>
                    {!notif.read && <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#4f46e5' }} />}
                  </div>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '4px 0 0', lineHeight: 1.5 }}>
                  {notif.message}
                </p>
                {notif.complaintId && (
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#4f46e5', marginTop: 4, display: 'inline-block' }}>
                    #{notif.complaintId}
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
