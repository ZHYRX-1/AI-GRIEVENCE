import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { QRCodeSVG } from 'qrcode.react';
import {
  MapPin, Clock, User, Building2, CheckCircle, ChevronRight,
  Download, Share2, MessageSquare, Star, Brain, AlertTriangle,
  Camera, FileText, Phone, Calendar, Award, Zap, Shield,
  TrendingUp, DollarSign, Wrench, Users, ThumbsUp, ThumbsDown,
  Flag, Search, Copy, Link2,
  Activity, BarChart2, Thermometer, Target, CloudRain,
} from 'lucide-react';
import { useComplaintStore } from '../../store';
import type { Complaint } from '../../store';
import { generateMockComplaints } from '../../services/api';
import { formatDistanceToNow, format } from 'date-fns';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';

// ── Status Config ─────────────────────────────────────
const STATUS_INFO: Record<string, { icon: string; label: string; color: string; desc: string }> = {
  submitted:   { icon: '📤', label: 'Submitted',   color: '#94a3b8', desc: 'Your complaint has been received' },
  verified:    { icon: '✅', label: 'Verified',    color: '#3b82f6', desc: 'AI has verified and categorized' },
  assigned:    { icon: '👤', label: 'Assigned',    color: '#8b5cf6', desc: 'Assigned to department' },
  accepted:    { icon: '👍', label: 'Accepted',    color: '#06b6d4', desc: 'Officer has accepted' },
  in_progress: { icon: '⚙️', label: 'In Progress', color: '#f59e0b', desc: 'Officer is working on the issue' },
  inspection:  { icon: '🔍', label: 'Inspection',  color: '#f97316', desc: 'Under detailed inspection' },
  resolved:    { icon: '✨', label: 'Resolved',    color: '#10b981', desc: 'Issue has been resolved' },
  closed:      { icon: '🔒', label: 'Closed',      color: '#64748b', desc: 'Complaint closed' },
};
const STATUS_ORDER = ['submitted','verified','assigned','accepted','in_progress','inspection','resolved','closed'];

// ── AI Mock Data Generators ────────────────────────────
function getAIRootCause(category: string) {
  const map: Record<string, { cause: string; confidence: number; action: string; icon: string }> = {
    'Road Damage': { cause: 'Poor drainage + heavy vehicle load causing subsurface erosion', confidence: 94, action: 'Install drainage channels and use high-grade asphalt mix', icon: '🛣️' },
    'Garbage':     { cause: 'Insufficient waste collection frequency in high-density zone', confidence: 91, action: 'Increase collection to 3x/week and deploy smart bins', icon: '🗑️' },
    'Water':       { cause: 'Aged underground pipe (estimated 15+ years) with micro-fractures', confidence: 88, action: 'Schedule pipe replacement and pressure testing', icon: '💧' },
    'Electricity': { cause: 'Power supply fault — aging transformer overload during peak hours', confidence: 93, action: 'Replace transformer and upgrade cable insulation', icon: '⚡' },
    'Sanitation':  { cause: 'Blocked storm drain causing overflow during rainfall events', confidence: 89, action: 'Perform drain jetting and install debris filters', icon: '🚽' },
  };
  return map[category] || { cause: 'Environmental degradation due to lack of preventive maintenance', confidence: 85, action: 'Schedule comprehensive infrastructure audit', icon: '🏗️' };
}

function getAIRiskAssessment(priority: string) {
  const base = priority === 'critical' ? [92,88,85,78] : priority === 'high' ? [75,65,70,60] : priority === 'medium' ? [50,45,40,35] : [25,20,30,15];
  return {
    publicSafety: base[0], environmental: base[1], traffic: base[2], economic: base[3],
    overall: Math.round((base[0]+base[1]+base[2]+base[3])/4),
  };
}

function getHeatScore(priority: string) {
  const map: Record<string, number> = { critical: 94, high: 76, medium: 52, low: 28 };
  return map[priority] || 50;
}

