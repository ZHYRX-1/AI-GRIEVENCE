import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useDropzone } from 'react-dropzone';
import {
  ChevronRight, ChevronLeft, Brain, Upload, MapPin, Eye,
  CheckCircle, Mic, MicOff, Image, Video, X, Loader2,
  AlertTriangle, Clock, Building2, Zap, Star, QrCode, FileText,
  Shield, ShieldAlert, Sparkles, Save, RotateCcw,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuthStore, useComplaintStore } from '../../store';
import { mockAIAnalyze } from '../../services/api';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { id: 'road', icon: '🛣️', label: 'Road Damage', color: '#f97316', sub: ['Pothole', 'Road Crack', 'Damaged Footpath', 'Speed Bump'] },
  { id: 'garbage', icon: '🗑️', label: 'Garbage & Waste', color: '#10b981', sub: ['Illegal Dumping', 'Overflowing Bin', 'Construction Waste'] },
  { id: 'water', icon: '💧', label: 'Water & Sewage', color: '#06b6d4', sub: ['Water Leakage', 'Sewage Overflow', 'Drainage Blockage'] },
  { id: 'electricity', icon: '⚡', label: 'Electricity', color: '#f59e0b', sub: ['Broken Streetlight', 'Electrical Hazard', 'Power Outage'] },
  { id: 'tree', icon: '🌳', label: 'Trees & Environment', color: '#22c55e', sub: ['Fallen Tree', 'Dead Tree', 'Overgrown Branches'] },
  { id: 'traffic', icon: '🚦', label: 'Traffic Signals', color: '#8b5cf6', sub: ['Signal Failure', 'Damaged Sign', 'Road Marking'] },
  { id: 'drainage', icon: '🌊', label: 'Drainage', color: '#3b82f6', sub: ['Blocked Drain', 'Flooding', 'Open Manhole'] },
  { id: 'construction', icon: '🏗️', label: 'Construction Hazard', color: '#ef4444', sub: ['Unsafe Site', 'Blocked Road', 'Debris'] },
  { id: 'other', icon: '📋', label: 'Other', color: '#64748b', sub: ['Public Property', 'Noise', 'Other Issue'] },
];

const LANDMARKS_SUGGESTIONS = [
  'Near Government Hospital', 'Near Railway Station', 'Near Bus Stand',
  'Near School', 'Near Temple', 'Near Market', 'Near Post Office',
];

const STEPS = ['Details', 'Media', 'Location', 'AI Preview', 'Confirm'];

const DRAFT_KEY = 'afro_complaint_draft';

