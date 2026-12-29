import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  signInWithPopup,
  signOut,
} from '../lib/firebase';
import type {
  AccessibilitySettings,
  AppNotification,
  AppRoute,
  BookingRequest,
  DonorRegistration,
  EmergencyContact,
  FamilyMember,
  HealthDocument,
  LanguageCode,
  PendingVoiceFilters,
  SOSEvent,
  UserProfile,
  VitalEntry,
} from '../types/healthcare';

interface AppState {
  route: AppRoute;
  setRoute: (route: AppRoute) => void;
  goBack: () => void;
  canGoBack: boolean;
  accessibility: AccessibilitySettings;
  updateAccessibility: (patch: Partial<AccessibilitySettings>) => void;
  announcement: string;
  announce: (msg: string) => void;
  user: User | null;
  authReady: boolean;
  isGuestMode: boolean;
  isDemoMode: boolean;
  enterGuestMode: () => void;
  enterDemoMode: () => void;
  exitDemoMode: () => void;
  resetDemoData: () => void;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  authError: string | null;

  profile: UserProfile;
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;

  vitals: VitalEntry[];
  addVital: (entry: Omit<VitalEntry, 'id'>) => Promise<void>;
  removeVital: (id: string) => Promise<void>;

  contacts: EmergencyContact[];
  addContact: (entry: Omit<EmergencyContact, 'id'>) => Promise<void>;
  removeContact: (id: string) => Promise<void>;

  familyMembers: FamilyMember[];
  addFamilyMember: (entry: Omit<FamilyMember, 'id'>) => Promise<void>;
  toggleFamilyLocationSharing: (id: string, enabled: boolean) => Promise<void>;
  removeFamilyMember: (id: string) => Promise<void>;

  documents: HealthDocument[];
  addDocument: (entry: Omit<HealthDocument, 'id'>) => Promise<void>;
  removeDocument: (id: string) => Promise<void>;

  bookings: BookingRequest[];
  addBooking: (entry: Omit<BookingRequest, 'id'>) => Promise<void>;
  updateBookingStatus: (id: string, status: BookingRequest['status']) => Promise<void>;

  sosEvents: SOSEvent[];
  addSOSEvent: (entry: Omit<SOSEvent, 'id'>) => Promise<string>;
  cancelSOSEvent: (id: string) => Promise<void>;

  notifications: AppNotification[];
  addNotification: (entry: Omit<AppNotification, 'id' | 'read' | 'createdAt'>) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;

  donors: DonorRegistration[];
  registerDonor: (entry: Omit<DonorRegistration, 'id'>) => Promise<void>;

  voiceFilters: PendingVoiceFilters;
  setVoiceFilters: (patch: PendingVoiceFilters) => void;
  clearVoiceFilters: () => void;

  autoStartSOSCountdown: boolean;
  setAutoStartSOSCountdown: (val: boolean) => void;

  dataSyncError: string | null;
  unreadCount: number;
  language: LanguageCode;
  toast: string | null;
  showToast: (msg: string) => void;
}

const DEFAULT_PROFILE: UserProfile = {
  uid: 'guest',
  role: 'patient',
  displayName: 'Guest Explorer',
  email: '',
  phone: '',
  bloodGroup: '',
  age: '',
  allergies: '',
  emergencyNote: '',
  preferredLanguage: 'auto',
  shakeEnabled: true,
  autoSpeak: true,
  speechRate: 1.0,
  speechPitch: 1.38,
};

const DEMO_PROFILE: UserProfile = {
  uid: 'hackathon-demo',
  role: 'demo',
  displayName: 'Aarav Verma (Demo)',
  email: 'demo@hamararakshak.local',
  phone: '+91 98100 55500',
  bloodGroup: 'O+',
  age: '31',
  allergies: 'Penicillin (Sample)',
  emergencyNote: 'Isolated hackathon demo account — all records and alerts are simulated.',
  preferredLanguage: 'en',
  shakeEnabled: true,
  autoSpeak: true,
  speechRate: 1.0,
  speechPitch: 1.38,
};

