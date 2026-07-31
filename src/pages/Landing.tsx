import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import CountUp from 'react-countup';

import {
  Brain, Camera, Copy, Navigation, Radio, Map,
  MessageSquare, BarChart3, ArrowRight, Star,
  ChevronDown, Shield, Zap, Globe, CheckCircle,
  AlertTriangle, Clock, Users, FileText, Award,
  Building2, Leaf, Droplets, Lightbulb, Trash2, GitBranch, Activity,
  Sparkles, Check, Play, Eye, Compass, Layers, Landmark, Plus
} from 'lucide-react';

const PARTICLES = Array.from({ length: 35 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  delay: Math.random() * 8,
  duration: 6 + Math.random() * 8,
  size: 2 + Math.random() * 4,
}));

const FEATURES = [
  { icon: <Brain size={28} />, title: 'AI Root Cause Analysis', desc: 'Predicts underlying infrastructure failures before they escalate into major hazards.', color: '#8b5cf6', gradient: 'linear-gradient(135deg, rgba(139,92,246,0.3) 0%, rgba(79,70,229,0.3) 100%)' },
  { icon: <Camera size={28} />, title: 'Computer Vision & Damage %', desc: 'YOLOv11 neural net estimates exact road & structural damage percentage instantly.', color: '#06b6d4', gradient: 'linear-gradient(135deg, rgba(6,182,212,0.3) 0%, rgba(59,130,246,0.3) 100%)' },
  { icon: <Copy size={28} />, title: 'Smart Duplicate Clustering', desc: 'Groups matching complaints into single high-priority clusters with affected citizen counts.', color: '#10b981', gradient: 'linear-gradient(135deg, rgba(16,185,129,0.3) 0%, rgba(5,150,105,0.3) 100%)' },
  { icon: <Navigation size={28} />, title: 'GIS Officer Dispatch', desc: 'GPS-aware traffic routing guides field officers directly to complaint coordinates.', color: '#f59e0b', gradient: 'linear-gradient(135deg, rgba(245,158,11,0.3) 0%, rgba(239,68,68,0.3) 100%)' },
  { icon: <Radio size={28} />, title: 'AI Risk & Heat Scoring', desc: 'Multi-vector risk engine scores safety, environmental, traffic, and economic impacts (0–100).', color: '#f43f5e', gradient: 'linear-gradient(135deg, rgba(244,63,94,0.3) 0%, rgba(236,72,153,0.3) 100%)' },
  { icon: <Globe size={28} />, title: 'Open Governance Portal', desc: 'Full public transparency portal for live complaint progress & department performance.', color: '#6366f1', gradient: 'linear-gradient(135deg, rgba(99,102,241,0.3) 0%, rgba(168,85,247,0.3) 100%)' },
  { icon: <MessageSquare size={28} />, title: 'Multilingual Assistant', desc: '24/7 AI chatbot in English, Malayalam, & Hindi with voice-to-text input.', color: '#14b8a6', gradient: 'linear-gradient(135deg, rgba(20,184,166,0.3) 0%, rgba(16,185,129,0.3) 100%)' },
  { icon: <BarChart3 size={28} />, title: 'Predictive Seasonal Analytics', desc: 'Forecasts complaint spikes ahead of Monsoon, Summer, and Festival seasons.', color: '#ec4899', gradient: 'linear-gradient(135deg, rgba(236,72,153,0.3) 0%, rgba(244,63,94,0.3) 100%)' },
];

const STATS = [
  { value: 14850, label: 'Complaints Resolved', suffix: '+', icon: <CheckCircle size={24} />, color: '#10b981' },
  { value: 96.4, label: 'AI Detection Accuracy', suffix: '%', icon: <Brain size={24} />, color: '#8b5cf6' },
  { value: 91, label: 'Smart City Health Score', suffix: '%', icon: <Landmark size={24} />, color: '#06b6d4' },
  { value: 1.8, label: 'Avg Resolution Speed', suffix: ' Days', icon: <Clock size={24} />, color: '#f59e0b' },
];