function getRepairCost(category: string) {
  const map: Record<string, { cost: number; workers: number; materials: string[]; days: number }> = {
    'Road Damage': { cost: 4800, workers: 5, materials: ['Asphalt 2T', 'Gravel 500kg', 'Road Cones 20x'], days: 3 },
    'Garbage':     { cost: 320,  workers: 2, materials: ['Waste Bags', 'Cleaning Solution', 'Gloves'], days: 1 },
    'Water':       { cost: 2200, workers: 3, materials: ['PVC Pipe 50m', 'Joints', 'Cement Bags 10x'], days: 2 },
    'Electricity': { cost: 1600, workers: 2, materials: ['Cable 100m', 'Transformer Fuse', 'Insulation Tape'], days: 1 },
    'Sanitation':  { cost: 900,  workers: 2, materials: ['Drain Jet Pump', 'Disinfectant 20L', 'PPE Kits'], days: 1 },
  };
  return map[category] || { cost: 1500, workers: 3, materials: ['General Materials'], days: 2 };
}

function getMaintenanceRecs(category: string) {
  const map: Record<string, string[]> = {
    'Road Damage': ['Resurface entire stretch quarterly', 'Add speed bumps near junction', 'Improve stormwater drainage'],
    'Garbage':     ['Install smart waste bins with fill sensors', 'Deploy composting units', 'Citizen awareness campaign'],
    'Water':       ['Annual pipe pressure test', 'Replace pipes older than 12 years', 'Install smart water meters'],
    'Electricity': ['Monthly transformer inspection', 'Tree trimming near power lines', 'Underground cable upgrade'],
    'Sanitation':  ['Monthly drain jetting', 'Install grease traps', 'Seasonal deep cleaning'],
  };
  return map[category] || ['Comprehensive preventive audit', 'Staff training', 'Digital monitoring setup'];
}

// ── SLA Countdown ──────────────────────────────────────
function SLACountdown({ deadline, breached }: { deadline: string; breached: boolean }) {
  const [remaining, setRemaining] = useState(Math.max(0, new Date(deadline).getTime() - Date.now()));
  useEffect(() => {
    const interval = setInterval(() => setRemaining(Math.max(0, new Date(deadline).getTime() - Date.now())), 1000);
    return () => clearInterval(interval);
  }, [deadline]);
  const hours = Math.floor(remaining / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  const isWarning = remaining < 2 * 3600000;
  return (
    <div style={{ padding: '12px 16px', borderRadius: 14, background: breached ? 'rgba(239,68,68,0.1)' : isWarning ? 'rgba(234,179,8,0.1)' : 'rgba(16,185,129,0.1)', border: `1px solid ${breached ? 'rgba(239,68,68,0.3)' : isWarning ? 'rgba(234,179,8,0.3)' : 'rgba(16,185,129,0.3)'}` }}>
      <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-tertiary)', marginBottom: 4 }}>
        {breached ? '⚠️ SLA BREACHED' : '⏱️ SLA DEADLINE'}
      </div>
      <div style={{ fontSize: '1.5rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: breached ? '#ef4444' : isWarning ? '#f59e0b' : '#10b981' }}>
        {breached ? 'OVERDUE' : `${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`}
      </div>
      <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', marginTop: 2 }}>
        Deadline: {format(new Date(deadline), 'dd MMM yyyy, hh:mm a')}
      </div>
    </div>
  );
}

// ── Severity Heat Score ────────────────────────────────
function HeatScoreRing({ score }: { score: number }) {
  const color = score >= 80 ? '#ef4444' : score >= 60 ? '#f97316' : score >= 40 ? '#f59e0b' : '#10b981';
  const label = score >= 80 ? 'Critical' : score >= 60 ? 'High' : score >= 40 ? 'Medium' : 'Low';
  const r = 54, circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div style={{ position: 'relative', width: 140, height: 140 }}>
        <svg width="140" height="140" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="70" cy="70" r={r} fill="none" stroke="rgba(100,116,139,0.15)" strokeWidth="10" />
          <motion.circle cx="70" cy="70" r={r} fill="none" stroke={color} strokeWidth="10"
            strokeDasharray={`${circ}`} initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: circ - dash }} transition={{ duration: 1.5, ease: 'easeOut' }}
            strokeLinecap="round" />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 }}
            style={{ fontSize: '2rem', fontWeight: 900, fontFamily: 'var(--font-display)', color, lineHeight: 1 }}>
            {score}
          </motion.div>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)', fontWeight: 600 }}>/ 100</div>
        </div>
      </div>
      <div style={{ padding: '4px 16px', borderRadius: 20, fontSize: '0.8rem', fontWeight: 700, background: `${color}20`, color }}>
        🌡️ {label} Severity
      </div>
    </div>
  );
}

