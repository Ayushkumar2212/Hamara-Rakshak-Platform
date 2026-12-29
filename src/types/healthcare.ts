export type AppRoute =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'sos'
  | 'ai-doctor'
  | 'scanner'
  | 'hospitals'
  | 'blood-bank'
  | 'doctors'
  | 'diagnostics'
  | 'skin-analyzer'
  | 'health-locker'
  | 'family'
  | 'map'
  | 'history'
  | 'profile'
  | 'settings';

export type LanguageCode =
  | 'auto'
  | 'en'
  | 'hi'
  | 'hinglish'
  | 'bho'
  | 'mai'
  | 'mag'
  | 'anp'
  | 'bjk'
  | 'sjp'
  | 'sat'
  | 'ur'
  | 'bn'
  | 'mr'
  | 'te'
  | 'ta'
  | 'gu'
  | 'kn'
  | 'ml'
  | 'or'
  | 'pa'
  | 'as'
  | 'ne'
  | 'ks'
  | 'kok'
  | 'mni'
  | 'sd'
  | 'doi'
  | 'brx'
  | 'sa'
  | 'mizo'
  | 'kha';

export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type UserRole = 'patient' | 'caregiver' | 'demo' | 'admin';

export interface UserProfile {
  uid: string;
  role: UserRole;
  displayName: string;
  email: string;
  phone: string;
  bloodGroup: BloodGroup | '';
  age: string;
  allergies: string;
  emergencyNote: string;
  preferredLanguage: LanguageCode;
  shakeEnabled: boolean;
  autoSpeak: boolean;
  speechRate: number;
  speechPitch?: number;
}

export interface VitalEntry {
  id: string;
  heartRate: number;
  spo2: number;
  systolic: number;
  diastolic: number;
  glucose: number;
  temperature: number;
  note: string;
  recordedAt: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  relation: string;
  phone: string;
  email: string;
  isPrimary: boolean;
  shareLocationConsent: boolean;
}

export interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  age: string;
  bloodGroup: BloodGroup;
  conditions: string;
  emergencyPhone: string;
  locationSharingEnabled: boolean;
}

export interface HealthDocument {
  id: string;
  title: string;
  category: 'prescription' | 'lab-report' | 'imaging' | 'vaccine' | 'discharge' | 'medicine';
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  aiSummary: string;
  uploadedAt: string;
  localPreviewUrl?: string;
}

export interface BookingRequest {
  id: string;
  kind: 'hospital' | 'doctor' | 'diagnostic' | 'blood';
  targetName: string;
  detail: string;
  preferredDate: string;
  slot: string;
  status: 'requested' | 'draft' | 'cancelled';
  source: 'demo-directory' | 'live-maps' | 'voice-assistant';
  createdAt: string;
}

export interface SOSEvent {
  id: string;
  triggerSource: 'manual' | 'shake' | 'voice' | 'test';
  latitude: number | null;
  longitude: number | null;
  accuracyMeters: number | null;
  status: 'triggered' | 'cancelled' | 'logged';
  contactsPrepared: number;
  note: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  category: 'sos' | 'booking' | 'locker' | 'system' | 'voice';
  read: boolean;
  createdAt: string;
}

export interface DonorRegistration {
  id: string;
  name: string;
  bloodGroup: BloodGroup;
  city: string;
  phone: string;
  available: boolean;
  lastDonated: string;
}

export interface VoiceAction {
  id: string;
  name: string;
  args: Record<string, unknown>;
  requiresConfirmation: boolean;
}

export interface PendingVoiceFilters {
  hospitalQuery?: string;
  hospitalIcuOnly?: boolean;
  bloodGroup?: BloodGroup | 'ALL';
  bloodQuery?: string;
  doctorSpecialty?: string;
  doctorQuery?: string;
  diagnosticQuery?: string;
  sosReason?: string;
}

export interface AccessibilitySettings {
  handsFreeMode: boolean;
  highContrast: boolean;
  largeText: boolean;
  reducedMotion: boolean;
}
