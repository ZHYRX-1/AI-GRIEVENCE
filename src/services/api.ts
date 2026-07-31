import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach auth token
api.interceptors.request.use((config) => {
  const authData = localStorage.getItem('grievance_auth');
  if (authData) {
    try {
      const { state } = JSON.parse(authData);
      if (state?.token) config.headers.Authorization = `Bearer ${state.token}`;
    } catch {}
  }
  return config;
});

// Handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('grievance_auth');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ── Mock AI Service ─────────────────────────────────────────────
export const mockAIAnalyze = async (description: string, images: string[] = []) => {
  await new Promise(r => setTimeout(r, 1500 + Math.random() * 1000));

  const categories = [
    { cat: 'Road Damage', sub: 'Pothole', dept: 'Public Works Department', keywords: ['pothole', 'road', 'crack', 'damage', 'bump'] },
    { cat: 'Garbage & Waste', sub: 'Illegal Dumping', dept: 'Sanitation Department', keywords: ['garbage', 'waste', 'trash', 'dump', 'litter'] },
    { cat: 'Water & Sewage', sub: 'Water Leakage', dept: 'Water Authority', keywords: ['water', 'leak', 'pipe', 'sewage', 'drain'] },
    { cat: 'Electricity', sub: 'Broken Streetlight', dept: 'Electricity Department', keywords: ['light', 'streetlight', 'electric', 'power', 'dark'] },
    { cat: 'Trees & Environment', sub: 'Fallen Tree', dept: 'Forest Department', keywords: ['tree', 'branch', 'fallen', 'wood'] },
    { cat: 'Drainage', sub: 'Drainage Blockage', dept: 'Public Health', keywords: ['drain', 'blocked', 'clog', 'overflow', 'flood'] },
    { cat: 'Traffic Signals', sub: 'Signal Failure', dept: 'Traffic Police', keywords: ['traffic', 'signal', 'light', 'junction'] },
  ];

  const lDesc = description.toLowerCase();
  let matched = categories.find(c => c.keywords.some(k => lDesc.includes(k))) || categories[0];

  const words = description.trim().split(/\s+/);
  const titleWords = words.slice(0, Math.min(6, words.length));
  const generatedTitle = titleWords
    .map((w, i) => i === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w)
    .join(' ');

  const confidence = 92 + Math.random() * 7;
  const severities = ['High', 'Medium', 'Critical'];
  const severity = severities[Math.floor(Math.random() * severities.length)];

  const detectedObjects = images.length > 0 ? [
    { name: matched.sub, confidence: Math.round(88 + Math.random() * 10), bbox: [100, 80, 300, 250] },
    { name: 'Road Surface', confidence: Math.round(75 + Math.random() * 15) },
  ] : [];

  const estimatedTimes: Record<string, string> = {
    'Critical': '4 hours',
    'High': '24 hours',
    'Medium': '3 days',
    'Low': '7 days',
  };

  const urgencyKeywords = ['accident', 'dangerous', 'emergency', 'urgent', 'critical', 'injury'];
  const hasEmergency = urgencyKeywords.some(k => lDesc.includes(k));

  return {
    category: matched.cat,
    subcategory: matched.sub,
    department: matched.dept,
    confidence: Math.round(confidence * 10) / 10,
    priority: hasEmergency ? 'critical' : severity.toLowerCase(),
    generatedTitle,
    suggestedAction: `Dispatch ${matched.dept} team for immediate inspection and repair.`,
    estimatedTime: estimatedTimes[severity] || '3 days',
    detectedObjects,
    sentimentLabel: hasEmergency ? 'emergency' : lDesc.includes('angry') || lDesc.includes('frustrated') ? 'frustrated' : 'normal',
    sentimentScore: hasEmergency ? 0.9 : 0.5,
    duplicateCount: Math.random() > 0.7 ? Math.floor(Math.random() * 3) + 1 : 0,
    duplicateIds: Math.random() > 0.7 ? ['GRV-2024-045', 'GRV-2024-067'] : [],
    keywords: matched.keywords,
  };
};

// ── Mock Data Generator ─────────────────────────────────────────
export const generateMockComplaints = (count: number = 20) => {
  const categories = ['Road Damage', 'Garbage & Waste', 'Water & Sewage', 'Electricity', 'Trees & Environment'];
  const priorities = ['critical', 'high', 'medium', 'low'] as const;
  const statuses = ['submitted', 'verified', 'assigned', 'in_progress', 'resolved', 'closed'] as const;
  const departments = ['Public Works', 'Sanitation', 'Water Authority', 'Electricity Dept', 'Forest Dept'];
  const officers = ['Rajesh Kumar', 'Priya Nair', 'Mohammed Ali', 'Anitha George', 'Suresh Babu'];
  const locations = [
    { lat: 10.8505, lng: 76.2711, address: 'MG Road, Thrissur', landmark: 'Near Government Hospital' },
    { lat: 10.5276, lng: 76.2144, address: 'Palakkad Main Road', landmark: 'Near Railway Station' },
    { lat: 9.9312, lng: 76.2673, address: 'Kochi Metro Area', landmark: 'Near Lulu Mall' },
    { lat: 11.2588, lng: 75.7804, address: 'Calicut Beach Road', landmark: 'Near Mananchira Square' },
  ];

  return Array.from({ length: count }, (_, i) => {
    const priority = priorities[Math.floor(Math.random() * priorities.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const category = categories[Math.floor(Math.random() * categories.length)];
    const location = locations[Math.floor(Math.random() * locations.length)];
    const createdAt = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
    const slaHours = { critical: 4, high: 24, medium: 72, low: 168 }[priority];
    const deadline = new Date(createdAt.getTime() + slaHours * 60 * 60 * 1000);

    return {
      id: `GRV-2024-${String(i + 1).padStart(3, '0')}`,
      title: `${category} Issue - ${location.landmark}`,
      description: `There is a serious ${category.toLowerCase()} problem at ${location.address}. Immediate attention required.`,
      category,
      priority,
      status,
      department: departments[Math.floor(Math.random() * departments.length)],
      location,
      images: [],
      officer: status !== 'submitted' ? {
        id: `OFF-${i}`,
        name: officers[Math.floor(Math.random() * officers.length)],
        phone: '+91 98765 43210',
        eta: '15 minutes',
      } : undefined,
      timeline: [
        { status: 'submitted', timestamp: createdAt.toISOString(), note: 'Complaint submitted' },
        ...(status !== 'submitted' ? [{ status: 'verified', timestamp: new Date(createdAt.getTime() + 3600000).toISOString(), note: 'AI Verified' }] : []),
        ...(status === 'resolved' || status === 'closed' ? [{ status: 'resolved', timestamp: new Date(createdAt.getTime() + slaHours * 3600000 * 0.8).toISOString(), note: 'Issue resolved' }] : []),
      ],
      sla: {
        deadline: deadline.toISOString(),
        remaining: Math.max(0, deadline.getTime() - Date.now()),
        breached: deadline.getTime() < Date.now() && status !== 'resolved' && status !== 'closed',
      },
      citizenId: `CIT-${i + 100}`,
      citizenName: `Citizen ${i + 1}`,
      crowdVerifications: Math.floor(Math.random() * 25),
      communityConfirmed: Math.random() > 0.4,
      ward: `Ward ${Math.floor(Math.random() * 40) + 1}`,
      municipality: 'Thrissur Municipal Corporation',
      district: 'Thrissur',
      createdAt: createdAt.toISOString(),
      updatedAt: new Date(createdAt.getTime() + Math.random() * 24 * 60 * 60 * 1000).toISOString(),
    };
  });
};