// ── Before/After Slider ────────────────────────────────
function BeforeAfterSlider() {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    setPosition(x);
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.touches[0].clientX - rect.left) / rect.width) * 100));
    setPosition(x);
  };
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <Camera size={16} style={{ color: '#8b5cf6' }} />
        <span style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)' }}>Before / After Comparison</span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>← Drag slider →</span>
      </div>
      <div ref={containerRef} onMouseMove={handleMouseMove} onTouchMove={handleTouchMove}
        style={{ position: 'relative', height: 180, borderRadius: 16, overflow: 'hidden', cursor: 'col-resize', background: 'var(--bg-tertiary)', userSelect: 'none' }}>
        {/* Before (full width) */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #7f1d1d 0%, #92400e 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.8)' }}>
            <div style={{ fontSize: '2rem', marginBottom: 6 }}>🕳️</div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>BEFORE</div>
            <div style={{ fontSize: '0.7rem', opacity: 0.7 }}>Pothole — Damaged Road</div>
          </div>
        </div>
        {/* After (clipped) */}
        <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${100-position}% 0 0)`, background: 'linear-gradient(135deg, #064e3b 0%, #065f46 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.8)' }}>
            <div style={{ fontSize: '2rem', marginBottom: 6 }}>✅</div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>AFTER</div>
            <div style={{ fontSize: '0.7rem', opacity: 0.7 }}>Repaired — Smooth Road</div>
          </div>
        </div>
        {/* Slider handle */}
        <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${position}%`, transform: 'translateX(-50%)', width: 2, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'white', border: '3px solid rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.3)', flexShrink: 0 }}>
            <span style={{ fontSize: '0.8rem' }}>⇔</span>
          </div>
        </div>
        <div style={{ position: 'absolute', top: 8, left: 10, padding: '3px 10px', background: 'rgba(0,0,0,0.5)', borderRadius: 20, fontSize: '0.7rem', color: 'white', fontWeight: 700 }}>BEFORE</div>
        <div style={{ position: 'absolute', top: 8, right: 10, padding: '3px 10px', background: 'rgba(0,0,0,0.5)', borderRadius: 20, fontSize: '0.7rem', color: 'white', fontWeight: 700 }}>AFTER</div>
      </div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────
