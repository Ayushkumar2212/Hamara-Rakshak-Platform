import type { LanguageCode, VoiceAction } from '../types/healthcare';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 413) {
      throw new Error('File is too large for the serverless endpoint. Please upload an image or PDF under 3 MB.');
    }
    if (res.status === 504) {
      throw new Error('The AI request timed out. Please try again in a moment.');
    }
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export interface DoctorResponse {
  reply: string;
  urgency: 'routine' | 'urgent' | 'emergency';
  followUps: string[];
  redFlags: string[];
  recommendedModule: 'none' | 'sos' | 'hospitals' | 'doctors' | 'diagnostics' | 'scanner' | 'skin';
}

export function callAiDoctor(payload: {
  message: string;
  language: LanguageCode;
  history: Array<{ role: 'user' | 'assistant'; text: string }>;
  profileContext?: { bloodGroup?: string; allergies?: string; age?: string };
}) {
  return postJson<DoctorResponse>('/api/ai/doctor', payload);
}

export interface MedicalScanResponse {
  detectedType: string;
  title: string;
  summary: string;
  items: Array<{
    name: string;
    valueOrDose: string;
    note: string;
    attention: 'normal' | 'watch' | 'high';
  }>;
  warnings: string[];
  questionsForDoctor: string[];
  confidenceNote: string;
}

export function callMedicalScanner(payload: {
  base64Data: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf';
  scanType: 'medicine' | 'prescription' | 'report' | 'auto';
  language: LanguageCode;
  notes?: string;
}) {
  return postJson<MedicalScanResponse>('/api/ai/scan-medical', payload);
}

export interface SkinScanResponse {
  visualSummary: string;
  possibleCategories: Array<{ label: string; rationale: string }>;
  urgency: 'low' | 'moderate' | 'high';
  generalCareSteps: string[];
  redFlags: string[];
  imageQualityNote: string;
}

export function callSkinAnalyzer(payload: {
  base64Data: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  language: LanguageCode;
  duration?: string;
  symptoms?: string;
}) {
  return postJson<SkinScanResponse>('/api/ai/scan-skin', payload);
}

export interface NearbySearchResponse {
  summary: string;
  places: Array<{ name: string; url: string; snippets: string[] }>;
  availabilityNote: string;
}

export function callNearbySearch(payload: {
  query: string;
  category: 'hospital' | 'blood_bank' | 'doctor' | 'diagnostic';
  latitude: number;
  longitude: number;
}) {
  return postJson<NearbySearchResponse>('/api/ai/nearby-search', payload);
}

export interface VoiceAssistantResponse {
  reply: string;
  actions: VoiceAction[];
}

export function callVoiceAssistant(payload: {
  transcript: string;
  language: LanguageCode;
  currentPage: string;
  handsFreeMode?: boolean;
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
}) {
  return postJson<VoiceAssistantResponse>('/api/ai/voice-assistant', payload);
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}
