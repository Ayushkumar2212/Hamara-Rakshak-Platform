import type { BloodGroup } from '../types/healthcare';

export interface SampleHospital {
  id: string;
  name: string;
  area: string;
  phone: string;
  latOffset: number;
  lngOffset: number;
  specialties: string[];
  hasICU: boolean;
  sampleBedsNote: string;
  emergency24x7: boolean;
  distanceKm: number;
}

export interface SampleBloodBank {
  id: string;
  name: string;
  area: string;
  phone: string;
  hours: string;
  latOffset: number;
  lngOffset: number;
  groupsListed: BloodGroup[];
  sampleStockNote: string;
  distanceKm: number;
}

export interface SampleDoctor {
  id: string;
  name: string;
  specialty: string;
  qualification: string;
  clinic: string;
  experienceYears: number;
  consultationFeeInr: number;
  languages: string[];
  nextSlot: string;
  mode: 'In-Person & Video' | 'In-Person' | 'Video';
}

export interface SampleDiagnosticTest {
  id: string;
  name: string;
  category: 'Blood Panel' | 'Metabolic' | 'Imaging' | 'Cardiac' | 'Thyroid' | 'Vitamins';
  fastingRequired: boolean;
  turnaround: string;
  providers: Array<{
    name: string;
    priceInr: number;
    homeCollection: boolean;
    nextSlot: string;
  }>;
}

// Clearly labeled sample directory entries used only as preview baseline.
// Users can trigger live Gemini Google Maps grounding search for real nearby facilities.
export const SAMPLE_HOSPITALS: SampleHospital[] = [
  {
    id: 'hosp-sample-1',
    name: 'Apex Heart & Trauma Institute (Sample)',
    area: 'Central Medical District',
    phone: '+91 11 4000 1001',
    latOffset: 0.014,
    lngOffset: 0.018,
    specialties: ['Cardiology', 'Emergency Trauma', 'Critical Care', 'Neurology'],
    hasICU: true,
    sampleBedsNote: 'Demo record — call facility to verify live ICU beds',
    emergency24x7: true,
    distanceKm: 2.1,
  },
  {
    id: 'hosp-sample-2',
    name: 'Surya Multispecialty Hospital (Sample)',
    area: 'North Ring Avenue',
    phone: '+91 11 4000 2040',
    latOffset: 0.025,
    lngOffset: -0.011,
    specialties: ['General Medicine', 'Pediatrics', 'Orthopedics', 'Obstetrics'],
    hasICU: true,
    sampleBedsNote: 'Demo record — call facility to verify live ICU beds',
    emergency24x7: true,
    distanceKm: 3.4,
  },
  {
    id: 'hosp-sample-3',
    name: 'Metro Care General Hospital (Sample)',
    area: 'East Park Road',
    phone: '+91 11 4000 3180',
    latOffset: -0.012,
    lngOffset: 0.026,
    specialties: ['Internal Medicine', 'Pulmonology', 'Dermatology'],
    hasICU: false,
    sampleBedsNote: 'Demo record — outpatient & general ward only',
    emergency24x7: true,
    distanceKm: 4.2,
  },
  {
    id: 'hosp-sample-4',
    name: 'Narmada Neuro & Spine Centre (Sample)',
    area: 'West Civic Enclave',
    phone: '+91 11 4000 4890',
    latOffset: -0.021,
    lngOffset: -0.019,
    specialties: ['Neurology', 'Stroke Unit', 'Neurosurgery', 'ICU'],
    hasICU: true,
    sampleBedsNote: 'Demo record — call facility to verify live stroke/ICU beds',
    emergency24x7: true,
    distanceKm: 5.0,
  },
  {
    id: 'hosp-sample-5',
    name: 'Shanti Maternal & Child Hospital (Sample)',
    area: 'South Garden Marg',
    phone: '+91 11 4000 5522',
    latOffset: 0.008,
    lngOffset: -0.028,
    specialties: ['Pediatrics', 'Neonatology', 'Gynecology'],
    hasICU: true,
    sampleBedsNote: 'Demo record — NICU verification requires direct call',
    emergency24x7: true,
    distanceKm: 3.9,
  },
];