const SEED_VITALS: VitalEntry[] = [
  { id: 'v1', heartRate: 74, spo2: 98, systolic: 118, diastolic: 76, glucose: 94, temperature: 98.4, note: 'Morning baseline (sample)', recordedAt: '2026-12-19T08:00:00Z' },
  { id: 'v2', heartRate: 72, spo2: 99, systolic: 116, diastolic: 75, glucose: 92, temperature: 98.3, note: 'After walk (sample)', recordedAt: '2026-12-20T08:30:00Z' },
  { id: 'v3', heartRate: 76, spo2: 98, systolic: 121, diastolic: 78, glucose: 98, temperature: 98.6, note: 'Evening check (sample)', recordedAt: '2026-12-21T19:00:00Z' },
  { id: 'v4', heartRate: 71, spo2: 99, systolic: 117, diastolic: 74, glucose: 91, temperature: 98.4, note: 'Resting (sample)', recordedAt: '2026-12-22T07:45:00Z' },
];

const DEMO_VITALS: VitalEntry[] = [
  ...SEED_VITALS,
  { id: 'dv5', heartRate: 69, spo2: 99, systolic: 115, diastolic: 74, glucose: 90, temperature: 98.2, note: 'Demo morning reading', recordedAt: '2026-12-23T07:15:00Z' },
];

const SEED_CONTACTS: EmergencyContact[] = [
  { id: 'c1', name: 'Priya Nair (Sample)', relation: 'Spouse', phone: '+91 98100 00001', email: '', isPrimary: true, shareLocationConsent: true },
];

const DEMO_CONTACTS: EmergencyContact[] = [
  { id: 'dc1', name: 'Anjali Verma (Demo)', relation: 'Spouse', phone: '+91 98100 55501', email: 'anjali@demo.local', isPrimary: true, shareLocationConsent: true },
  { id: 'dc2', name: 'Dr. R. Kapoor (Demo)', relation: 'Family Physician', phone: '+91 98100 55502', email: 'kapoor@demo.local', isPrimary: false, shareLocationConsent: false },
];

const SEED_FAMILY: FamilyMember[] = [
  { id: 'f1', name: 'Rajesh Sharma (Sample)', relation: 'Father', age: '64', bloodGroup: 'B+', conditions: 'Mild hypertension', emergencyPhone: '+91 98100 00002', locationSharingEnabled: true },
  { id: 'f2', name: 'Sunita Sharma (Sample)', relation: 'Mother', age: '60', bloodGroup: 'O+', conditions: 'None reported', emergencyPhone: '+91 98100 00003', locationSharingEnabled: false },
];

const DEMO_DOCS: HealthDocument[] = [
  {
    id: 'dd1',
    title: 'Annual Lipid & CBC Panel (Demo)',
    category: 'lab-report',
    fileName: 'annual-cbc-demo.pdf',
    mimeType: 'application/pdf',
    fileSizeBytes: 245000,
    aiSummary: 'Demo summary: Hemoglobin 14.2 g/dL, HbA1c 5.4%, Vitamin D mildly low (22 ng/mL). Discuss supplementation with physician.',
    uploadedAt: '2026-12-10T10:30:00Z',
  },
  {
    id: 'dd2',
    title: 'Seasonal Allergy Prescription (Demo)',
    category: 'prescription',
    fileName: 'rx-sample.jpg',
    mimeType: 'image/jpeg',
    fileSizeBytes: 412000,
    aiSummary: 'Demo summary: Cetirizine 10 mg once daily as advised. Confirm dosage and duration with your pharmacist.',
    uploadedAt: '2026-12-15T14:20:00Z',
  },
];

const DEMO_BOOKINGS: BookingRequest[] = [
  {
    id: 'db1',
    kind: 'doctor',
    targetName: 'Dr. Ananya Sharma (Sample)',
    detail: 'Cardiology · Video Consultation',
    preferredDate: '2026-12-26',
    slot: '05:30 PM',
    status: 'draft',
    source: 'demo-directory',
    createdAt: '2026-12-22T12:00:00Z',
  },
];

const DEMO_SOS_EVENTS: SOSEvent[] = [
  {
    id: 'dsos1',
    triggerSource: 'test',
    latitude: 28.6139,
    longitude: 77.209,
    accuracyMeters: 18,
    status: 'cancelled',
    contactsPrepared: 2,
    note: 'Simulated hackathon drill — no external emergency alert was dispatched.',
    createdAt: '2026-12-21T18:10:00Z',
  },
];

