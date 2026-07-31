import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft, Search } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-primary)', padding: '24px', textAlign: 'center', flexDirection: 'column', gap: 24,
    }}>
      <motion.div animate={{ y: [0, -20, 0] }} transition={{ duration: 3, repeat: Infinity }}>
        <div style={{ fontSize: '8rem', lineHeight: 1 }}>🔍</div>
      </motion.div>
      <div>
        <h1 style={{
          fontFamily: 'var(--font-display)', fontSize: '6rem', fontWeight: 900,
          background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent', lineHeight: 1, marginBottom: 8,
        }}>404</h1>
        <h2 style={{ marginBottom: 12 }}>Page Not Found</h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: 400, margin: '0 auto 32px' }}>
          The page you're looking for doesn't exist or has been moved. Let's get you back on track.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <Link to="/" className="btn btn-primary"><Home size={18} /> Go Home</Link>
          <button onClick={() => window.history.back()} className="btn btn-secondary"><ArrowLeft size={18} /> Go Back</button>
        </div>
      </div>
    </div>
  );
}