export const SAMPLE_BLOOD_BANKS: SampleBloodBank[] = [
  {
    id: 'bb-sample-1',
    name: 'Central Red Cross Blood Centre (Sample)',
    area: 'Civic Plaza Sector 2',
    phone: '+91 11 4100 1081',
    hours: '24 Hours',
    latOffset: 0.009,
    lngOffset: 0.012,
    groupsListed: ['A+', 'A-', 'B+', 'B-', 'AB+', 'O+', 'O-'],
    sampleStockNote: 'Demo listing — live unit availability must be confirmed by phone',
    distanceKm: 1.8,
  },
  {
    id: 'bb-sample-2',
    name: 'LifeLine Regional Blood Bank (Sample)',
    area: 'Hospital Link Road',
    phone: '+91 11 4100 2092',
    hours: '24 Hours',
    latOffset: 0.022,
    lngOffset: -0.007,
    groupsListed: ['A+', 'B+', 'AB+', 'AB-', 'O+', 'O-'],
    sampleStockNote: 'Demo listing — confirm platelet and whole-blood stock before dispatch',
    distanceKm: 3.1,
  },
  {
    id: 'bb-sample-3',
    name: 'Jan Sewa Voluntary Blood Bank (Sample)',
    area: 'East Extension Market',
    phone: '+91 11 4100 3304',
    hours: '07:00 AM – 10:00 PM',
    latOffset: -0.018,
    lngOffset: 0.015,
    groupsListed: ['A+', 'B+', 'B-', 'O+'],
    sampleStockNote: 'Demo listing — call prior to arrival for cross-matching',
    distanceKm: 4.5,
  },
];

export const SAMPLE_DOCTORS: SampleDoctor[] = [
  {
    id: 'doc-1',
    name: 'Dr. Ananya Sharma (Sample)',
    specialty: 'Cardiology',
    qualification: 'MD, DM (Cardiology)',
    clinic: 'Apex Heart Institute',
    experienceYears: 14,
    consultationFeeInr: 1200,
    languages: ['English', 'Hindi'],
    nextSlot: 'Today, 05:30 PM',
    mode: 'In-Person & Video',
  },
  {
    id: 'doc-2',
    name: 'Dr. Rohan Kulkarni (Sample)',
    specialty: 'General Medicine',
    qualification: 'MBBS, MD (Internal Med)',
    clinic: 'Metro Care Clinic',
    experienceYears: 11,
    consultationFeeInr: 650,
    languages: ['English', 'Hindi', 'Hinglish'],
    nextSlot: 'Today, 04:00 PM',
    mode: 'In-Person & Video',
  },
  {
    id: 'doc-3',
    name: 'Dr. Meera Nair (Sample)',
    specialty: 'Dermatology',
    qualification: 'MD (Dermatology)',
    clinic: 'ClearSkin Medical Suite',
    experienceYears: 9,
    consultationFeeInr: 900,
    languages: ['English', 'Hindi'],
    nextSlot: 'Tomorrow, 11:00 AM',
    mode: 'In-Person & Video',
  },
  {
    id: 'doc-4',
    name: 'Dr. Vikramaditya Verma (Sample)',
    specialty: 'Neurology',
    qualification: 'MD, DM (Neurology)',
    clinic: 'Narmada Neuro Centre',
    experienceYears: 16,
    consultationFeeInr: 1500,
    languages: ['English', 'Hindi'],
    nextSlot: 'Tomorrow, 03:15 PM',
    mode: 'In-Person',
  },
  {
    id: 'doc-5',
    name: 'Dr. Priya Deshmukh (Sample)',
    specialty: 'Pediatrics',
    qualification: 'MBBS, DCH, DNB',
    clinic: 'Shanti Maternal & Child',
    experienceYears: 10,
    consultationFeeInr: 750,
    languages: ['English', 'Hindi'],
    nextSlot: 'Today, 06:15 PM',
    mode: 'In-Person & Video',
  },
  {
    id: 'doc-6',
    name: 'Dr. Arjun Malhotra (Sample)',
    specialty: 'Orthopedics',
    qualification: 'MS (Orthopedics)',
    clinic: 'Surya Multispecialty',
    experienceYears: 13,
    consultationFeeInr: 1000,
    languages: ['English', 'Hindi', 'Punjabi'],
    nextSlot: 'Tomorrow, 10:30 AM',
    mode: 'In-Person',
  },
];