const PROCESS_STEPS = [
  { step: '01', icon: <Camera size={22} />, title: 'Citizen Reports Issue', color: '#4f46e5', desc: 'Upload photo with auto-detected GPS coordinates.' },
  { step: '02', icon: <Brain size={22} />, title: 'AI Neural Processing', color: '#8b5cf6', desc: 'Computer vision calculates damage %, root cause & priority score.' },
  { step: '03', icon: <GitBranch size={22} />, title: 'Smart Auto-Routing', color: '#06b6d4', desc: 'Dispatched to nearest officer with material & cost estimation.' },
  { step: '04', icon: <CheckCircle size={22} />, title: 'Verified Resolution', color: '#10b981', desc: 'Officer fixes issue; before/after slider verified by citizen.' },
];

const TESTIMONIALS = [
  {
    name: 'Dr. Anitha Krishnan',
    role: 'Citizen, Thrissur',
    text: 'Reported a major road fracture near the hospital. AFRO AI classified it as high risk and dispatched an officer within 2 hours. Resolved in 18 hours!',
    rating: 5,
    avatar: 'A',
    badge: 'Smart Citizen Hero',
    color: '#8b5cf6',
  },
  {
    name: 'Mohammed Rashid',
    role: 'Municipal Chairman, Kozhikode',
    text: 'The AI Root Cause and Clustering features allowed us to fix 24 drainage complaints in a single batch dispatch, saving 40% in municipal budget.',
    rating: 5,
    avatar: 'M',
    badge: 'Ward Leader',
    color: '#06b6d4',
  },
  {
    name: 'Priya Nair',
    role: 'Field Engineer, PWD Kerala',
    text: 'The GPS route history and AI cost estimator give field crews exact materials needed before heading to site. Seamless workflow!',
    rating: 5,
    avatar: 'P',
    badge: 'Top Field Officer',
    color: '#10b981',
  },
];