const SEED_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n1',
    title: 'Welcome to HAMARA RAKSHAK AI',
    body: 'Sample preview entries are labeled clearly. Sign in with Google to sync private records, or launch the isolated Hackathon Demo.',
    category: 'system',
    read: false,
    createdAt: new Date().toISOString(),
  },
];

const DEMO_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'dn1',
    title: 'Hackathon Demo Mode Active (Simulated)',
    body: 'You are viewing an isolated sandbox profile. Emergency SOS alerts and booking submissions are simulated only.',
    category: 'system',
    read: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'dn2',
    title: 'Simulated Drill Logged',
    body: 'Past shake-SOS drill was cancelled safely inside the demo timeline.',
    category: 'sos',
    read: false,
    createdAt: '2026-12-21T18:10:00Z',
  },
];

const LOCAL_KEY = 'jeevan_rakshak_local_state_v1';
const DEMO_KEY = 'jeevan_rakshak_demo_state_v1';
const A11Y_KEY = 'jeevan_rakshak_a11y_v1';

const DEFAULT_A11Y: AccessibilitySettings = {
  handsFreeMode: true,
  highContrast: false,
  largeText: false,
  reducedMotion: false,
};

function getInitialRoute(): AppRoute {
  try {
    const params = new URLSearchParams(window.location.search);
    const action = params.get('action');
    if (action === 'sos') return 'sos';
    if (action === 'ai-doctor') return 'ai-doctor';
    if (action === 'dashboard') return 'dashboard';
  } catch {
    // ignore
  }
  return 'landing';
}

function loadInitialA11y(): AccessibilitySettings {
  try {
    const saved = localStorage.getItem(A11Y_KEY);
    if (saved) {
      return { ...DEFAULT_A11Y, ...JSON.parse(saved) };
    }
  } catch {
    // ignore
  }
  return DEFAULT_A11Y;
}