export default function ComplaintTracking() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { complaints, setComplaints } = useComplaintStore();
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [activeTab, setActiveTab] = useState<'timeline' | 'details' | 'ai' | 'risk' | 'cost'>('timeline');
  const [vote, setVote] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (complaints.length === 0) {
      const mock = generateMockComplaints(10) as any;
      setComplaints(mock);
      setComplaint(mock[0]);
    } else {
      const found = complaints.find(c => c.id === id);
      setComplaint(found || complaints[0]);
    }
  }, [id, complaints]);

  if (!complaint) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '2rem', marginBottom: 12, animation: 'spin 1s linear infinite' }}>⚙️</div>
        <p style={{ color: 'var(--text-secondary)' }}>Loading complaint...</p>
      </div>
    </div>
  );

  const statusIdx = STATUS_ORDER.indexOf(complaint.status);
  const aiRoot = getAIRootCause(complaint.category);
  const aiRisk = getAIRiskAssessment(complaint.priority);
  const heatScore = getHeatScore(complaint.priority);
  const repairCost = getRepairCost(complaint.category);
  const maintenanceRecs = getMaintenanceRecs(complaint.category);
  const riskColor = aiRisk.overall >= 75 ? '#ef4444' : aiRisk.overall >= 50 ? '#f97316' : aiRisk.overall >= 25 ? '#f59e0b' : '#10b981';
  const riskLabel = aiRisk.overall >= 75 ? 'Critical' : aiRisk.overall >= 50 ? 'High' : aiRisk.overall >= 25 ? 'Medium' : 'Low';

  const shareUrl = `https://afro.gov.in/track/${complaint.id}`;
  const shareText = `Check complaint #${complaint.id} on AFRO Smart City Platform`;
  const handleCopy = () => { navigator.clipboard.writeText(shareUrl); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  const tabs = [
    { id: 'timeline', label: '📋 Timeline' },
    { id: 'details',  label: '📄 Details' },
    { id: 'ai',       label: '🧠 AI Analysis' },
    { id: 'risk',     label: '⚠️ Risk & Cost' },
    { id: 'cost',     label: '🔧 Maintenance' },
  ] as const;

  const radarData = [
    { metric: 'Safety',   A: aiRisk.publicSafety },
    { metric: 'Environ',  A: aiRisk.environmental },
    { metric: 'Traffic',  A: aiRisk.traffic },
    { metric: 'Economic', A: aiRisk.economic },
  ];

  const card = { background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 20, padding: '20px', boxShadow: 'var(--glass-shadow)' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <Link to=".." style={{ color: 'var(--text-tertiary)', textDecoration: 'none', fontSize: '0.875rem' }}>← Back</Link>
            <span style={{ color: 'var(--text-tertiary)' }}>/</span>
            <span style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.875rem' }}>#{complaint.id}</span>
          </div>
          <h2 style={{ margin: 0, fontSize: '1.3rem' }}>{complaint.title}</h2>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {/* Share Buttons */}
          <button onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`,'_blank')} title="Share on WhatsApp"
            style={{ width: 36, height: 36, borderRadius: 10, background: '#25d366', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', color: 'white' }}>
            💬
          </button>
          <button onClick={() => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,'_blank')} title="Share on Twitter"
            style={{ width: 36, height: 36, borderRadius: 10, background: '#1d9bf0', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', color: 'white' }}>
            𝕏
          </button>
          <button onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,'_blank')} title="Share on Facebook"
            style={{ width: 36, height: 36, borderRadius: 10, background: '#1877f2', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', color: 'white' }}>
            f
          </button>
          <button onClick={handleCopy} title="Copy Link"
            style={{ padding: '0 14px', height: 36, borderRadius: 10, background: copied ? '#10b981' : 'var(--bg-glass)', border: 'var(--glass-border)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', fontWeight: 600, color: copied ? 'white' : 'var(--text-primary)', transition: 'all 0.2s' }}>
            <Copy size={14} /> {copied ? 'Copied!' : 'Copy Link'}
          </button>
        </div>
      </div>

      {/* Status Bar */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={card}>
        <div style={{ display: 'flex', gap: 0, overflowX: 'auto', paddingBottom: 4 }}>
          {STATUS_ORDER.map((s, i) => {
            const info = STATUS_INFO[s];
            const done = i <= statusIdx;
            const current = i === statusIdx;
            return (
              <div key={s} style={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: 80 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flex: 1 }}>
                  <motion.div animate={{ scale: current ? [1, 1.15, 1] : 1 }} transition={{ repeat: current ? Infinity : 0, duration: 1.5 }}
                    style={{ width: 36, height: 36, borderRadius: '50%', background: done ? info.color : 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', border: current ? `3px solid ${info.color}` : '2px solid transparent', boxShadow: current ? `0 0 12px ${info.color}60` : 'none', transition: 'all 0.3s' }}>
                    {done ? info.icon : '○'}
                  </motion.div>
                  <span style={{ fontSize: '0.62rem', fontWeight: current ? 700 : 500, color: done ? info.color : 'var(--text-tertiary)', textAlign: 'center', whiteSpace: 'nowrap' }}>{info.label}</span>
                </div>
                {i < STATUS_ORDER.length - 1 && (
                  <div style={{ flex: 0, width: 24, height: 2, background: i < statusIdx ? 'var(--brand-primary)' : 'var(--bg-tertiary)', transition: 'background 0.3s', borderRadius: 2 }} />
                )}
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Community Voting */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
        style={{ ...card, background: 'linear-gradient(135deg, rgba(79,70,229,0.08) 0%, rgba(139,92,246,0.08) 100%)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: 2 }}>🗳️ Community Voting</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Help prioritize this complaint</div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[
              { label: '🚨 Urgent', value: 'urgent', color: '#ef4444' },
              { label: '📋 Not Urgent', value: 'not_urgent', color: '#64748b' },
              { label: '🚩 Fake', value: 'fake', color: '#f97316' },
              { label: '🔍 Needs Inspection', value: 'inspect', color: '#8b5cf6' },
            ].map(v => (
              <button key={v.value} onClick={() => setVote(v.value)}
                style={{ padding: '6px 14px', borderRadius: 20, border: `1.5px solid ${vote === v.value ? v.color : 'rgba(100,116,139,0.2)'}`, background: vote === v.value ? `${v.color}20` : 'transparent', color: vote === v.value ? v.color : 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'var(--font-primary)' }}>
                {v.label}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24 }}>
        {/* Left — Tabs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Tab Nav */}
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 16, padding: 6 }}>
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id as any)}
                style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: activeTab === tab.id ? 'var(--gradient-primary)' : 'transparent', color: activeTab === tab.id ? 'white' : 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer', fontSize: '0.8rem', whiteSpace: 'nowrap', fontFamily: 'var(--font-primary)', transition: 'all 0.2s', boxShadow: activeTab === tab.id ? '0 4px 12px rgba(79,70,229,0.3)' : 'none' }}>
                {tab.label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'timeline' && (
              <motion.div key="timeline" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={card}>
                <h4 style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}><Clock size={18} style={{ color: '#4f46e5' }} /> Activity Timeline</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                  {complaint.timeline?.length ? complaint.timeline.map((event, i) => (
                    <div key={i} style={{ display: 'flex', gap: 16 }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{ width: 12, height: 12, borderRadius: '50%', background: i === 0 ? '#4f46e5' : '#374151', flexShrink: 0, marginTop: 4 }} />
                        {i < complaint.timeline.length - 1 && <div style={{ width: 2, flex: 1, background: 'var(--bg-tertiary)', margin: '4px 0' }} />}
                      </div>
                      <div style={{ paddingBottom: 20 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)', marginBottom: 2 }}>
                          {STATUS_INFO[event.status]?.label || event.status}
                        </div>
                        {event.note && <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 4 }}>{event.note}</div>}
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>
                          {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
                          {event.officer && ` • ${event.officer}`}
                        </div>
                      </div>
                    </div>
                  )) : (
                    <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-tertiary)' }}>
                      <div style={{ fontSize: '2rem', marginBottom: 8 }}>📋</div>
                      <p>Complaint submitted. Processing...</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'details' && (
              <motion.div key="details" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={card}>
                  <h4 style={{ marginBottom: 16 }}>📄 Complaint Details</h4>
                  {[
                    { label: 'ID', value: complaint.id, icon: '🔖' },
                    { label: 'Category', value: complaint.category, icon: '📂' },
                    { label: 'Department', value: complaint.department, icon: '🏢' },
                    { label: 'Priority', value: complaint.priority.toUpperCase(), icon: '⚡' },
                    { label: 'Location', value: complaint.location.address, icon: '📍' },
                    { label: 'Submitted', value: format(new Date(complaint.createdAt), 'dd MMM yyyy'), icon: '📅' },
                  ].map(item => (
                    <div key={item.label} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 0', borderBottom: '1px solid var(--bg-tertiary)' }}>
                      <span style={{ fontSize: '1rem', flexShrink: 0 }}>{item.icon}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', marginBottom: 2 }}>{item.label}</div>
                        <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>{item.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={card}>
                  <h4 style={{ marginBottom: 12 }}>📝 Description</h4>
                  <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.875rem' }}>{complaint.description}</p>
                </div>
                {complaint.status === 'resolved' && <BeforeAfterSlider />}
              </motion.div>
            )}

            {activeTab === 'ai' && (
              <motion.div key="ai" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* Root Cause */}
                <div style={{ ...card, background: 'linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(79,70,229,0.05) 100%)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(139,92,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem' }}>{aiRoot.icon}</div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-primary)' }}>🔍 AI Root Cause Analysis</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Powered by AFRO Intelligence Engine v4.2</div>
                    </div>
                    <div style={{ marginLeft: 'auto', textAlign: 'center' }}>
                      <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#8b5cf6', fontFamily: 'var(--font-display)' }}>{aiRoot.confidence}%</div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)' }}>Confidence</div>
                    </div>
                  </div>
                  <div style={{ padding: '14px', borderRadius: 14, background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.2)', marginBottom: 12 }}>
                    <div style={{ fontSize: '0.7rem', color: '#8b5cf6', fontWeight: 700, marginBottom: 6 }}>ROOT CAUSE IDENTIFIED</div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.6 }}>{aiRoot.cause}</div>
                  </div>
                  <div style={{ padding: '14px', borderRadius: 14, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
                    <div style={{ fontSize: '0.7rem', color: '#10b981', fontWeight: 700, marginBottom: 6 }}>💡 SUGGESTED PREVENTIVE ACTION</div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.6 }}>{aiRoot.action}</div>
                  </div>
                  {/* Confidence bar */}
                  <div style={{ marginTop: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                      <span>AI Confidence Level</span><span>{aiRoot.confidence}%</span>
                    </div>
                    <div style={{ height: 8, borderRadius: 4, background: 'var(--bg-tertiary)', overflow: 'hidden' }}>
                      <motion.div initial={{ width: 0 }} animate={{ width: `${aiRoot.confidence}%` }} transition={{ duration: 1.5, ease: 'easeOut' }}
                        style={{ height: '100%', borderRadius: 4, background: 'linear-gradient(90deg, #8b5cf6, #4f46e5)' }} />
                    </div>
                  </div>
                </div>

                {/* AI Severity Heat Score */}
                <div style={card}>
                  <h4 style={{ marginBottom: 16 }}>🌡️ AI Severity Heat Score</h4>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                    <HeatScoreRing score={heatScore} />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {[
                          { label: 'Citizen Impact', val: Math.round(heatScore * 0.9), color: '#ef4444' },
                          { label: 'Urgency Level', val: Math.round(heatScore * 1.02), color: '#f97316' },
                          { label: 'Repeat Reports', val: Math.round(heatScore * 0.7), color: '#f59e0b' },
                          { label: 'Resolution Speed', val: Math.round(heatScore * 0.85), color: '#10b981' },
                        ].map(m => (
                          <div key={m.label}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: '0.75rem' }}>
                              <span style={{ color: 'var(--text-secondary)' }}>{m.label}</span>
                              <span style={{ color: m.color, fontWeight: 700 }}>{Math.min(100, m.val)}</span>
                            </div>
                            <div style={{ height: 6, borderRadius: 3, background: 'var(--bg-tertiary)', overflow: 'hidden' }}>
                              <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, m.val)}%` }} transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
                                style={{ height: '100%', background: m.color, borderRadius: 3 }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* AI Analysis panel from complaint */}
                {complaint.aiAnalysis && (
                  <div style={card}>
                    <h4 style={{ marginBottom: 16 }}>🤖 Detailed AI Classification</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      {[
                        { label: 'Category', value: complaint.aiAnalysis.category },
                        { label: 'Subcategory', value: complaint.aiAnalysis.subcategory },
                        { label: 'Department', value: complaint.aiAnalysis.department },
                        { label: 'AI Confidence', value: `${Math.round(complaint.aiAnalysis.confidence * 100)}%` },
                        { label: 'Est. Resolution', value: complaint.aiAnalysis.estimatedTime },
                        { label: 'Sentiment', value: complaint.aiAnalysis.sentimentLabel },
                      ].map(item => (
                        <div key={item.label} style={{ padding: '12px', borderRadius: 12, background: 'var(--bg-tertiary)' }}>
                          <div style={{ fontSize: '0.68rem', color: 'var(--text-tertiary)', marginBottom: 4, fontWeight: 600 }}>{item.label.toUpperCase()}</div>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{item.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'risk' && (
              <motion.div key="risk" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* Risk Assessment */}
                <div style={card}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                    <h4 style={{ margin: 0 }}>⚠️ AI Risk Assessment</h4>
                    <div style={{ padding: '6px 18px', borderRadius: 20, fontWeight: 800, fontSize: '0.85rem', background: `${riskColor}20`, color: riskColor, border: `1px solid ${riskColor}40` }}>
                      {riskLabel} Risk
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                    {[
                      { label: '🛡️ Public Safety', val: aiRisk.publicSafety, color: '#ef4444' },
                      { label: '🌿 Environmental', val: aiRisk.environmental, color: '#10b981' },
                      { label: '🚦 Traffic Impact', val: aiRisk.traffic, color: '#f59e0b' },
                      { label: '💰 Economic Impact', val: aiRisk.economic, color: '#06b6d4' },
                    ].map(r => (
                      <div key={r.label} style={{ padding: '14px', borderRadius: 14, background: 'var(--bg-tertiary)', textAlign: 'center' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: 8 }}>{r.label}</div>
                        <div style={{ fontSize: '2rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: r.color }}>{r.val}</div>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)' }}>/ 100</div>
                        <div style={{ marginTop: 8, height: 6, borderRadius: 3, background: 'var(--bg-glass)', overflow: 'hidden' }}>
                          <motion.div initial={{ width: 0 }} animate={{ width: `${r.val}%` }} transition={{ duration: 1.2, ease: 'easeOut' }}
                            style={{ height: '100%', background: r.color, borderRadius: 3 }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  {/* Radar */}
                  <ResponsiveContainer width="100%" height={200}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="rgba(100,116,139,0.2)" />
                      <PolarAngleAxis dataKey="metric" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                      <Radar name="Risk" dataKey="A" stroke={riskColor} fill={riskColor} fillOpacity={0.2} strokeWidth={2} dot={{ r: 4, fill: riskColor }} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                {/* Repair Cost */}
                <div style={{ ...card, background: 'linear-gradient(135deg, rgba(16,185,129,0.06) 0%, rgba(6,182,212,0.06) 100%)' }}>
                  <h4 style={{ marginBottom: 16 }}>💰 AI Repair Cost Estimation</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
                    {[
                      { label: 'Estimated Cost', value: `$${repairCost.cost.toLocaleString()}`, icon: '💵', color: '#10b981' },
                      { label: 'Workers Required', value: `${repairCost.workers} persons`, icon: '👷', color: '#f59e0b' },
                      { label: 'Est. Duration', value: `${repairCost.days} Day${repairCost.days > 1 ? 's' : ''}`, icon: '📅', color: '#4f46e5' },
                    ].map(item => (
                      <div key={item.label} style={{ padding: '16px', borderRadius: 16, background: 'var(--bg-glass)', border: 'var(--glass-border)', textAlign: 'center' }}>
                        <div style={{ fontSize: '1.5rem', marginBottom: 8 }}>{item.icon}</div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: item.color }}>{item.value}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', marginTop: 4 }}>{item.label}</div>
                      </div>
                    ))}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 8 }}>🔧 Materials Required</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {repairCost.materials.map(m => (
                        <span key={m} style={{ padding: '4px 12px', borderRadius: 20, background: 'rgba(79,70,229,0.1)', color: '#818cf8', fontSize: '0.78rem', fontWeight: 600 }}>{m}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'cost' && (
              <motion.div key="cost" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={card}>
                  <h4 style={{ marginBottom: 16 }}>🔧 AI Maintenance Recommendations</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {maintenanceRecs.map((rec, i) => (
                      <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                        style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '14px', borderRadius: 14, background: 'var(--bg-tertiary)' }}>
                        <div style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(79,70,229,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '1rem' }}>
                          {['🔄','🛠️','📊'][i % 3]}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{rec}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: 4 }}>
                            Priority: {i === 0 ? '🔴 High' : i === 1 ? '🟡 Medium' : '🟢 Low'}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
                {/* Before/After slider always shown in maintenance tab */}
                <div style={card}>
                  <BeforeAfterSlider />
                </div>
                {/* Feedback section */}
                {complaint.status === 'resolved' && (
                  <div style={card}>
                    <h4 style={{ marginBottom: 16 }}>⭐ Rate Resolution</h4>
                    {!feedbackSubmitted ? (
                      <div>
                        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                          {[1,2,3,4,5].map(s => (
                            <button key={s} onClick={() => setRating(s)}
                              style={{ fontSize: '1.5rem', background: 'none', border: 'none', cursor: 'pointer', opacity: s <= rating ? 1 : 0.3, transition: 'all 0.2s', transform: s <= rating ? 'scale(1.2)' : 'scale(1)' }}>
                              ⭐
                            </button>
                          ))}
                        </div>
                        <textarea value={feedback} onChange={e => setFeedback(e.target.value)} placeholder="Share your experience..."
                          style={{ width: '100%', padding: '12px', background: 'var(--bg-tertiary)', border: 'var(--glass-border)', borderRadius: 12, color: 'var(--text-primary)', fontFamily: 'var(--font-primary)', fontSize: '0.875rem', resize: 'vertical', minHeight: 80, boxSizing: 'border-box' }} />
                        <button onClick={() => setFeedbackSubmitted(true)} disabled={!rating}
                          style={{ marginTop: 12, padding: '10px 24px', background: rating ? 'var(--gradient-primary)' : 'var(--bg-tertiary)', color: rating ? 'white' : 'var(--text-tertiary)', border: 'none', borderRadius: 12, fontWeight: 700, cursor: rating ? 'pointer' : 'not-allowed', fontSize: '0.875rem' }}>
                          Submit Feedback
                        </button>
                      </div>
                    ) : (
                      <div style={{ textAlign: 'center', padding: '20px' }}>
                        <div style={{ fontSize: '2rem', marginBottom: 8 }}>🙏</div>
                        <div style={{ fontWeight: 700, color: '#10b981' }}>Thank you for your feedback!</div>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* SLA */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <SLACountdown deadline={complaint.sla.deadline} breached={complaint.sla.breached} />
          </motion.div>

          {/* QR Code */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} style={{ ...card, textAlign: 'center' }}>
            <h5 style={{ marginBottom: 12, fontSize: '0.875rem' }}>📱 QR Code</h5>
            <QRCodeSVG value={`AFRO:${complaint.id}`} size={130} level="M"
              style={{ background: 'white', padding: 8, borderRadius: 12 }} />
            <p style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', marginTop: 8 }}>Scan to track complaint</p>
          </motion.div>

          {/* Officer */}
          {complaint.officer && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }} style={card}>
              <h5 style={{ marginBottom: 12, fontSize: '0.875rem' }}>👮 Assigned Officer</h5>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'white', fontSize: '1rem' }}>
                  {complaint.officer.name.charAt(0)}
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{complaint.officer.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{complaint.officer.phone}</div>
                  {complaint.officer.eta && <div style={{ fontSize: '0.7rem', color: '#10b981', marginTop: 2 }}>ETA: {complaint.officer.eta}</div>}
                </div>
              </div>
            </motion.div>
          )}

          {/* Risk Summary Card */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} style={{ ...card, border: `1px solid ${riskColor}40`, background: `linear-gradient(135deg, ${riskColor}08 0%, transparent 100%)` }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 700, marginBottom: 8 }}>⚠️ OVERALL RISK LEVEL</div>
            <div style={{ fontSize: '2rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: riskColor }}>{aiRisk.overall}</div>
            <div style={{ fontSize: '0.75rem', color: riskColor, fontWeight: 700, marginBottom: 12 }}>{riskLabel} Risk / 100</div>
            <div style={{ height: 8, borderRadius: 4, background: 'var(--bg-tertiary)', overflow: 'hidden' }}>
              <motion.div initial={{ width: 0 }} animate={{ width: `${aiRisk.overall}%` }} transition={{ duration: 1.5 }}
                style={{ height: '100%', background: `linear-gradient(90deg, ${riskColor}, ${riskColor}aa)`, borderRadius: 4 }} />
            </div>
          </motion.div>

          {/* Heat Score Mini */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }} style={card}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 700, marginBottom: 12 }}>🌡️ SEVERITY HEAT SCORE</div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <HeatScoreRing score={heatScore} />
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