function AmbientGlowBackground() {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
      {/* Orb 1 - Deep Purple */}
      <motion.div
        animate={{
          x: [0, 80, -60, 0],
          y: [0, -100, 60, 0],
          scale: [1, 1.25, 0.9, 1],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute', top: '-10%', left: '15%',
          width: '550px', height: '550px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(79,70,229,0.3) 0%, rgba(139,92,246,0.15) 50%, transparent 80%)',
          filter: 'blur(90px)',
        }}
      />
      {/* Orb 2 - Cyan Glow */}
      <motion.div
        animate={{
          x: [0, -90, 70, 0],
          y: [0, 80, -90, 0],
          scale: [1, 1.2, 0.95, 1],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute', top: '25%', right: '10%',
          width: '500px', height: '500px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(6,182,212,0.25) 0%, rgba(59,130,246,0.12) 50%, transparent 80%)',
          filter: 'blur(100px)',
        }}
      />
      {/* Orb 3 - Emerald Accent */}
      <motion.div
        animate={{
          x: [0, 60, -50, 0],
          y: [0, 50, -60, 0],
        }}
        transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute', bottom: '15%', left: '25%',
          width: '450px', height: '450px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(16,185,129,0.2) 0%, rgba(20,184,166,0.1) 50%, transparent 80%)',
          filter: 'blur(90px)',
        }}
      />
      {/* Subtle Grid overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
        maskImage: 'radial-gradient(ellipse 60% 50% at 50% 30%, #000 70%, transparent 100%)',
        WebkitMaskImage: 'radial-gradient(ellipse 60% 50% at 50% 30%, #000 70%, transparent 100%)',
      }} />
    </div>
  );
}

function FloatingParticles() {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
      {PARTICLES.map(p => (
        <motion.div
          key={p.id}
          style={{
            position: 'absolute',
            left: `${p.x}%`,
            bottom: -10,
            width: p.size,
            height: p.size,
            borderRadius: '50%',
            background: p.id % 4 === 0 ? '#8b5cf6' : p.id % 4 === 1 ? '#06b6d4' : p.id % 4 === 2 ? '#10b981' : '#f59e0b',
            boxShadow: `0 0 10px ${p.id % 2 === 0 ? '#8b5cf6' : '#06b6d4'}`,
          }}
          animate={{
            y: [0, -(window.innerHeight + 100)],
            x: [0, (Math.random() - 0.5) * 80],
            opacity: [0, 0.8, 0.8, 0],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      ))}
    </div>
  );
}

function LiveAIDemoWidget() {
  const [scanStep, setScanStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setScanStep(prev => (prev + 1) % 3);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const demoScans = [
    { title: 'Road Fracture & Pothole', location: 'East Ward 7', damage: 74, severity: 88, root: 'Subsurface water erosion', priority: 'CRITICAL', color: '#ef4444' },
    { title: 'Garbage Overflow & Dumping', location: 'North Market Area', damage: 62, severity: 72, root: 'Bin capacity exceeded', priority: 'HIGH', color: '#f97316' },
    { title: 'Underground Water Leak', location: 'Central Commercial Hub', damage: 84, severity: 91, root: 'Aged PVC pipe micro-fracture', priority: 'CRITICAL', color: '#06b6d4' },
  ];

  const current = demoScans[scanStep];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.3 }}
      style={{
        background: 'rgba(15, 23, 42, 0.75)',
        backdropFilter: 'blur(30px)',
        WebkitBackdropFilter: 'blur(30px)',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        borderRadius: 28,
        padding: '24px',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 30px rgba(79, 70, 229, 0.25)',
        position: 'relative',
        overflow: 'hidden',
        width: '100%',
        maxWidth: 440,
      }}
    >
      {/* Glow highlight */}
      <div style={{ position: 'absolute', top: -50, right: -50, width: 150, height: 150, borderRadius: '50%', background: 'rgba(139, 92, 246, 0.3)', filter: 'blur(40px)' }} />

      {/* Header bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981' }} />
          <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'white', letterSpacing: '0.05em' }}>LIVE AI VISION SCAN</span>
        </div>
        <span style={{ padding: '3px 10px', borderRadius: 20, background: 'rgba(139,92,246,0.2)', color: '#a78bfa', fontSize: '0.7rem', fontWeight: 700, border: '1px solid rgba(139,92,246,0.3)' }}>
          YOLOv11 Active
        </span>
      </div>

      {/* Simulated Image Area */}
      <AnimatePresence mode="wait">
        <motion.div
          key={scanStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.4 }}
          style={{ position: 'relative', height: 150, borderRadius: 18, overflow: 'hidden', background: 'linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 18, border: '1px solid rgba(255,255,255,0.1)' }}
        >
          {/* Grid Scanner Line */}
          <motion.div
            animate={{ top: ['0%', '100%', '0%'] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
            style={{ position: 'absolute', left: 0, right: 0, height: 2, background: 'linear-gradient(90deg, transparent, #06b6d4, #8b5cf6, transparent)', boxShadow: '0 0 15px #06b6d4', zIndex: 10 }}
          />

          <div style={{ textAlign: 'center', zIndex: 5 }}>
            <div style={{ fontSize: '2.8rem', marginBottom: 4 }}>
              {scanStep === 0 ? '🛣️' : scanStep === 1 ? '🗑️' : '💧'}
            </div>
            <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'white' }}>{current.title}</div>
            <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.6)' }}>📍 {current.location}</div>
          </div>

          {/* Bounding Box Simulation */}
          <div style={{ position: 'absolute', inset: '16px', border: `2px dashed ${current.color}`, borderRadius: 12, opacity: 0.8, pointerEvents: 'none' }}>
            <span style={{ position: 'absolute', top: -10, left: 10, background: current.color, color: 'white', fontSize: '0.65rem', padding: '2px 8px', borderRadius: 4, fontWeight: 800 }}>
              DAMAGE {current.damage}%
            </span>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Metrics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
        <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 14, padding: '10px 12px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>SEVERITY HEAT SCORE</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: current.color }}>
            {current.severity} <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>/100</span>
          </div>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 14, padding: '10px 12px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>DISPATCH ETA</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#10b981' }}>
            1.2 <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>Hours</span>
          </div>
        </div>
      </div>

      {/* Root Cause Card */}
      <div style={{ background: 'rgba(139,92,246,0.1)', borderRadius: 14, padding: '10px 14px', border: '1px solid rgba(139,92,246,0.25)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <Brain size={18} style={{ color: '#a78bfa', flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '0.65rem', color: '#a78bfa', fontWeight: 700 }}>PREDICTED ROOT CAUSE</div>
          <div style={{ fontSize: '0.78rem', color: 'white', fontWeight: 600 }}>{current.root}</div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Landing() {
  const { t } = useTranslation();
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, -60]);

  return (
    <div style={{ background: '#0a0f1d', color: '#f8fafc', overflowX: 'hidden', position: 'relative' }}>
      
      {/* ── HERO SECTION ── */}
      <section style={{
        minHeight: '100vh',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '120px 24px 80px',
      }}>
        <AmbientGlowBackground />
        <FloatingParticles />

        <motion.div style={{ y: heroY, width: '100%', maxWidth: 1280, margin: '0 auto', position: 'relative', zIndex: 10 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 48, alignItems: 'center' }} className="hero-grid">
            
            {/* Left Hero Content */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              
              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '8px 18px',
                  borderRadius: 30,
                  background: 'rgba(255, 255, 255, 0.06)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  boxShadow: '0 8px 32px rgba(79, 70, 229, 0.2)',
                  width: 'fit-content',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 22, height: 22, borderRadius: '50%', background: 'linear-gradient(135deg, #4f46e5, #8b5cf6)', color: 'white', fontSize: '0.75rem' }}>⚡</span>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, letterSpacing: '0.05em', color: 'rgba(255, 255, 255, 0.9)', textTransform: 'uppercase' }}>
                  AFRO SMART CITY PLATFORM 4.0
                </span>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981' }} />
              </motion.div>

              {/* Title */}
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.1 }}
                style={{
                  fontSize: 'clamp(2.5rem, 5vw, 4.2rem)',
                  fontWeight: 900,
                  fontFamily: 'var(--font-display)',
                  lineHeight: 1.1,
                  letterSpacing: '-0.03em',
                  margin: 0,
                }}
              >
                Empowering Citizens with{' '}
                <span style={{
                  background: 'linear-gradient(135deg, #818cf8 0%, #c084fc 50%, #38bdf8 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  filter: 'drop-shadow(0 0 35px rgba(129,140,248,0.4))',
                }}>
                  Instant AI Grievance
                </span>{' '}
                Resolution
              </motion.h1>

              {/* Subtitle */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                style={{
                  fontSize: '1.15rem',
                  lineHeight: 1.7,
                  color: 'rgba(226, 232, 240, 0.8)',
                  margin: 0,
                  maxWidth: 580,
                }}
              >
                Next-generation urban intelligence platform. Report issues via voice or camera. Our YOLOv11 neural network predicts root causes, calculates damage %, and dispatches field officers automatically.
              </motion.p>

              {/* Action Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 8 }}
              >
                <Link to="/register" style={{ textDecoration: 'none' }}>
                  <motion.button
                    whileHover={{ scale: 1.05, boxShadow: '0 15px 35px rgba(79, 70, 229, 0.5)' }}
                    whileTap={{ scale: 0.97 }}
                    style={{
                      padding: '16px 36px',
                      borderRadius: 16,
                      background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      color: 'white',
                      fontWeight: 800,
                      fontSize: '1rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      boxShadow: '0 10px 25px rgba(79, 70, 229, 0.35)',
                      fontFamily: 'var(--font-primary)',
                    }}
                  >
                    <Plus size={20} /> Report Issue Now <ArrowRight size={18} />
                  </motion.button>
                </Link>

                <Link to="/transparency" style={{ textDecoration: 'none' }}>
                  <motion.button
                    whileHover={{ scale: 1.04, background: 'rgba(255, 255, 255, 0.12)' }}
                    whileTap={{ scale: 0.97 }}
                    style={{
                      padding: '16px 28px',
                      borderRadius: 16,
                      background: 'rgba(255, 255, 255, 0.06)',
                      backdropFilter: 'blur(20px)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      color: 'white',
                      fontWeight: 700,
                      fontSize: '0.95rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      fontFamily: 'var(--font-primary)',
                    }}
                  >
                    <Globe size={18} style={{ color: '#38bdf8' }} /> Explore Transparency Portal
                  </motion.button>
                </Link>
              </motion.div>

              {/* Quick Feature Highlights */}
              <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginTop: 12, borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 20 }}>
                {[
                  { label: 'YOLOv11 Vision AI', icon: '📷' },
                  { label: 'GPS Officer Routing', icon: '📍' },
                  { label: 'Zero Login Transparency', icon: '🌐' },
                ].map(h => (
                  <div key={h.label} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>
                    <span>{h.icon}</span>
                    <span>{h.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Hero Demo Widget */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <LiveAIDemoWidget />
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── LIVE STATS BAR ── */}
      <section style={{ padding: '40px 24px', position: 'relative', zIndex: 10, borderTop: '1px solid rgba(255,255,255,0.08)', borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(20px)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 24 }}>
          {STATS.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
              whileHover={{ y: -5, background: 'rgba(255, 255, 255, 0.08)' }}
              style={{
                background: 'rgba(255, 255, 255, 0.04)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: 20,
                padding: '24px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                transition: 'all 0.3s ease',
              }}
            >
              <div style={{ width: 52, height: 52, borderRadius: 16, background: `${stat.color}20`, border: `1px solid ${stat.color}40`, color: stat.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {stat.icon}
              </div>
              <div>
                <div style={{ fontSize: '2rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: stat.color, lineHeight: 1 }}>
                  <CountUp end={stat.value} duration={2.5} decimals={stat.value % 1 !== 0 ? 1 : 0} />
                  {stat.suffix}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.6)', fontWeight: 600, marginTop: 4 }}>{stat.label}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── AI FEATURES GRID ── */}
      <section style={{ padding: '100px 24px', position: 'relative', zIndex: 10 }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} style={{ padding: '6px 18px', borderRadius: 20, background: 'rgba(139,92,246,0.15)', color: '#c084fc', fontSize: '0.8rem', fontWeight: 800, display: 'inline-block', marginBottom: 12, border: '1px solid rgba(139,92,246,0.3)' }}>
              ⚡ NEXT-GEN URBAN AI
            </motion.div>
            <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 900, fontFamily: 'var(--font-display)', margin: 0 }}>
              Engineered for Complete Smart City Intelligence
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '1.05rem', marginTop: 12, maxWidth: 600, margin: '12px auto 0' }}>
              From computer vision damage scoring to predictive seasonal forecasting, AFRO automates every phase of grievance management.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.6 }}
                whileHover={{ y: -8, background: 'rgba(255,255,255,0.07)', borderColor: `${f.color}60` }}
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  backdropFilter: 'blur(25px)',
                  WebkitBackdropFilter: 'blur(25px)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: 24,
                  padding: '32px 24px',
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
                }}
              >
                <div style={{ width: 56, height: 56, borderRadius: 18, background: f.gradient, border: `1px solid ${f.color}50`, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20, boxShadow: `0 8px 20px ${f.color}40` }}>
                  {f.icon}
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 10, color: 'white' }}>{f.title}</h3>
                <p style={{ fontSize: '0.88rem', lineHeight: 1.65, color: 'rgba(255,255,255,0.65)', margin: 0 }}>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PROCESS ARCHITECTURE ── */}
      <section style={{ padding: '100px 24px', background: 'rgba(15, 23, 42, 0.5)', position: 'relative', zIndex: 10, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <div style={{ padding: '6px 18px', borderRadius: 20, background: 'rgba(6,182,212,0.15)', color: '#38bdf8', fontSize: '0.8rem', fontWeight: 800, display: 'inline-block', marginBottom: 12, border: '1px solid rgba(6,182,212,0.3)' }}>
              🔄 AUTOMATED WORKFLOW
            </div>
            <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 900, fontFamily: 'var(--font-display)', margin: 0 }}>
              How AFRO Resolves Issues in 4 Steps
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 24, position: 'relative' }}>
            {PROCESS_STEPS.map((s, i) => (
              <motion.div
                key={s.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                whileHover={{ y: -6 }}
                style={{
                  background: 'rgba(255, 255, 255, 0.04)',
                  backdropFilter: 'blur(20px)',
                  border: `1px solid ${s.color}35`,
                  borderRadius: 24,
                  padding: '28px 20px',
                  position: 'relative',
                }}
              >
                <div style={{ fontSize: '2.5rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: `${s.color}40`, position: 'absolute', top: 16, right: 20 }}>
                  {s.step}
                </div>
                <div style={{ width: 44, height: 44, borderRadius: 14, background: `${s.color}20`, color: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                  {s.icon}
                </div>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'white', marginBottom: 8 }}>{s.title}</h4>
                <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.6)', lineHeight: 1.6, margin: 0 }}>{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIAL CAROUSEL ── */}
      <section style={{ padding: '100px 24px', position: 'relative', zIndex: 10 }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <h2 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 900, fontFamily: 'var(--font-display)', margin: 0 }}>
              Trusted by Citizens & City Leaders
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                whileHover={{ y: -6 }}
                style={{
                  background: 'rgba(255, 255, 255, 0.04)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: 24,
                  padding: '32px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ display: 'flex', gap: 4, color: '#f59e0b', marginBottom: 16 }}>
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} size={16} fill="#f59e0b" />
                    ))}
                  </div>
                  <p style={{ fontSize: '0.95rem', lineHeight: 1.7, color: 'rgba(255,255,255,0.8)', fontStyle: 'italic', marginBottom: 24 }}>
                    "{t.text}"
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 16 }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: `linear-gradient(135deg, ${t.color}, ${t.color}aa)`, color: 'white', fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>
                    {t.avatar}
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, color: 'white', fontSize: '0.95rem' }}>{t.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>{t.role}</div>
                  </div>
                  <span style={{ marginLeft: 'auto', padding: '3px 10px', borderRadius: 20, background: `${t.color}20`, color: t.color, fontSize: '0.7rem', fontWeight: 800 }}>
                    {t.badge}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section style={{ padding: '80px 24px 120px', position: 'relative', zIndex: 10 }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            style={{
              background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.4) 0%, rgba(139, 92, 246, 0.3) 50%, rgba(6, 182, 212, 0.3) 100%)',
              backdropFilter: 'blur(30px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: 32,
              padding: '60px 40px',
              textAlign: 'center',
              boxShadow: '0 30px 80px rgba(79, 70, 229, 0.3)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div style={{ position: 'absolute', top: -50, right: -50, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', filter: 'blur(50px)' }} />
            
            <h2 style={{ fontSize: 'clamp(2.2rem, 4vw, 3.2rem)', fontWeight: 900, fontFamily: 'var(--font-display)', color: 'white', marginBottom: 16 }}>
              Ready to Experience AI Smart City Governance?
            </h2>
            <p style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.85)', maxWidth: 620, margin: '0 auto 32px', lineHeight: 1.6 }}>
              Join thousands of citizens making their city safer, cleaner, and smarter with real-time AI tracking.
            </p>
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/register" style={{ textDecoration: 'none' }}>
                <button className="btn btn-primary btn-lg" style={{ padding: '16px 36px', borderRadius: 16, fontSize: '1rem', fontWeight: 800 }}>
                  Create Free Account →
                </button>
              </Link>
              <Link to="/transparency" style={{ textDecoration: 'none' }}>
                <button className="btn btn-secondary btn-lg" style={{ padding: '16px 28px', borderRadius: 16, fontSize: '0.95rem', fontWeight: 700, background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.25)' }}>
                  View Open Portal
                </button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ padding: '40px 24px 30px', borderTop: '1px solid rgba(255,255,255,0.08)', background: '#070a14', color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: '1.2rem' }}>⚡</span>
            <span style={{ fontWeight: 800, color: 'white', fontFamily: 'var(--font-display)' }}>AFRO Smart City Platform</span>
          </div>
          <div>© 2026 AFRO AI Governance. All Rights Reserved.</div>
          <div style={{ display: 'flex', gap: 16 }}>
            <Link to="/transparency" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none' }}>Transparency</Link>
            <Link to="/login" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none' }}>Login</Link>
            <Link to="/register" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none' }}>Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