function genId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [route, setRouteState] = useState<AppRoute>(getInitialRoute);
  const [routeHistory, setRouteHistory] = useState<AppRoute[]>([]);
  const [accessibility, setAccessibility] = useState<AccessibilitySettings>(loadInitialA11y);
  const [announcement, setAnnouncement] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const setRoute = useCallback((next: AppRoute) => {
    setRouteState((prev) => {
      if (prev === next) return prev;
      if (prev !== 'landing') {
        setRouteHistory((hist) => [...hist.slice(-15), prev]);
      }
      return next;
    });
  }, []);

  const goBack = useCallback(() => {
    setRouteHistory((hist) => {
      if (hist.length === 0) {
        setRouteState('dashboard');
        return [];
      }
      const prev = hist[hist.length - 1];
      setRouteState(prev);
      return hist.slice(0, -1);
    });
  }, []);

  const updateAccessibility = useCallback((patch: Partial<AccessibilitySettings>) => {
    setAccessibility((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(A11Y_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const announce = useCallback((msg: string) => {
    setAnnouncement('');
    window.setTimeout(() => setAnnouncement(msg), 30);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('a11y-high-contrast', accessibility.highContrast);
    root.classList.toggle('a11y-large-text', accessibility.largeText);
    root.classList.toggle('a11y-reduced-motion', accessibility.reducedMotion);
  }, [accessibility]);
  const [isGuestMode, setIsGuestMode] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [dataSyncError, setDataSyncError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [vitals, setVitals] = useState<VitalEntry[]>([]);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>(SEED_FAMILY);
  const [documents, setDocuments] = useState<HealthDocument[]>([]);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [sosEvents, setSosEvents] = useState<SOSEvent[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>(SEED_NOTIFICATIONS);
  const [donors, setDonors] = useState<DonorRegistration[]>([]);

  const [voiceFilters, setVoiceFiltersState] = useState<PendingVoiceFilters>({});
  const [autoStartSOSCountdown, setAutoStartSOSCountdown] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  const loadLocalCache = useCallback((key: string) => {
    try {
      const saved = localStorage.getItem(key);
      if (!saved) return false;
      const parsed = JSON.parse(saved);
      if (parsed.profile) setProfile((p) => ({ ...p, ...parsed.profile }));
      if (Array.isArray(parsed.vitals)) {
        const cleaned = key === DEMO_KEY
          ? parsed.vitals
          : parsed.vitals.filter(
              (v: VitalEntry) => !(['v1', 'v2', 'v3', 'v4'].includes(v.id) && /\(sample\)/i.test(v.note || '')),
            );
        setVitals(cleaned);
      }
      if (Array.isArray(parsed.contacts)) {
        const cleanedContacts = key === DEMO_KEY
          ? parsed.contacts
          : parsed.contacts.filter(
              (c: EmergencyContact) => !(c.id === 'c1' && /\(sample\)/i.test(c.name || '')),
            );
        setContacts(cleanedContacts);
      }
      if (Array.isArray(parsed.familyMembers)) setFamilyMembers(parsed.familyMembers);
      if (Array.isArray(parsed.documents)) setDocuments(parsed.documents);
      if (Array.isArray(parsed.bookings)) setBookings(parsed.bookings);
      if (Array.isArray(parsed.sosEvents)) setSosEvents(parsed.sosEvents);
      if (Array.isArray(parsed.notifications)) setNotifications(parsed.notifications);
      if (Array.isArray(parsed.donors)) setDonors(parsed.donors);
      return true;
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    loadLocalCache(LOCAL_KEY);
  }, [loadLocalCache]);

  // Persist strictly isolated local or demo sandbox cache when unauthenticated
  useEffect(() => {
    if (user || !authReady) return;
    const key = isDemoMode ? DEMO_KEY : LOCAL_KEY;
    try {
      const payload = {
        profile,
        vitals,
        contacts,
        familyMembers,
        documents: documents.map((d) => ({ ...d, localPreviewUrl: undefined })),
        bookings,
        sosEvents,
        notifications,
        donors,
      };
      localStorage.setItem(key, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [user, authReady, isDemoMode, profile, vitals, contacts, familyMembers, documents, bookings, sosEvents, notifications, donors]);

  // Listen to Firebase Auth state & load strictly owner-scoped Firestore data
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      setAuthReady(true);
      setDataSyncError(null);

      if (!fbUser) return;

      setIsGuestMode(false);
      setIsDemoMode(false);
      const uid = fbUser.uid;
      try {
        const profileRef = doc(db, 'users', uid);
        const profileSnap = await getDoc(profileRef);
        if (profileSnap.exists()) {
          const data = profileSnap.data() as Partial<UserProfile>;
          setProfile({
            ...DEFAULT_PROFILE,
            ...data,
            uid,
            role: data.role || 'patient',
            displayName: data.displayName || fbUser.displayName || 'Member',
            email: data.email || fbUser.email || '',
          });
        } else {
          const freshProfile: UserProfile = {
            ...DEFAULT_PROFILE,
            uid,
            role: 'patient',
            displayName: fbUser.displayName || 'Member',
            email: fbUser.email || '',
          };
          setProfile(freshProfile);
          await setDoc(profileRef, {
            uid: freshProfile.uid,
            role: 'patient',
            displayName: freshProfile.displayName,
            email: freshProfile.email,
            phone: freshProfile.phone,
            bloodGroup: freshProfile.bloodGroup,
            age: freshProfile.age,
            allergies: freshProfile.allergies,
            emergencyNote: freshProfile.emergencyNote,
            preferredLanguage: freshProfile.preferredLanguage,
            shakeEnabled: freshProfile.shakeEnabled,
            autoSpeak: freshProfile.autoSpeak,
            speechRate: freshProfile.speechRate,
            updatedAt: new Date().toISOString(),
          });
        }

        const loadSub = async <T extends { id: string }>(sub: string): Promise<T[]> => {
          const q = query(
            collection(db, 'users', uid, sub),
            where('ownerId', '==', uid),
            limit(50),
          );
          const snap = await getDocs(q);
          return snap.docs.map((d) => ({ ...(d.data() as Omit<T, 'id'>), id: d.id }) as T);
        };

        const [v, c, f, docs, b, s, n, dn] = await Promise.all([
          loadSub<VitalEntry>('vitals'),
          loadSub<EmergencyContact>('contacts'),
          loadSub<FamilyMember>('family'),
          loadSub<HealthDocument>('documents'),
          loadSub<BookingRequest>('bookings'),
          loadSub<SOSEvent>('sosEvents'),
          loadSub<AppNotification>('notifications'),
          loadSub<DonorRegistration>('donorProfile'),
        ]);

        if (v.length > 0) setVitals(v.sort((a, b) => a.recordedAt.localeCompare(b.recordedAt)));
        setContacts(c);
        setFamilyMembers(f);
        setDocuments(docs.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt)));
        setBookings(b.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
        setSosEvents(s.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
        setNotifications(n.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
        setDonors(dn);
      } catch (err) {
        setDataSyncError('Could not load some cloud records. Changes remain usable locally.');
        console.error('Firestore load error:', err);
      }
    });
    return unsub;
  }, []);

  const seedDemoRecords = useCallback(() => {
    setProfile(DEMO_PROFILE);
    setVitals(DEMO_VITALS);
    setContacts(DEMO_CONTACTS);
    setFamilyMembers(SEED_FAMILY);
    setDocuments(DEMO_DOCS);
    setBookings(DEMO_BOOKINGS);
    setSosEvents(DEMO_SOS_EVENTS);
    setNotifications(DEMO_NOTIFICATIONS);
    setDonors([
      {
        id: 'ddnr1',
        name: 'Aarav Verma (Demo)',
        bloodGroup: 'O+',
        city: 'New Delhi (Sample)',
        phone: '+91 98100 55500',
        available: true,
        lastDonated: 'August 2026',
      },
    ]);
  }, []);

  const enterDemoMode = useCallback(() => {
    setIsDemoMode(true);
    setIsGuestMode(false);
    const loaded = loadLocalCache(DEMO_KEY);
    if (!loaded) {
      seedDemoRecords();
    }
    setRoute('dashboard');
    showToast('Entered isolated Hackathon Demo Mode — alerts & data are simulated.');
  }, [loadLocalCache, seedDemoRecords, showToast]);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(DEMO_KEY);
    seedDemoRecords();
    showToast('Demo sandbox reset to clean sample records.');
  }, [seedDemoRecords, showToast]);

  const exitDemoMode = useCallback(() => {
    setIsDemoMode(false);
    setProfile(DEFAULT_PROFILE);
    setVitals([]);
    setContacts([]);
    setFamilyMembers(SEED_FAMILY);
    setDocuments([]);
    setBookings([]);
    setSosEvents([]);
    setNotifications(SEED_NOTIFICATIONS);
    setDonors([]);
    loadLocalCache(LOCAL_KEY);
    setRoute('auth');
    showToast('Exited Hackathon Demo Mode.');
  }, [loadLocalCache, showToast]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setRoute('dashboard');
      showToast('Signed in securely with Google.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In was cancelled or blocked.';
      setAuthError(msg);
    }
  }, [showToast]);

  const enterGuestMode = useCallback(() => {
    setIsDemoMode(false);
    setIsGuestMode(true);
    loadLocalCache(LOCAL_KEY);
    setRoute('dashboard');
    showToast('Entered local preview mode. Sample records are labeled.');
  }, [loadLocalCache, showToast]);

  const logout = useCallback(async () => {
    if (isDemoMode) {
      exitDemoMode();
      return;
    }
    await signOut(auth);
    setIsGuestMode(false);
    setRoute('landing');
    showToast('Signed out.');
  }, [isDemoMode, exitDemoMode, showToast]);

  const canSyncCloud = Boolean(user && !isDemoMode);

  const updateProfile = useCallback(async (patch: Partial<UserProfile>) => {
    const next = { ...profile, ...patch, role: profile.role };
    setProfile(next);
    if (canSyncCloud && user) {
      const uid = user.uid;
      try {
        await setDoc(doc(db, 'users', uid), {
          uid,
          role: next.role === 'demo' ? 'patient' : next.role,
          displayName: next.displayName.slice(0, 120),
          email: next.email.slice(0, 160),
          phone: next.phone.slice(0, 32),
          bloodGroup: next.bloodGroup,
          age: next.age.slice(0, 12),
          allergies: next.allergies.slice(0, 300),
          emergencyNote: next.emergencyNote.slice(0, 400),
          preferredLanguage: next.preferredLanguage,
          shakeEnabled: next.shakeEnabled,
          autoSpeak: next.autoSpeak,
          speechRate: Math.min(2, Math.max(0.5, next.speechRate || 1)),
          updatedAt: new Date().toISOString(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
      }
    }
  }, [profile, user, canSyncCloud]);

  const addNotification = useCallback(async (entry: Omit<AppNotification, 'id' | 'read' | 'createdAt'>) => {
    const id = genId('notif');
    const prefix = isDemoMode ? '[Simulated] ' : '';
    const full: AppNotification = {
      id,
      title: `${prefix}${entry.title}`.slice(0, 140),
      body: entry.body.slice(0, 500),
      category: entry.category,
      read: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [full, ...prev].slice(0, 60));
    if (canSyncCloud && user) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'notifications', id), {
          ownerId: user.uid,
          title: full.title,
          body: full.body,
          category: full.category,
          read: full.read,
          createdAt: full.createdAt,
        });
      } catch (err) {
        console.error('Notification sync error:', err);
      }
    }
  }, [user, canSyncCloud, isDemoMode]);

  const addVital = useCallback(async (entry: Omit<VitalEntry, 'id'>) => {
    const id = genId('vital');
    const full: VitalEntry = { ...entry, id };
    setVitals((prev) => [...prev, full].sort((a, b) => a.recordedAt.localeCompare(b.recordedAt)));
    if (canSyncCloud && user) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'vitals', id), {
          ownerId: user.uid,
          heartRate: Number(entry.heartRate),
          spo2: Number(entry.spo2),
          systolic: Number(entry.systolic),
          diastolic: Number(entry.diastolic),
          glucose: Number(entry.glucose || 0),
          temperature: Number(entry.temperature || 98.4),
          note: (entry.note || '').slice(0, 240),
          recordedAt: entry.recordedAt,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/vitals/${id}`);
      }
    }
    showToast('Vitals entry saved.');
  }, [user, canSyncCloud, showToast]);

  const removeVital = useCallback(async (id: string) => {
    setVitals((prev) => prev.filter((v) => v.id !== id));
    if (canSyncCloud && user) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'vitals', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/vitals/${id}`);
      }
    }
    showToast('Vitals entry removed.');
  }, [user, canSyncCloud, showToast]);

  const addContact = useCallback(async (entry: Omit<EmergencyContact, 'id'>) => {
    const id = genId('cnt');
    const full: EmergencyContact = { ...entry, id };
    setContacts((prev) => [full, ...prev]);
    if (canSyncCloud && user) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'contacts', id), {
          ownerId: user.uid,
          name: entry.name.slice(0, 120),
          relation: entry.relation.slice(0, 60),
          phone: entry.phone.slice(0, 32),
          email: entry.email.slice(0, 160),
          isPrimary: Boolean(entry.isPrimary),
          shareLocationConsent: Boolean(entry.shareLocationConsent),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/contacts/${id}`);
      }
    }
    showToast('Emergency contact added.');
  }, [user, canSyncCloud, showToast]);

  const removeContact = useCallback(async (id: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
    if (canSyncCloud && user) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'contacts', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/contacts/${id}`);
      }
    }
  }, [user, canSyncCloud]);

  const addFamilyMember = useCallback(async (entry: Omit<FamilyMember, 'id'>) => {
    const id = genId('fam');
    const full: FamilyMember = { ...entry, id };
    setFamilyMembers((prev) => [full, ...prev]);
    if (canSyncCloud && user) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'family', id), {
          ownerId: user.uid,
          name: entry.name.slice(0, 120),
          relation: entry.relation.slice(0, 60),
          age: entry.age.slice(0, 12),
          bloodGroup: entry.bloodGroup,
          conditions: entry.conditions.slice(0, 300),
          emergencyPhone: entry.emergencyPhone.slice(0, 32),
          locationSharingEnabled: Boolean(entry.locationSharingEnabled),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/family/${id}`);
      }
    }
    showToast('Family profile saved.');
  }, [user, canSyncCloud, showToast]);

  const toggleFamilyLocationSharing = useCallback(async (id: string, enabled: boolean) => {
    setFamilyMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, locationSharingEnabled: enabled } : m)),
    );
    if (canSyncCloud && user) {
      try {
        await updateDoc(doc(db, 'users', user.uid, 'family', id), {
          locationSharingEnabled: enabled,
        });
      } catch (err) {
        console.error('Family toggle error:', err);
      }
    }
    showToast(enabled ? 'Location sharing consent enabled.' : 'Location sharing consent paused.');
  }, [user, canSyncCloud, showToast]);

  const removeFamilyMember = useCallback(async (id: string) => {
    setFamilyMembers((prev) => prev.filter((m) => m.id !== id));
    if (canSyncCloud && user) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'family', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/family/${id}`);
      }
    }
  }, [user, canSyncCloud]);

  const addDocument = useCallback(async (entry: Omit<HealthDocument, 'id'>) => {
    const id = genId('doc');
    const full: HealthDocument = { ...entry, id };
    setDocuments((prev) => [full, ...prev]);
    if (canSyncCloud && user) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'documents', id), {
          ownerId: user.uid,
          title: entry.title.slice(0, 160),
          category: entry.category,
          fileName: entry.fileName.slice(0, 180),
          mimeType: entry.mimeType.slice(0, 80),
          fileSizeBytes: Math.max(0, Number(entry.fileSizeBytes || 0)),
          aiSummary: (entry.aiSummary || '').slice(0, 1500),
          uploadedAt: entry.uploadedAt,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/documents/${id}`);
      }
    }
    await addNotification({
      title: 'Saved to Digital Health Locker',
      body: `"${entry.title}" was added to your health locker.`,
      category: 'locker',
    });
    showToast('Saved to Digital Health Locker.');
  }, [user, canSyncCloud, addNotification, showToast]);

  const removeDocument = useCallback(async (id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    if (canSyncCloud && user) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'documents', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/documents/${id}`);
      }
    }
    showToast('Document removed.');
  }, [user, canSyncCloud, showToast]);

  const addBooking = useCallback(async (entry: Omit<BookingRequest, 'id'>) => {
    const id = genId('bkg');
    const full: BookingRequest = { ...entry, id };
    setBookings((prev) => [full, ...prev]);
    if (canSyncCloud && user) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'bookings', id), {
          ownerId: user.uid,
          kind: entry.kind,
          targetName: entry.targetName.slice(0, 160),
          detail: (entry.detail || '').slice(0, 400),
          preferredDate: (entry.preferredDate || '').slice(0, 40),
          slot: (entry.slot || '').slice(0, 40),
          status: entry.status,
          source: entry.source,
          createdAt: entry.createdAt,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/bookings/${id}`);
      }
    }
    await addNotification({
      title: `${entry.kind.charAt(0).toUpperCase() + entry.kind.slice(1)} request logged`,
      body: `Draft/request created for ${entry.targetName}. Call directly to confirm final appointment.`,
      category: 'booking',
    });
    showToast(`Request logged for ${entry.targetName}.`);
  }, [user, canSyncCloud, addNotification, showToast]);

  const updateBookingStatus = useCallback(async (id: string, status: BookingRequest['status']) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    if (canSyncCloud && user) {
      try {
        await updateDoc(doc(db, 'users', user.uid, 'bookings', id), { status });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/bookings/${id}`);
      }
    }
  }, [user, canSyncCloud]);

  const addSOSEvent = useCallback(async (entry: Omit<SOSEvent, 'id'>): Promise<string> => {
    const id = genId('sos');
    const full: SOSEvent = { ...entry, id };
    setSosEvents((prev) => [full, ...prev]);
    if (canSyncCloud && user) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'sosEvents', id), {
          ownerId: user.uid,
          triggerSource: entry.triggerSource,
          latitude: entry.latitude,
          longitude: entry.longitude,
          accuracyMeters: entry.accuracyMeters,
          status: entry.status,
          contactsPrepared: entry.contactsPrepared,
          note: (entry.note || '').slice(0, 300),
          createdAt: entry.createdAt,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/sosEvents/${id}`);
      }
    }
    await addNotification({
      title: entry.status === 'cancelled' ? 'Emergency SOS cancelled' : 'Emergency SOS logged',
      body: entry.note || `SOS triggered via ${entry.triggerSource}.`,
      category: 'sos',
    });
    return id;
  }, [user, canSyncCloud, addNotification]);

  const cancelSOSEvent = useCallback(async (id: string) => {
    setSosEvents((prev) => prev.map((e) => (e.id === id ? { ...e, status: 'cancelled' } : e)));
    if (canSyncCloud && user) {
      try {
        await updateDoc(doc(db, 'users', user.uid, 'sosEvents', id), { status: 'cancelled' });
      } catch (err) {
        console.error('Cancel SOS error:', err);
      }
    }
  }, [user, canSyncCloud]);

  const markNotificationRead = useCallback(async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    if (canSyncCloud && user) {
      try {
        await updateDoc(doc(db, 'users', user.uid, 'notifications', id), { read: true });
      } catch (err) {
        console.error('Mark read error:', err);
      }
    }
  }, [user, canSyncCloud]);

  const markAllNotificationsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (canSyncCloud && user) {
      try {
        await Promise.all(
          notifications
            .filter((n) => !n.read)
            .slice(0, 20)
            .map((n) => updateDoc(doc(db, 'users', user.uid, 'notifications', n.id), { read: true })),
        );
      } catch (err) {
        console.error('Mark all read error:', err);
      }
    }
  }, [user, canSyncCloud, notifications]);

  const registerDonor = useCallback(async (entry: Omit<DonorRegistration, 'id'>) => {
    const id = genId('dnr');
    const full: DonorRegistration = { ...entry, id };
    setDonors((prev) => [full, ...prev]);
    if (canSyncCloud && user) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'donorProfile', id), {
          ownerId: user.uid,
          name: entry.name.slice(0, 120),
          bloodGroup: entry.bloodGroup,
          city: entry.city.slice(0, 100),
          phone: entry.phone.slice(0, 32),
          available: Boolean(entry.available),
          lastDonated: (entry.lastDonated || '').slice(0, 40),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/donorProfile/${id}`);
      }
    }
    showToast('Donor profile saved.');
  }, [user, canSyncCloud, showToast]);

  const setVoiceFilters = useCallback((patch: PendingVoiceFilters) => {
    setVoiceFiltersState((prev) => ({ ...prev, ...patch }));
  }, []);

  const clearVoiceFilters = useCallback(() => {
    setVoiceFiltersState({});
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const value = useMemo<AppState>(
    () => ({
      route,
      setRoute,
      goBack,
      canGoBack: routeHistory.length > 0,
      accessibility,
      updateAccessibility,
      announcement,
      announce,
      user,
      authReady,
      isGuestMode,
      isDemoMode,
      enterGuestMode,
      enterDemoMode,
      exitDemoMode,
      resetDemoData,
      signInWithGoogle,
      logout,
      authError,
      profile,
      updateProfile,
      vitals,
      addVital,
      removeVital,
      contacts,
      addContact,
      removeContact,
      familyMembers,
      addFamilyMember,
      toggleFamilyLocationSharing,
      removeFamilyMember,
      documents,
      addDocument,
      removeDocument,
      bookings,
      addBooking,
      updateBookingStatus,
      sosEvents,
      addSOSEvent,
      cancelSOSEvent,
      notifications,
      addNotification,
      markNotificationRead,
      markAllNotificationsRead,
      donors,
      registerDonor,
      voiceFilters,
      setVoiceFilters,
      clearVoiceFilters,
      autoStartSOSCountdown,
      setAutoStartSOSCountdown,
      dataSyncError,
      unreadCount,
      language: profile.preferredLanguage,
      toast,
      showToast,
    }),
    [
      route, setRoute, goBack, routeHistory.length, accessibility, updateAccessibility,
      announcement, announce, user, authReady, isGuestMode, isDemoMode, enterGuestMode, enterDemoMode,
      exitDemoMode, resetDemoData, signInWithGoogle, logout, authError, profile,
      updateProfile, vitals, addVital, removeVital, contacts, addContact, removeContact,
      familyMembers, addFamilyMember, toggleFamilyLocationSharing, removeFamilyMember,
      documents, addDocument, removeDocument, bookings, addBooking, updateBookingStatus,
      sosEvents, addSOSEvent, cancelSOSEvent, notifications, addNotification,
      markNotificationRead, markAllNotificationsRead, donors, registerDonor,
      voiceFilters, setVoiceFilters, clearVoiceFilters, autoStartSOSCountdown,
      dataSyncError, unreadCount, toast, showToast,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