export const SAMPLE_DIAGNOSTICS: SampleDiagnosticTest[] = [
  {
    id: 'diag-1',
    name: 'Complete Blood Count (CBC)',
    category: 'Blood Panel',
    fastingRequired: false,
    turnaround: '6–12 hrs',
    providers: [
      { name: 'National Path Labs (Sample)', priceInr: 320, homeCollection: true, nextSlot: '07:00 AM' },
      { name: 'Precision Diagnostics (Sample)', priceInr: 380, homeCollection: true, nextSlot: '08:00 AM' },
      { name: 'City Health Lab (Sample)', priceInr: 290, homeCollection: false, nextSlot: '09:30 AM' },
    ],
  },
  {
    id: 'diag-2',
    name: 'HbA1c (3-Month Diabetes Panel)',
    category: 'Metabolic',
    fastingRequired: false,
    turnaround: '12 hrs',
    providers: [
      { name: 'National Path Labs (Sample)', priceInr: 490, homeCollection: true, nextSlot: '07:30 AM' },
      { name: 'Precision Diagnostics (Sample)', priceInr: 550, homeCollection: true, nextSlot: '08:30 AM' },
      { name: 'City Health Lab (Sample)', priceInr: 430, homeCollection: false, nextSlot: '10:00 AM' },
    ],
  },
  {
    id: 'diag-3',
    name: 'Thyroid Profile (T3, T4, TSH)',
    category: 'Thyroid',
    fastingRequired: true,
    turnaround: '12–18 hrs',
    providers: [
      { name: 'National Path Labs (Sample)', priceInr: 599, homeCollection: true, nextSlot: '06:30 AM' },
      { name: 'Precision Diagnostics (Sample)', priceInr: 680, homeCollection: true, nextSlot: '07:00 AM' },
      { name: 'City Health Lab (Sample)', priceInr: 540, homeCollection: false, nextSlot: '08:00 AM' },
    ],
  },
  {
    id: 'diag-4',
    name: 'Lipid Profile & Cardiac Risk',
    category: 'Cardiac',
    fastingRequired: true,
    turnaround: '12 hrs',
    providers: [
      { name: 'National Path Labs (Sample)', priceInr: 690, homeCollection: true, nextSlot: '07:00 AM' },
      { name: 'Precision Diagnostics (Sample)', priceInr: 790, homeCollection: true, nextSlot: '07:30 AM' },
      { name: 'City Health Lab (Sample)', priceInr: 620, homeCollection: false, nextSlot: '09:00 AM' },
    ],
  },
  {
    id: 'diag-5',
    name: 'Vitamin D (25-OH) & B12 Combo',
    category: 'Vitamins',
    fastingRequired: false,
    turnaround: '24 hrs',
    providers: [
      { name: 'National Path Labs (Sample)', priceInr: 1290, homeCollection: true, nextSlot: '08:00 AM' },
      { name: 'Precision Diagnostics (Sample)', priceInr: 1450, homeCollection: true, nextSlot: '08:30 AM' },
      { name: 'City Health Lab (Sample)', priceInr: 1150, homeCollection: false, nextSlot: '10:30 AM' },
    ],
  },
  {
    id: 'diag-6',
    name: 'Chest X-Ray (Digital PA View)',
    category: 'Imaging',
    fastingRequired: false,
    turnaround: '2 hrs',
    providers: [
      { name: 'Radiant Imaging Hub (Sample)', priceInr: 450, homeCollection: false, nextSlot: '11:00 AM' },
      { name: 'Metro Scan Centre (Sample)', priceInr: 520, homeCollection: false, nextSlot: '12:30 PM' },
    ],
  },
];

export const EMERGENCY_NUMBERS = [
  { label: 'National Emergency (India)', number: '112' },
  { label: 'Ambulance Service', number: '108' },
  { label: 'Police Assistance', number: '100' },
  { label: 'Fire Brigade', number: '101' },
];
