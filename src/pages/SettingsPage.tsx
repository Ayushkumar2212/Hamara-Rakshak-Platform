import React, { useState } from 'react';
import { Accessibility, CheckCircle2, Info, Save, Smartphone, Volume2 } from 'lucide-react';
import { LanguagePicker } from '../components/LanguagePicker';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { useApp } from '../context/AppContext';
import { DEFAULT_SPEECH_PITCH, speakText } from '../lib/speech';
import type { BloodGroup, LanguageCode } from '../types/healthcare';

const BLOOD_GROUPS: Array<BloodGroup | ''> = ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const READINESS_ITEMS = [
  {
    group: 'Live & Working',
    icon: 'live' as const,
    items: [
      'Google Sign-In & UID-isolated Firestore persistence (users, vitals, contacts, family, locker metadata, bookings, SOS logs, notifications)',
      'Gemini AI Doctor (multi-turn Hindi / English / Hinglish text & browser voice)',
      'AI Medical Scanner (JPG / PNG / WebP / PDF structured multimodal extraction)',
      'AI Skin Analyzer (camera capture & photo upload triage)',
      'HAMARA RAKSHAK AI Universal Voice Navigator (Gemini structured function calling + confirmation gates)',
      'Live nearby facility search via Gemini Google Maps grounding with real place links',
      'Browser GPS lock, 30-second Emergency SOS countdown, audio cues, and direct 108/112 tel:/sms: links',
    ],
  },
  {
    group: 'Demo / Sample Data',
    icon: 'demo' as const,
    items: [
      'Hospital Finder baseline directory (ICU/bed counts are not live; always verify by phone)',
      'Blood Bank Finder sample centres and illustrative stock notes',
      'Doctor Finder sample specialist directory & draft appointment requests',
      'Diagnostic Test Finder illustrative price comparison table',
      'Healthcare Map relative radar pins (click Live Maps Search for real Google Maps places)',
      'Hackathon Demo Login sandbox (strictly isolated local session with simulated emergency alerts)',
    ],
  },
  {
    group: 'Requires External Credentials or Native Android',
    icon: 'native' as const,
    items: [
      'Silent background carrier SMS / automated emergency phone calls (browser security prohibits silent dispatch)',
      'Always-on background accelerometer shake detection when screen is locked (requires native Android foreground service)',
      'Binary file hosting for encrypted PDFs/scans beyond metadata (requires Cloud Storage / signed URLs)',
      'Real-time hospital ICU bed and blood bank inventory feeds (requires partner/government APIs)',
    ],
  },
];

