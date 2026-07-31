import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ── Auth Store ──────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'citizen' | 'officer' | 'department_head' | 'admin';
  avatar?: string;
  department?: string;
  reputationScore?: number;
  level?: number;
  communityPoints?: number;
  badges?: string[];
  preferredLanguage?: string;
  createdAt: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      login: (user, token) => set({ user, token, isAuthenticated: true }),
      logout: () => set({ user: null, token: null, isAuthenticated: false }),
      updateUser: (updates) => set((state) => ({
        user: state.user ? { ...state.user, ...updates } : null
      })),
      setLoading: (isLoading) => set({ isLoading }),
    }),
    { name: 'grievance_auth' }
  )
);

// ── Theme Store ─────────────────────────────────────
interface ThemeState {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
      toggleTheme: () => set((state) => {
        const newTheme = state.theme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme);
        return { theme: newTheme };
      }),
      setTheme: (theme) => {
        document.documentElement.setAttribute('data-theme', theme);
        set({ theme });
      },
    }),
    { name: 'grievance_theme' }
  )
);

// ── Sidebar Store ───────────────────────────────────
interface SidebarState {
  isCollapsed: boolean;
  isMobileOpen: boolean;
  toggleCollapse: () => void;
  toggleMobile: () => void;
  setMobileOpen: (open: boolean) => void;
}

export const useSidebarStore = create<SidebarState>()(
  persist(
    (set) => ({
      isCollapsed: false,
      isMobileOpen: false,
      toggleCollapse: () => set((state) => ({ isCollapsed: !state.isCollapsed })),
      toggleMobile: () => set((state) => ({ isMobileOpen: !state.isMobileOpen })),
      setMobileOpen: (isMobileOpen) => set({ isMobileOpen }),
    }),
    { name: 'grievance_sidebar' }
  )
);

// ── Notification Store ──────────────────────────────
export interface Notification {
  id: string;
  type: 'complaint_assigned' | 'complaint_updated' | 'sla_warning' | 'officer_assigned' | 'emergency' | 'general';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  complaintId?: string;
  priority?: 'critical' | 'high' | 'medium' | 'low';
}

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Notification) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set) => ({
      notifications: [
        {
          id: '1',
          type: 'complaint_assigned',
          title: 'Complaint Assigned',
          message: 'Your complaint #GRV-2024-001 has been assigned to Officer Rajesh Kumar',
          timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
          read: false,
          complaintId: 'GRV-2024-001',
        },
        {
          id: '2',
          type: 'sla_warning',
          title: 'SLA Warning',
          message: 'Complaint #GRV-2024-003 will breach SLA in 2 hours',
          timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
          read: false,
          priority: 'high',
        },
        {
          id: '3',
          type: 'complaint_updated',
          title: 'Work in Progress',
          message: 'Officer has started working on your pothole complaint',
          timestamp: new Date(Date.now() - 60 * 60000).toISOString(),
          read: true,
          complaintId: 'GRV-2024-002',
        },
      ],
      unreadCount: 2,
      addNotification: (notification) => set((state) => ({
        notifications: [notification, ...state.notifications],
        unreadCount: state.unreadCount + (notification.read ? 0 : 1),
      })),
      markAsRead: (id) => set((state) => ({
        notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n),
        unreadCount: Math.max(0, state.unreadCount - 1),
      })),
      markAllAsRead: () => set((state) => ({
        notifications: state.notifications.map(n => ({ ...n, read: true })),
        unreadCount: 0,
      })),
      removeNotification: (id) => set((state) => ({
        notifications: state.notifications.filter(n => n.id !== id),
      })),
    }),
    { name: 'grievance_notifications' }
  )
);

// ── Complaint Store ─────────────────────────────────
export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: string;
  subcategory?: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  status: 'submitted' | 'verified' | 'assigned' | 'accepted' | 'in_progress' | 'inspection' | 'resolved' | 'closed';
  department: string;
  location: { lat: number; lng: number; address: string; landmark?: string };
  images: string[];
  aiAnalysis?: {
    category: string;
    subcategory: string;
    department: string;
    confidence: number;
    detectedObjects: Array<{ name: string; confidence: number }>;
    suggestedAction: string;
    estimatedTime: string;
    sentimentScore: number;
    sentimentLabel: 'angry' | 'frustrated' | 'emergency' | 'normal';
    duplicateCount?: number;
    duplicateIds?: string[];
  };
  officer?: { id: string; name: string; phone: string; avatar?: string; eta?: string };
  timeline: Array<{ status: string; timestamp: string; note?: string; officer?: string; image?: string }>;
  sla: { deadline: string; remaining: number; breached: boolean };
  citizenId: string;
  citizenName: string;
  qrCode?: string;
  createdAt: string;
  updatedAt: string;
  crowdVerifications?: number;
  communityConfirmed?: boolean;
  ward?: string;
  municipality?: string;
  district?: string;
}

interface ComplaintState {
  complaints: Complaint[];
  activeComplaint: Complaint | null;
  isLoading: boolean;
  filter: {
    status?: string;
    category?: string;
    priority?: string;
    dateRange?: [string, string];
  };
  setComplaints: (complaints: Complaint[]) => void;
  addComplaint: (complaint: Complaint) => void;
  updateComplaint: (id: string, updates: Partial<Complaint>) => void;
  setActiveComplaint: (complaint: Complaint | null) => void;
  setFilter: (filter: ComplaintState['filter']) => void;
  setLoading: (loading: boolean) => void;
}

export const useComplaintStore = create<ComplaintState>()((set) => ({
  complaints: [],
  activeComplaint: null,
  isLoading: false,
  filter: {},
  setComplaints: (complaints) => set({ complaints }),
  addComplaint: (complaint) => set((state) => ({ complaints: [complaint, ...state.complaints] })),
  updateComplaint: (id, updates) => set((state) => ({
    complaints: state.complaints.map(c => c.id === id ? { ...c, ...updates } : c),
    activeComplaint: state.activeComplaint?.id === id ? { ...state.activeComplaint, ...updates } : state.activeComplaint,
  })),
  setActiveComplaint: (activeComplaint) => set({ activeComplaint }),
  setFilter: (filter) => set({ filter }),
  setLoading: (isLoading) => set({ isLoading }),
}));
