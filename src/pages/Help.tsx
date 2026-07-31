import React from 'react';
import { motion } from 'framer-motion';
import { HelpCircle, MessageSquare, Book, Phone, Mail, ExternalLink } from 'lucide-react';

const FAQS = [
  { q: 'How does AI categorize my complaint?', a: 'Our NLP engine analyzes the text, image recognition identifies visible damage, and the priority engine scores based on 12 factors including location, population density, and emergency keywords.' },
  { q: 'How long does it take to resolve a complaint?', a: 'SLA timelines: Critical (4 hrs), High (24 hrs), Medium (3 days), Low (7 days). AI automatically escalates if deadlines approach.' },
  { q: 'Can I submit a complaint without internet?', a: 'Yes! AFRO is a Progressive Web App (PWA). Complaints drafted offline sync automatically once connectivity returns.' },
  { q: 'How does duplicate detection work?', a: 'AI uses Sentence Transformers for text similarity and image embeddings for photo similarity. If >75% match, complaints are linked and priority increased.' },
  { q: 'What languages are supported?', a: 'English, Malayalam (മലയാളം), and Hindi (हिन्दी). The chatbot and all notifications support all three languages.' },
  { q: 'How is officer assigned to my complaint?', a: 'GIS-based smart routing assigns the nearest available officer considering distance, workload, department, and estimated travel time.' },
];

export default function HelpPage() {
  return (
    <div style={{ maxWidth: 800, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div>
        <h2 style={{ marginBottom: 4 }}>❓ Help & FAQ</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Find answers to common questions about AFRO</p>
      </div>

      {/* Contact Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        {[
          { icon: <MessageSquare size={24} />, title: 'AI Chatbot', desc: 'Instant answers 24/7', action: 'Open Chat', color: '#4f46e5' },
          { icon: <Phone size={24} />, title: 'Helpline', desc: '1800-425-GRIEV', action: 'Call Now', color: '#10b981' },
          { icon: <Mail size={24} />, title: 'Email Support', desc: 'support@AFRO.gov.in', action: 'Send Email', color: '#f59e0b' },
          { icon: <Book size={24} />, title: 'Documentation', desc: 'Detailed user guides', action: 'Read Docs', color: '#8b5cf6' },
        ].map(card => (
          <motion.div key={card.title}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            style={{ background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 20, padding: '20px', textAlign: 'center', cursor: 'pointer' }}
          >
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: `${card.color}15`, color: card.color, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
              {card.icon}
            </div>
            <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{card.title}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 12 }}>{card.desc}</div>
            <button className="btn btn-secondary btn-sm">{card.action} <ExternalLink size={12} /></button>
          </motion.div>
        ))}
      </div>

      {/* FAQs */}
      <div style={{ background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 20, padding: '24px' }}>
        <h4 style={{ marginBottom: 24, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <HelpCircle size={20} style={{ color: '#4f46e5' }} /> Frequently Asked Questions
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {FAQS.map((faq, i) => (
            <motion.details key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              style={{ padding: '16px 20px', borderRadius: 14, background: 'var(--bg-tertiary)', border: 'var(--glass-border)', cursor: 'pointer' }}
            >
              <summary style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9rem', listStyle: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                {faq.q}
                <span style={{ fontSize: '1.2rem', color: 'var(--text-tertiary)' }}>+</span>
              </summary>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.7, marginTop: 12 }}>{faq.a}</p>
            </motion.details>
          ))}
        </div>
      </div>
    </div>
  );
}