export function SettingsPage() {
  const { profile, updateProfile, accessibility, updateAccessibility, showToast, user, isDemoMode } = useApp();

  const [displayName, setDisplayName] = useState(profile.displayName);
  const [phone, setPhone] = useState(profile.phone);
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | ''>(profile.bloodGroup);
  const [age, setAge] = useState(profile.age);
  const [allergies, setAllergies] = useState(profile.allergies);
  const [emergencyNote, setEmergencyNote] = useState(profile.emergencyNote);
  const [preferredLanguage, setPreferredLanguage] = useState<LanguageCode>(profile.preferredLanguage);
  const [shakeEnabled, setShakeEnabled] = useState(profile.shakeEnabled);
  const [autoSpeak, setAutoSpeak] = useState(profile.autoSpeak);
  const [speechRate, setSpeechRate] = useState(profile.speechRate || 1.0);
  const [speechPitch, setSpeechPitch] = useState(profile.speechPitch ?? DEFAULT_SPEECH_PITCH);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        displayName,
        phone,
        bloodGroup,
        age,
        allergies,
        emergencyNote,
        preferredLanguage,
        shakeEnabled,
        autoSpeak,
        speechRate,
        speechPitch,
      });
      showToast('Settings and Medical ID saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#161112]">
          Settings &amp; Platform Readiness
        </h1>
        <p className="text-sm text-[#5a5052] mt-1">
          Configure language, HAMARA RAKSHAK AI voice preferences, Emergency SOS defaults, and your personal medical ID.{' '}
          {isDemoMode
            ? 'Changes stay inside the isolated Hackathon Demo sandbox.'
            : user
              ? 'Synced securely to Firestore.'
              : 'Stored in browser local storage while in preview mode.'}
        </p>
      </div>

      <form onSubmit={handleSave} className="liquid-glass rounded-[28px] p-6 sm:p-8 space-y-6">
        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold text-[#161112]">Personal Medical ID</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="text-xs text-[#5a5052] space-y-1">
              <span>Full Name</span>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
              />
            </label>
            <label className="text-xs text-[#5a5052] space-y-1">
              <span>Phone Number</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
              />
            </label>
            <label className="text-xs text-[#5a5052] space-y-1">
              <span>Blood Group</span>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value as BloodGroup | '')}
                className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg || 'unset'} value={bg}>{bg || 'Not specified'}</option>
                ))}
              </select>
            </label>
            <label className="text-xs text-[#5a5052] space-y-1">
              <span>Age</span>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm font-mono"
              />
            </label>
          </div>
          <label className="block text-xs text-[#5a5052] space-y-1">
            <span>Allergies</span>
            <input
              type="text"
              value={allergies}
              onChange={(e) => setAllergies(e.target.value)}
              placeholder="e.g. Penicillin, Peanuts"
              className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
            />
          </label>
          <label className="block text-xs text-[#5a5052] space-y-1">
            <span>Emergency Note for Responders</span>
            <textarea
              rows={2}
              value={emergencyNote}
              onChange={(e) => setEmergencyNote(e.target.value)}
              placeholder="Important medications, implants, or medical conditions..."
              className="w-full p-3 rounded-xl border border-black/[0.12] bg-white text-sm"
            />
          </label>
        </div>

        <div className="space-y-4 pt-4 border-t border-black/[0.06]">
          <h2 className="font-display text-xl font-bold text-[#161112]">HAMARA RAKSHAK AI &amp; Voice</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="text-xs text-[#5a5052] space-y-1 sm:col-span-3">
              <span>Preferred Language (All Bihar &amp; Indian Languages)</span>
              <LanguagePicker
                value={preferredLanguage}
                onChange={(code) => setPreferredLanguage(code)}
                className="w-full h-10"
              />
            </div>
            <label className="text-xs text-[#5a5052] space-y-1">
              <span>Voice Pitch ({speechPitch.toFixed(2)}× · High default)</span>
              <input
                type="range"
                min="0.9"
                max="1.7"
                step="0.05"
                value={speechPitch}
                onChange={(e) => setSpeechPitch(Number(e.target.value))}
                className="w-full accent-[#b91c1c] mt-2"
              />
            </label>
            <label className="text-xs text-[#5a5052] space-y-1">
              <span>Speech Rate ({speechRate.toFixed(1)}×)</span>
              <input
                type="range"
                min="0.7"
                max="1.5"
                step="0.1"
                value={speechRate}
                onChange={(e) => setSpeechRate(Number(e.target.value))}
                className="w-full accent-[#b91c1c] mt-2"
              />
            </label>
            <div className="flex items-end">
              <button
                type="button"
                onClick={() =>
                  speakText(
                    preferredLanguage === 'hi' || preferredLanguage === 'bho' || preferredLanguage === 'mai' || preferredLanguage === 'mag'
                      ? 'नमस्ते! मैं हमारा रक्षक AI हूं। यह आपकी हाई पिच आवाज़ का परीक्षण है।'
                      : 'Namaste! Main HAMARA RAKSHAK AI hoon. Yeh high pitch voice test hai.',
                    preferredLanguage,
                    speechRate,
                    undefined,
                    undefined,
                    speechPitch,
                  )
                }
                className="btn-glossy-white w-full h-10 rounded-xl text-xs"
              >
                <Volume2 className="w-4 h-4 text-[#b91c1c]" />
                Test Voice
              </button>
            </div>
          </div>
          <label className="flex items-center gap-2.5 text-sm text-[#3c3434]">
            <input
              type="checkbox"
              checked={autoSpeak}
              onChange={(e) => setAutoSpeak(e.target.checked)}
              className="accent-[#b91c1c]"
            />
            Speak AI Doctor and HAMARA RAKSHAK AI replies aloud automatically
          </label>
          <label className="flex items-center gap-2.5 text-sm text-[#3c3434]">
            <input
              type="checkbox"
              checked={shakeEnabled}
              onChange={(e) => setShakeEnabled(e.target.checked)}
              className="accent-[#b91c1c]"
            />
            Allow Shake-to-SOS motion detection on supported devices
          </label>
        </div>

        <button type="submit" disabled={saving} className="btn-glossy-red px-6 py-3 rounded-xl text-sm">
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Preferences'}
        </button>
      </form>

      {/* Hands-Free Accessibility Mode & Installable PWA */}
      <div className="liquid-glass rounded-[28px] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Accessibility className="w-5 h-5 text-[#b91c1c] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="font-display text-xl font-bold text-[#161112]">
                Hands-Free Accessibility Mode
              </h2>
              <p className="text-xs text-[#5a5052] mt-0.5">
                Designed for blind, visually impaired, elderly, and limited-mobility users with spoken guidance, high contrast, and large text.
              </p>
            </div>
          </div>
          <PWAInstallButton />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            {
              key: 'handsFreeMode' as const,
              title: 'Hands-Free Accessibility Mode',
              desc: 'Spoken screen descriptions, auto-listen follow-ups, and dedicated Speak button.',
            },
            {
              key: 'highContrast' as const,
              title: 'High-Contrast Mode',
              desc: 'Stronger borders, pure white/black surfaces, and enhanced WCAG contrast.',
            },
            {
              key: 'largeText' as const,
              title: 'Large Text Mode',
              desc: 'Increases base reading scale across all cards, menus, and buttons.',
            },
            {
              key: 'reducedMotion' as const,
              title: 'Reduced Motion Mode',
              desc: 'Disables continuous floating, pulse, and 3D flame animations.',
            },
          ].map((opt) => (
            <label
              key={opt.key}
              className="flex items-start gap-3 p-4 rounded-2xl border border-black/[0.08] bg-white cursor-pointer hover:border-red-200 transition-colors"
            >
              <input
                type="checkbox"
                checked={accessibility[opt.key]}
                onChange={(e) => {
                  const checked = e.target.checked;
                  updateAccessibility({ [opt.key]: checked });
                  if (opt.key === 'handsFreeMode' && checked) {
                    updateProfile({ autoSpeak: true });
                  }
                  showToast(`${opt.title} ${checked ? 'enabled' : 'disabled'}.`);
                }}
                className="accent-[#b91c1c] mt-1 shrink-0 w-4 h-4"
              />
              <span className="min-w-0">
                <span className="text-sm font-semibold text-[#161112] block">{opt.title}</span>
                <span className="text-xs text-[#5a5052] block mt-0.5 leading-relaxed">{opt.desc}</span>
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Transparent Capability & Deployment Readiness Matrix */}
      <div className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#161112]">
          Feature Readiness Transparency
        </h2>
        <div className="grid grid-cols-1 gap-4">
          {READINESS_ITEMS.map((section) => (
            <div key={section.group} className="liquid-glass-subtle rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#161112]">
                {section.icon === 'live' ? (
                  <CheckCircle2 className="w-4 h-4 text-[#b91c1c]" />
                ) : section.icon === 'demo' ? (
                  <Info className="w-4 h-4 text-[#8f1622]" />
                ) : (
                  <Smartphone className="w-4 h-4 text-[#5a5052]" />
                )}
                <span>{section.group}</span>
              </div>
              <ul className="list-disc pl-5 text-xs text-[#5a5052] space-y-1.5 leading-relaxed">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