export default function ComplaintWizard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { addComplaint } = useComplaintStore();

  const [step, setStep] = useState(1);
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [generatedId, setGeneratedId] = useState('');

  // Form state
  const [category, setCategory] = useState('');
  const [subcategory, setSubcategory] = useState('');
  const [description, setDescription] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [editingTitle, setEditingTitle] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [location, setLocation] = useState({ lat: 10.8505, lng: 76.2711, address: '', landmark: '' });
  const [gpsLoading, setGpsLoading] = useState(false);
  const [aiResult, setAiResult] = useState<any>(null);
  const [language, setLanguage] = useState('en');

  // AI Image Quality & Fake Detection state
  const [imageQuality, setImageQuality] = useState<{
    blurScore: number;
    lightScore: number;
    fakeDetected: boolean;
    damagePercentage: number;
    status: 'good' | 'warning' | 'alert';
    message: string;
  } | null>(null);

  // Load draft on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const draft = JSON.parse(saved);
        if (draft.category) setCategory(draft.category);
        if (draft.subcategory) setSubcategory(draft.subcategory);
        if (draft.description) setDescription(draft.description);
        if (draft.location) setLocation(draft.location);
        toast.success('Restored saved complaint draft! 📝');
      }
    } catch (e) {
      // ignore
    }
  }, []);

  // Save draft on state changes
  useEffect(() => {
    if (description || category) {
      const draft = { category, subcategory, description, location };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    }
  }, [category, subcategory, description, location]);

  const clearDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setCategory('');
    setSubcategory('');
    setDescription('');
    setLocation({ lat: 10.8505, lng: 76.2711, address: '', landmark: '' });
    toast.success('Draft cleared!');
  };

  // Image Upload with AI Quality & Fake Detection simulation
  const onDrop = useCallback((acceptedFiles: File[]) => {
    acceptedFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        setUploadedImages(prev => [...prev, result]);
        
        // Run simulated Computer Vision analysis on uploaded image
        const dmgPct = Math.floor(35 + Math.random() * 45); // e.g. 38% - 80% damage
        const isBlurry = Math.random() > 0.85;
        const isFake = Math.random() > 0.9;
        
        if (isFake) {
          setImageQuality({
            blurScore: 85, lightScore: 90, fakeDetected: true, damagePercentage: dmgPct,
            status: 'alert', message: '⚠️ AI Alert: Potential edited or web-downloaded image detected. Please upload original photo.',
          });
          toast.error('AI Warning: Potential edited/fake image detected');
        } else if (isBlurry) {
          setImageQuality({
            blurScore: 45, lightScore: 50, fakeDetected: false, damagePercentage: dmgPct,
            status: 'warning', message: '⚠️ Blurry image warning: High blur detected. Higher quality image gives faster resolution.',
          });
          toast('Warning: Image appears blurry', { icon: '📷' });
        } else {
          setImageQuality({
            blurScore: 95, lightScore: 92, fakeDetected: false, damagePercentage: dmgPct,
            status: 'good', message: `✅ Image Quality: High Resolution • AI Estimated Damage: ${dmgPct}%`,
          });
          toast.success(`AI Image Analysis: ${dmgPct}% Road Damage Detected!`);
        }
      };
      reader.readAsDataURL(file);
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'image/*': [], 'video/*': [] }, maxFiles: 5,
  });

  // GPS Detection
  const detectGPS = () => {
    setGpsLoading(true);
    navigator.geolocation?.getCurrentPosition(
      pos => {
        setLocation(prev => ({
          ...prev,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          address: `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)} (GPS Detected)`,
        }));
        setGpsLoading(false);
        toast.success('Location detected!');
      },
      () => {
        setLocation(prev => ({ ...prev, address: 'MG Road, Thrissur, Kerala', lat: 10.8505, lng: 76.2711 }));
        setGpsLoading(false);
        toast.success('Demo location set!');
      }
    );
  };

  // AI Analysis
  const runAIAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const result = await mockAIAnalyze(description, uploadedImages);
      setAiResult(result);
      if (!customTitle) setCustomTitle(result.generatedTitle);
    } catch (e) {
      toast.error('AI analysis failed. Continuing manually.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleNext = async () => {
    if (step === 1 && !category) { toast.error('Please select a category'); return; }
    if (step === 1 && description.length < 10) { toast.error('Description must be at least 10 characters'); return; }
    if (step === 3 && !location.address) { toast.error('Please specify location'); return; }

    if (step === 3) {
      setStep(4);
      runAIAnalysis();
    } else {
      setStep(s => Math.min(5, s + 1));
    }
  };

  // Final Submit
  const handleSubmit = () => {
    const id = `GRV-2024-${String(Math.floor(Math.random() * 900) + 100)}`;
    const newComplaint = {
      id,
      title: customTitle || aiResult?.generatedTitle || `${CATEGORIES.find(c => c.id === category)?.label} Issue`,
      description,
      category: aiResult?.category || CATEGORIES.find(c => c.id === category)?.label || 'Road Damage',
      subcategory: subcategory || 'Pothole',
      department: aiResult?.department || 'Public Works Dept',
      priority: aiResult?.priority || 'high',
      status: 'submitted' as const,
      citizenId: user?.id || 'citizen-1',
      citizenName: user?.name || 'Abhijith',
      citizenPhone: user?.phone || '+91 98765 43210',
      location: {
        address: location.address || 'Thrissur, Kerala',
        latitude: location.lat,
        longitude: location.lng,
        landmark: location.landmark,
        ward: 'Ward 12',
      },
      media: uploadedImages.length > 0 ? uploadedImages.map(url => ({ type: 'image' as const, url })) : [
        { type: 'image' as const, url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800' }
      ],
      aiAnalysis: aiResult ? {
        confidence: aiResult.confidence / 100,
        category: aiResult.category,
        subcategory: subcategory || 'Pothole',
        department: aiResult.department,
        priorityScore: aiResult.priority === 'critical' ? 95 : 75,
        detectedObjects: aiResult.detectedObjects || [{ name: 'Pothole', confidence: 92 }],
        estimatedTime: aiResult.estimatedTime || '2 Days',
        suggestedAction: aiResult.suggestedAction || 'Deploy road repair crew',
        sentimentScore: -0.6,
        sentimentLabel: 'Urgent',
        isDuplicate: (aiResult.duplicateCount || 0) > 0,
        similarComplaintIds: aiResult.duplicateIds || [],
      } : undefined,
      sla: {
        deadline: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
        breached: false,
        hoursRemaining: 48,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      timeline: [
        {
          status: 'submitted' as const,
          timestamp: new Date().toISOString(),
          note: 'Complaint submitted via AFRO Web Wizard',
        }
      ],
    };

    addComplaint(newComplaint as any);
    localStorage.removeItem(DRAFT_KEY);
    setGeneratedId(id);
    setSubmitted(true);
    toast.success('Complaint submitted successfully! 🚀');
  };

  // Voice recording simulation
  const toggleVoiceRecording = () => {
    if (!isRecording) {
      setIsRecording(true);
      toast('Listening... Speak now!', { icon: '🎙️' });
      setTimeout(() => {
        setDescription(prev => (prev ? prev + ' ' : '') + 'Large pothole on main road causing severe traffic backup near market.');
        setIsRecording(false);
        toast.success('Voice transcribed! 🎤');
      }, 3500);
    } else {
      setIsRecording(false);
    }
  };

  // SUCCESS VIEW
  if (submitted) {
    return (
      <div style={{ maxWidth: 650, margin: '40px auto', textAlign: 'center' }}>
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          style={{
            background: 'var(--bg-glass)', backdropFilter: 'blur(20px)',
            border: 'var(--glass-border)', borderRadius: 28, padding: '48px 32px',
            boxShadow: 'var(--glass-shadow)',
          }}
        >
          <motion.div
            initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring' }}
            style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg, #10b981, #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', boxShadow: '0 8px 32px rgba(16,185,129,0.4)', color: 'white' }}
          >
            <CheckCircle size={44} />
          </motion.div>
          <h2 style={{ marginBottom: 8, color: 'var(--text-primary)' }}>Complaint Registered! 🎉</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
            AI has categorized and assigned your complaint. Tracking details below.
          </p>
          <div style={{ padding: '16px 24px', borderRadius: 16, background: 'rgba(79,70,229,0.1)', border: '1px solid rgba(79,70,229,0.3)', display: 'inline-flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Complaint ID:</span>
            <span style={{ fontSize: '1.25rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#4f46e5' }}>{generatedId}</span>
          </div>

          <div style={{ background: 'white', padding: '16px', borderRadius: 16, display: 'inline-block', marginBottom: 32 }}>
            <QRCodeSVG value={`AFRO:${generatedId}`} size={160} level="M" />
            <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 8, margin: 0 }}>Scan to track status</p>
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-primary btn-lg" onClick={() => navigate(`/citizen/complaint/${generatedId}`)}>
              Track Status Now →
            </button>
            <button className="btn btn-secondary btn-lg" onClick={() => { setSubmitted(false); setStep(1); }}>
              File Another Issue
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 28, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ marginBottom: 6, display: 'flex', alignItems: 'center', gap: 10 }}>
            📍 {t('complaint.new')}
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            AI will automatically analyze, categorize, and route your complaint to the correct department.
          </p>
        </div>
        {description && (
          <button onClick={clearDraft} title="Clear saved draft"
            style={{ padding: '6px 14px', borderRadius: 12, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'var(--font-primary)' }}>
            <RotateCcw size={14} /> Clear Draft
          </button>
        )}
      </div>

      {/* Step Indicator */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 40 }}>
        {STEPS.map((s, i) => (
          <React.Fragment key={s}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <motion.div
                animate={{
                  background: step > i + 1 ? 'var(--gradient-primary)' :
                    step === i + 1 ? 'var(--gradient-primary)' : 'var(--bg-tertiary)',
                }}
                style={{
                  width: 36, height: 36, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: step >= i + 1 ? 'white' : 'var(--text-tertiary)',
                  fontSize: '0.875rem', fontWeight: 700,
                  boxShadow: step === i + 1 ? '0 0 0 6px rgba(79,70,229,0.2)' : 'none',
                  transition: 'all 0.3s ease',
                }}
              >
                {step > i + 1 ? <CheckCircle size={18} /> : i + 1}
              </motion.div>
              <span style={{ fontSize: '0.7rem', fontWeight: 600, color: step === i + 1 ? '#4f46e5' : 'var(--text-tertiary)', whiteSpace: 'nowrap' }}>{s}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div style={{
                flex: 1, height: 2, marginBottom: 20,
                background: step > i + 1 ? 'var(--gradient-primary)' : 'var(--bg-tertiary)',
                transition: 'background 0.3s ease',
              }} />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Step Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          style={{
            background: 'var(--bg-glass)',
            backdropFilter: 'blur(20px)',
            border: 'var(--glass-border)',
            borderRadius: 24, padding: '32px',
            boxShadow: 'var(--glass-shadow)',
          }}
        >
          {/* STEP 1: Details */}
          {step === 1 && (
            <div>
              <h3 style={{ marginBottom: 6 }}>📋 Complaint Details</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 28 }}>Select a category and describe the issue.</p>

              {/* Category Grid */}
              <div style={{ marginBottom: 24 }}>
                <label style={{ display: 'block', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 12 }}>
                  {t('complaint.category')} *
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 10 }}>
                  {CATEGORIES.map(cat => (
                    <motion.button
                      key={cat.id} onClick={() => { setCategory(cat.id); setSubcategory(''); }}
                      whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.97 }}
                      style={{
                        padding: '16px 12px', borderRadius: 16, border: 'none',
                        background: category === cat.id ? 'var(--gradient-primary)' : 'var(--bg-tertiary)',
                        color: category === cat.id ? 'white' : 'var(--text-primary)',
                        cursor: 'pointer', textAlign: 'center',
                        boxShadow: category === cat.id ? '0 8px 24px rgba(79,70,229,0.4)' : 'none',
                        transition: 'all 0.2s ease', fontFamily: 'var(--font-primary)',
                      }}
                    >
                      <div style={{ fontSize: '1.75rem', marginBottom: 6 }}>{cat.icon}</div>
                      <div style={{ fontSize: '0.78rem', fontWeight: 700 }}>{cat.label}</div>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Subcategory */}
              {category && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 24 }}>
                  <label style={{ display: 'block', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 10 }}>
                    Subcategory (Optional)
                  </label>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {CATEGORIES.find(c => c.id === category)?.sub.map(sub => (
                      <button
                        key={sub} onClick={() => setSubcategory(sub)}
                        style={{
                          padding: '8px 16px', borderRadius: 20, border: 'none',
                          background: subcategory === sub ? 'rgba(79,70,229,0.2)' : 'var(--bg-tertiary)',
                          color: subcategory === sub ? '#4f46e5' : 'var(--text-secondary)',
                          fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer',
                          fontFamily: 'var(--font-primary)',
                        }}
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Description & Voice */}
              <div className="form-group" style={{ marginBottom: 24 }}>
                <label className="form-label">{t('complaint.description')} *</label>
                <div style={{ position: 'relative' }}>
                  <textarea
                    className="form-input"
                    rows={4}
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder='e.g., "There is a large pothole near the Government Hospital causing accidents and traffic jams..."'
                    maxLength={500}
                    style={{ resize: 'vertical' }}
                  />
                  <button
                    onClick={toggleVoiceRecording}
                    title="Voice Input"
                    style={{
                      position: 'absolute', bottom: 12, right: 12,
                      width: 36, height: 36, borderRadius: '50%',
                      background: isRecording ? '#ef4444' : 'var(--gradient-primary)',
                      border: 'none', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'white', animation: isRecording ? 'pulse-ring 1s ease-out infinite' : 'none',
                    }}
                  >
                    {isRecording ? <MicOff size={16} /> : <Mic size={16} />}
                  </button>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                    Click 🎙️ for voice input (English/Malayalam/Hindi)
                  </span>
                  <span style={{ fontSize: '0.75rem', color: description.length < 20 ? '#ef4444' : 'var(--text-tertiary)' }}>
                    {description.length}/500
                  </span>
                </div>
              </div>

              {/* Language Selector */}
              <div className="form-group">
                <label className="form-label">Complaint Language</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {[{ code: 'en', flag: '🇬🇧', label: 'English' }, { code: 'ml', flag: '🇮🇳', label: 'Malayalam' }, { code: 'hi', flag: '🇮🇳', label: 'Hindi' }].map(lang => (
                    <button key={lang.code} onClick={() => setLanguage(lang.code)} style={{
                      padding: '8px 16px', borderRadius: 10, border: 'none',
                      background: language === lang.code ? 'var(--gradient-primary)' : 'var(--bg-tertiary)',
                      color: language === lang.code ? 'white' : 'var(--text-secondary)',
                      cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600,
                      fontFamily: 'var(--font-primary)',
                    }}>
                      {lang.flag} {lang.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Media */}
          {step === 2 && (
            <div>
              <h3 style={{ marginBottom: 6 }}>📷 Upload Media</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 28 }}>
                AI will analyze images to detect damage, estimate severity, and check image quality/authenticity.
              </p>

              {/* Drop Zone */}
              <div
                {...getRootProps()}
                className="upload-zone"
                style={{ marginBottom: 24, cursor: 'pointer' }}
              >
                <input {...getInputProps()} />
                <div style={{ fontSize: '3rem', marginBottom: 12 }}>📸</div>
                <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
                  {isDragActive ? 'Drop files here!' : 'Drag & drop images or videos'}
                </p>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
                  Supports JPG, PNG, MP4 • Max 5 files • AI Quality & Damage % Auto-detect
                </p>
                <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 16 }}>
                  <button className="btn btn-secondary btn-sm" onClick={e => e.stopPropagation()}>
                    <Image size={16} /> Browse Images
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={e => e.stopPropagation()}>
                    <Video size={16} /> Browse Videos
                  </button>
                </div>
              </div>

              {/* Computer Vision Feedback Card */}
              {imageQuality && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  style={{
                    padding: '16px', borderRadius: 16, marginBottom: 20,
                    background: imageQuality.status === 'alert' ? 'rgba(239,68,68,0.1)' : imageQuality.status === 'warning' ? 'rgba(245,158,11,0.1)' : 'rgba(16,185,129,0.1)',
                    border: `1px solid ${imageQuality.status === 'alert' ? 'rgba(239,68,68,0.3)' : imageQuality.status === 'warning' ? 'rgba(245,158,11,0.3)' : 'rgba(16,185,129,0.3)'}`,
                  }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <Sparkles size={18} style={{ color: imageQuality.status === 'alert' ? '#ef4444' : imageQuality.status === 'warning' ? '#f59e0b' : '#10b981' }} />
                    <span style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)' }}>Computer Vision AI Feedback</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 12 }}>{imageQuality.message}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, textAlign: 'center' }}>
                    <div style={{ padding: '8px', borderRadius: 10, background: 'var(--bg-glass)' }}>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-tertiary)' }}>Damage %</div>
                      <div style={{ fontWeight: 800, color: '#f97316' }}>{imageQuality.damagePercentage}%</div>
                    </div>
                    <div style={{ padding: '8px', borderRadius: 10, background: 'var(--bg-glass)' }}>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-tertiary)' }}>Clarity</div>
                      <div style={{ fontWeight: 800, color: '#10b981' }}>{imageQuality.blurScore}%</div>
                    </div>
                    <div style={{ padding: '8px', borderRadius: 10, background: 'var(--bg-glass)' }}>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-tertiary)' }}>Authentic</div>
                      <div style={{ fontWeight: 800, color: imageQuality.fakeDetected ? '#ef4444' : '#10b981' }}>
                        {imageQuality.fakeDetected ? '⚠️ Flagged' : '✅ Verified'}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Preview Grid */}
              {uploadedImages.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12, marginBottom: 20 }}>
                  {uploadedImages.map((img, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', aspectRatio: '1' }}
                    >
                      <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <button onClick={() => setUploadedImages(prev => prev.filter((_, idx) => idx !== i))} style={{
                        position: 'absolute', top: 6, right: 6,
                        width: 24, height: 24, borderRadius: '50%',
                        background: 'rgba(239,68,68,0.9)', border: 'none',
                        cursor: 'pointer', color: 'white',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <X size={12} />
                      </button>
                      <div style={{
                        position: 'absolute', bottom: 0, left: 0, right: 0,
                        background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
                        padding: '16px 8px 6px',
                      }}>
                        <span style={{ fontSize: '0.65rem', color: 'white', fontWeight: 600 }}>
                          🤖 AI: Pothole 92.3%
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Demo Images */}
              {uploadedImages.length === 0 && (
                <div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)', marginBottom: 12 }}>
                    Or try with demo images:
                  </p>
                  <div style={{ display: 'flex', gap: 10 }}>
                    {['🛣️ Pothole', '🗑️ Garbage', '💡 Streetlight'].map((demo, i) => (
                      <button key={i} onClick={() => {
                        setUploadedImages(prev => [...prev, `https://picsum.photos/seed/${i + 100}/400/300`]);
                        setImageQuality({ blurScore: 94, lightScore: 90, fakeDetected: false, damagePercentage: 42, status: 'good', message: '✅ Demo image verified! Estimated road damage: 42%' });
                        toast.success(`Demo image added: ${demo}`);
                      }} style={{
                        padding: '10px 16px', borderRadius: 10,
                        background: 'var(--bg-tertiary)', border: 'var(--glass-border)',
                        cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600,
                        color: 'var(--text-secondary)', fontFamily: 'var(--font-primary)',
                      }}>
                        {demo}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Detection Info */}
              <div style={{
                padding: '16px 20px', borderRadius: 16, marginTop: 20,
                background: 'rgba(79,70,229,0.06)', border: '1px solid rgba(79,70,229,0.15)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Brain size={18} style={{ color: '#4f46e5' }} />
                  <span style={{ fontWeight: 700, color: '#4f46e5', fontSize: '0.875rem' }}>YOLOv11 AI Detection</span>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>
                  AI will detect: Potholes, Garbage, Broken Streetlights, Water Leakage, Drainage Blockage,
                  Fallen Trees, Road Cracks, Sewage Overflow, and more — with confidence scores and damage estimates.
                </p>
              </div>
            </div>
          )}

          {/* STEP 3: Location */}
          {step === 3 && (
            <div>
              <h3 style={{ marginBottom: 6 }}>📍 Location Details</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 28 }}>
                Provide the exact location to help officers navigate directly to the issue.
              </p>

              {/* GPS Button */}
              <motion.button
                onClick={detectGPS}
                disabled={gpsLoading}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                className="btn btn-primary w-full"
                style={{ marginBottom: 24, justifyContent: 'center', padding: '16px' }}
              >
                {gpsLoading ? <Loader2 size={20} className="animate-spin" /> : <MapPin size={20} />}
                {gpsLoading ? 'Detecting Location...' : t('complaint.gps_detect')}
              </motion.button>

              {location.address && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    padding: '14px 16px', borderRadius: 12, marginBottom: 20,
                    background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)',
                    display: 'flex', alignItems: 'center', gap: 10,
                  }}
                >
                  <CheckCircle size={18} style={{ color: '#10b981', flexShrink: 0 }} />
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.875rem' }}>
                      📍 {location.address}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                      {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Address Input */}
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label className="form-label">{t('complaint.location')} *</label>
                <input
                  className="form-input"
                  value={location.address}
                  onChange={e => setLocation(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="e.g., MG Road, Near Government Hospital, Thrissur"
                />
              </div>

              {/* Landmark */}
              <div className="form-group" style={{ marginBottom: 20 }}>
                <label className="form-label">{t('complaint.landmark')}</label>
                <input
                  className="form-input"
                  value={location.landmark}
                  onChange={e => setLocation(prev => ({ ...prev, landmark: e.target.value }))}
                  placeholder="e.g., Near Government Hospital, Thrissur"
                  list="landmarks"
                />
                <datalist id="landmarks">
                  {LANDMARKS_SUGGESTIONS.map(l => <option key={l} value={l} />)}
                </datalist>
              </div>

              {/* Map Preview */}
              <div style={{
                borderRadius: 16, overflow: 'hidden',
                background: 'var(--bg-tertiary)',
                height: 200,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: 'var(--glass-border)',
                flexDirection: 'column', gap: 8,
              }}>
                <MapPin size={32} style={{ color: '#4f46e5' }} />
                <p style={{ color: 'var(--text-tertiary)', fontSize: '0.875rem', margin: 0 }}>
                  Interactive map will load here (Leaflet/OpenStreetMap)
                </p>
                <p style={{ color: 'var(--text-tertiary)', fontSize: '0.75rem', margin: 0 }}>
                  Click map to set pin location
                </p>
              </div>
            </div>
          )}

          {/* STEP 4: AI Preview */}
          {step === 4 && (
            <div>
              <h3 style={{ marginBottom: 6 }}>🤖 AI Analysis Preview</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 28 }}>
                Review the AI's analysis before submitting. You can edit the title.
              </p>

              {isAnalyzing ? (
                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                  <motion.div
                    animate={{ rotate: 360, scale: [1, 1.2, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                    style={{ fontSize: '3rem', display: 'inline-block', marginBottom: 20 }}
                  >🤖</motion.div>
                  <h4 style={{ marginBottom: 8 }}>AI is analyzing your complaint...</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 24 }}>
                    Running NLP • Image Detection • Duplicate Check • Priority Scoring
                  </p>
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                    {['NLP', 'Vision', 'Priority', 'Routing'].map((phase, i) => (
                      <motion.div key={phase}
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1.5, delay: i * 0.3, repeat: Infinity }}
                        style={{
                          padding: '4px 12px', borderRadius: 20,
                          background: 'rgba(79,70,229,0.15)', color: '#4f46e5',
                          fontSize: '0.75rem', fontWeight: 700,
                        }}>
                        {phase}
                      </motion.div>
                    ))}
                  </div>
                </div>
              ) : aiResult ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

                  {/* Generated Title */}
                  <div style={{ padding: '16px 20px', borderRadius: 16, background: 'rgba(79,70,229,0.08)', border: '1px solid rgba(79,70,229,0.2)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#4f46e5', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Zap size={14} /> AI Generated Title
                      </span>
                      <button onClick={() => setEditingTitle(!editingTitle)} style={{
                        background: 'none', border: 'none', color: '#4f46e5', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600,
                      }}>
                        {editingTitle ? '✅ Save' : '✏️ Edit'}
                      </button>
                    </div>
                    {editingTitle ? (
                      <input className="form-input" value={customTitle} onChange={e => setCustomTitle(e.target.value)} autoFocus />
                    ) : (
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '1.1rem' }}>{customTitle || aiResult.generatedTitle}</div>
                    )}
                  </div>

                  {/* Analysis Results */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
                    {[
                      { icon: '📂', label: 'Category', value: aiResult.category },
                      { icon: '🏢', label: 'Department', value: aiResult.department },
                      { icon: '⚡', label: 'Priority', value: aiResult.priority?.toUpperCase(), color: ({ critical: '#ef4444', high: '#f97316', medium: '#eab308', low: '#22c55e' } as Record<string, string>)[aiResult.priority] },
                      { icon: '⏱️', label: 'Est. Resolution', value: aiResult.estimatedTime },
                    ].map(item => (
                      <div key={item.label} style={{ padding: '14px 16px', borderRadius: 14, background: 'var(--bg-tertiary)', border: 'var(--glass-border)' }}>
                        <div style={{ fontSize: '1.1rem', marginBottom: 4 }}>{item.icon}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', fontWeight: 600, marginBottom: 2 }}>{item.label}</div>
                        <div style={{ fontWeight: 700, color: (item as any).color || 'var(--text-primary)', fontSize: '0.9rem' }}>{item.value}</div>
                      </div>
                    ))}
                  </div>

                  {/* Confidence Score */}
                  <div style={{ padding: '16px 20px', borderRadius: 16, background: 'var(--bg-tertiary)', border: 'var(--glass-border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9rem' }}>🎯 AI Confidence Score</span>
                      <span style={{ fontWeight: 900, fontFamily: 'var(--font-display)', color: '#10b981', fontSize: '1.25rem' }}>
                        {aiResult.confidence}%
                      </span>
                    </div>
                    <div className="confidence-bar">
                      <motion.div className="confidence-fill" initial={{ width: 0 }} animate={{ width: `${aiResult.confidence}%` }} transition={{ duration: 1, delay: 0.3 }} />
                    </div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: 8 }}>
                      💡 {aiResult.suggestedAction}
                    </p>
                  </div>

                  {/* Duplicate Warning */}
                  {aiResult.duplicateCount > 0 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      style={{ padding: '16px 20px', borderRadius: 16, background: 'rgba(249,115,22,0.08)', border: '1px solid rgba(249,115,22,0.3)' }}
                    >
                      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                        <AlertTriangle size={20} style={{ color: '#f97316', flexShrink: 0 }} />
                        <div>
                          <div style={{ fontWeight: 700, color: '#f97316', marginBottom: 4 }}>
                            Possible Duplicate Detected ({aiResult.duplicateCount} similar)
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            Similar complaints found: {aiResult.duplicateIds?.join(', ')}. Your report will be linked and increase complaint priority.
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Detected Objects */}
                  {aiResult.detectedObjects?.length > 0 && (
                    <div style={{ padding: '16px 20px', borderRadius: 16, background: 'var(--bg-tertiary)', border: 'var(--glass-border)' }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12, fontSize: '0.9rem' }}>
                        🔍 AI Detected Objects
                      </div>
                      {aiResult.detectedObjects.map((obj: any) => (
                        <div key={obj.name} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)' }}>{obj.name}</div>
                            <div className="confidence-bar" style={{ marginTop: 4 }}>
                              <motion.div className="confidence-fill" initial={{ width: 0 }} animate={{ width: `${obj.confidence}%` }} transition={{ duration: 1 }} />
                            </div>
                          </div>
                          <span style={{ fontWeight: 700, color: '#4f46e5', fontSize: '0.85rem' }}>{obj.confidence}%</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                  <p style={{ color: 'var(--text-secondary)' }}>AI analysis will appear here after processing.</p>
                </div>
              )}
            </div>
          )}

          {/* STEP 5: Confirm */}
          {step === 5 && (
            <div>
              <h3 style={{ marginBottom: 6 }}>✅ Confirm & Submit</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 28 }}>
                Review your complaint before final submission.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { label: 'Title', value: customTitle || aiResult?.generatedTitle || description.slice(0, 60) },
                  { label: 'Category', value: CATEGORIES.find(c => c.id === category)?.label || category },
                  { label: 'Description', value: description.slice(0, 100) + (description.length > 100 ? '...' : '') },
                  { label: 'Location', value: location.address || 'Thrissur, Kerala' },
                  { label: 'Department', value: aiResult?.department || 'Auto-assigned by AI' },
                  { label: 'Priority', value: aiResult?.priority?.toUpperCase() || 'MEDIUM' },
                  { label: 'Images', value: `${uploadedImages.length} uploaded` },
                ].map(item => (
                  <div key={item.label} style={{ display: 'flex', gap: 16, padding: '12px 16px', borderRadius: 12, background: 'var(--bg-tertiary)' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-tertiary)', minWidth: 100 }}>{item.label}</span>
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-primary)', fontWeight: 500 }}>{item.value}</span>
                  </div>
                ))}
              </div>

              <motion.button
                onClick={handleSubmit}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                className="btn btn-primary btn-lg w-full"
                style={{ marginTop: 28, justifyContent: 'center', padding: '18px' }}
              >
                <CheckCircle size={22} /> Submit Complaint
              </motion.button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24 }}>
        <button
          onClick={() => setStep(Math.max(1, step - 1))}
          disabled={step === 1}
          className="btn btn-secondary"
          style={{ opacity: step === 1 ? 0.4 : 1 }}
        >
          <ChevronLeft size={18} /> {t('common.back')}
        </button>

        {step < 5 && (
          <button onClick={handleNext} className="btn btn-primary">
            {step === 3 ? 'Analyze with AI →' : t('common.next')} <ChevronRight size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
