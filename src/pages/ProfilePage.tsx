import React, { useState } from 'react';
import {
  Activity,
  Cloud,
  FileText,
  FlaskConical,
  HeartPulse,
  LogIn,
  LogOut,
  Phone,
  Save,
  ShieldAlert,
  Trash2,
  UserRound,
  Users,
} from 'lucide-react';
import { LanguagePicker } from '../components/LanguagePicker';
import { useApp } from '../context/AppContext';
import { getUI } from '../lib/i18n';
import type { BloodGroup, LanguageCode } from '../types/healthcare';

const BLOOD_GROUPS: Array<BloodGroup | ''> = ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

type SavedTab = 'vitals' | 'contacts' | 'docs' | 'requests';

export function ProfilePage() {
  const {
    user,
    isDemoMode,
    signInWithGoogle,
    logout,
    authError,
    profile,
    updateProfile,
    vitals,
    removeVital,
    contacts,
    removeContact,
    familyMembers,
    removeFamilyMember,
    documents,
    removeDocument,
    bookings,
    sosEvents,
    setRoute,
    showToast,
  } = useApp();

  const lang = profile.preferredLanguage;
  const ui = getUI(lang);

  const [displayName, setDisplayName] = useState(profile.displayName);
  const [phone, setPhone] = useState(profile.phone);
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | ''>(profile.bloodGroup);
  const [age, setAge] = useState(profile.age);
  const [allergies, setAllergies] = useState(profile.allergies);
  const [emergencyNote, setEmergencyNote] = useState(profile.emergencyNote);
  const [preferredLanguage, setPreferredLanguage] = useState<LanguageCode>(profile.preferredLanguage);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<SavedTab>('vitals');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        displayName: displayName.trim() || profile.displayName,
        phone: phone.trim(),
        bloodGroup,
        age: age.trim(),
        allergies: allergies.trim(),
        emergencyNote: emergencyNote.trim(),
        preferredLanguage,
      });
      showToast(user ? 'Profile saved & synced to cloud.' : 'Profile saved locally.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#161112]">
          {ui.profileTitle}
        </h1>
        <p className="text-sm text-[#5a5052] mt-1">{ui.profileSubtitle}</p>
      </div>

      {/* Account & Cloud Sync Card */}
      <div className="liquid-glass rounded-[28px] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4 min-w-0">
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || 'Profile'}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover border border-black/[0.08] shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-red-50 text-[#b91c1c] border border-red-100 flex items-center justify-center shrink-0">
              <UserRound className="w-7 h-7" />
            </div>
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl font-bold text-[#161112] truncate">
                {user ? user.displayName || profile.displayName : profile.displayName}
              </h2>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  isDemoMode
                    ? 'bg-amber-50 text-amber-800 border border-amber-200'
                    : user
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-black/[0.05] text-[#5a5052]'
                }`}
              >
                {isDemoMode ? (
                  <>
                    <FlaskConical className="w-3 h-3" /> Demo Sandbox
                  </>
                ) : user ? (
                  <>
                    <Cloud className="w-3 h-3" /> {ui.cloudSynced}
                  </>
                ) : (
                  ui.localPreview
                )}
              </span>
            </div>
            <p className="text-xs text-[#5a5052] mt-1 truncate">
              {user
                ? `${user.email} · ${ui.bloodGroup}: ${profile.bloodGroup || ui.notSet}`
                : ui.signInToSync}
            </p>
            {authError && (
              <p className="text-xs text-[#b91c1c] mt-2">{authError}</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={logout}
              className="btn-glossy-white px-4 py-2.5 rounded-xl text-sm"
            >
              <LogOut className="w-4 h-4" />
              {ui.signOut}
            </button>
          ) : (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="btn-glossy-red px-5 py-2.5 rounded-xl text-sm"
            >
              <LogIn className="w-4 h-4" />
              {ui.continueGoogle}
            </button>
          )}
        </div>
      </div>

      {/* Personal & Medical Profile Form */}
      <form onSubmit={handleSave} className="liquid-glass rounded-[28px] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#161112]">
            {ui.personalMedicalId}
          </h2>
          <span className="text-xs text-[#756b6b]">
            {user ? 'Auto-saved to your Google account (Firestore)' : 'Saved on this device'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <label className="text-xs text-[#5a5052] space-y-1">
            <span>{ui.fullName}</span>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
            />
          </label>
          <label className="text-xs text-[#5a5052] space-y-1">
            <span>{ui.phoneNumber}</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 ..."
              className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
            />
          </label>
          <label className="text-xs text-[#5a5052] space-y-1">
            <span>{ui.bloodGroup}</span>
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value as BloodGroup | '')}
              className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
            >
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg || 'unset'} value={bg}>{bg || ui.notSet}</option>
              ))}
            </select>
          </label>
          <label className="text-xs text-[#5a5052] space-y-1">
            <span>{ui.age}</span>
            <input
              type="number"
              min={0}
              max={130}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="e.g. 28"
              className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm font-mono"
            />
          </label>
          <div className="text-xs text-[#5a5052] space-y-1 sm:col-span-2">
            <span>{ui.preferredLanguage}</span>
            <LanguagePicker
              value={preferredLanguage}
              onChange={(code) => {
                setPreferredLanguage(code);
                void updateProfile({ preferredLanguage: code });
              }}
              className="w-full"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="text-xs text-[#5a5052] space-y-1">
            <span>{ui.allergies}</span>
            <input
              type="text"
              value={allergies}
              onChange={(e) => setAllergies(e.target.value)}
              placeholder="e.g. Penicillin, Dust"
              className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
            />
          </label>
          <label className="text-xs text-[#5a5052] space-y-1">
            <span>{ui.emergencyNote}</span>
            <input
              type="text"
              value={emergencyNote}
              onChange={(e) => setEmergencyNote(e.target.value)}
              placeholder="Important medicines or conditions..."
              className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
            />
          </label>
        </div>

        <button type="submit" disabled={saving} className="btn-glossy-red px-6 py-2.5 rounded-xl text-sm">
          <Save className="w-4 h-4" />
          {saving ? ui.saving : ui.saveProfile}
        </button>
      </form>

      {/* Everything Saved Summary */}
      <div className="liquid-glass rounded-[28px] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-[#161112]">
            {ui.savedDataTitle}
          </h2>
          <div className="grid grid-cols-2 sm:flex gap-2">
            {(
              [
                { id: 'vitals', label: `${ui.savedVitalsTab} (${vitals.length})`, icon: HeartPulse },
                { id: 'contacts', label: `${ui.savedContactsTab} (${contacts.length + familyMembers.length})`, icon: Users },
                { id: 'docs', label: `${ui.savedDocsTab} (${documents.length})`, icon: FileText },
                { id: 'requests', label: `${ui.savedRequestsTab} (${bookings.length + sosEvents.length})`, icon: ShieldAlert },
              ] as Array<{ id: SavedTab; label: string; icon: React.ComponentType<{ className?: string }> }>
            ).map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#b91c1c] text-white'
                      : 'bg-black/[0.045] text-[#4a4142] hover:bg-red-50 hover:text-[#8f1622]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {tab === 'vitals' && (
          <div className="space-y-3">
            {vitals.length === 0 ? (
              <div className="p-6 rounded-2xl bg-black/[0.025] border border-dashed border-black/[0.12] text-center space-y-3">
                <Activity className="w-6 h-6 text-[#b91c1c] mx-auto" />
                <p className="text-sm text-[#5a5052]">{ui.noVitalsYet}</p>
                <button
                  type="button"
                  onClick={() => setRoute('dashboard')}
                  className="btn-glossy-red px-4 py-2 rounded-xl text-xs"
                >
                  {ui.logVitals}
                </button>
              </div>
            ) : (
              <div className="divide-y divide-black/[0.06]">
                {[...vitals].reverse().map((v) => (
                  <div key={v.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="text-sm font-semibold text-[#161112] font-mono tabular-nums">
                        HR {v.heartRate} bpm · SpO2 {v.spo2}% · BP {v.systolic}/{v.diastolic} mmHg
                        {v.glucose > 0 ? ` · Glucose ${v.glucose}` : ''}
                      </div>
                      <div className="text-xs text-[#756b6b]">
                        {new Date(v.recordedAt).toLocaleString()} {v.note ? `· ${v.note}` : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void removeVital(v.id)}
                      className="p-2 rounded-lg text-[#756b6b] hover:text-[#b91c1c] hover:bg-red-50"
                      aria-label={ui.delete}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'contacts' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[#756b6b] uppercase tracking-wide">
                Emergency Contacts ({contacts.length})
              </div>
              {contacts.length === 0 ? (
                <p className="text-xs text-[#756b6b]">No contacts saved yet.</p>
              ) : (
                contacts.map((c) => (
                  <div key={c.id} className="p-3.5 rounded-2xl border border-black/[0.08] bg-white flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#161112] truncate">{c.name}</div>
                      <div className="text-xs text-[#5a5052] flex items-center gap-1">
                        <Phone className="w-3 h-3" /> {c.phone} · {c.relation}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void removeContact(c.id)}
                      className="p-1.5 rounded-lg text-[#756b6b] hover:text-[#b91c1c]"
                      aria-label={ui.delete}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[#756b6b] uppercase tracking-wide">
                Family Profiles ({familyMembers.length})
              </div>
              {familyMembers.length === 0 ? (
                <p className="text-xs text-[#756b6b]">No family profiles saved yet.</p>
              ) : (
                familyMembers.map((m) => (
                  <div key={m.id} className="p-3.5 rounded-2xl border border-black/[0.08] bg-white flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#161112] truncate">{m.name}</div>
                      <div className="text-xs text-[#5a5052]">
                        {m.relation} · {m.bloodGroup} {m.age ? `· ${m.age}y` : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void removeFamilyMember(m.id)}
                      className="p-1.5 rounded-lg text-[#756b6b] hover:text-[#b91c1c]"
                      aria-label={ui.delete}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'docs' && (
          <div className="space-y-2.5">
            {documents.length === 0 ? (
              <div className="p-6 rounded-2xl bg-black/[0.025] border border-dashed border-black/[0.12] text-center space-y-3">
                <p className="text-sm text-[#5a5052]">No medical documents saved in Health Locker yet.</p>
                <button
                  type="button"
                  onClick={() => setRoute('health-locker')}
                  className="btn-glossy-white px-4 py-2 rounded-xl text-xs"
                >
                  Open Health Locker
                </button>
              </div>
            ) : (
              documents.map((d) => (
                <div key={d.id} className="p-3.5 rounded-2xl border border-black/[0.08] bg-white flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#161112] truncate">{d.title}</div>
                    <div className="text-xs text-[#756b6b]">{d.category} · {d.fileName}</div>
                    {d.aiSummary && <p className="text-xs text-[#5a5052] mt-1 line-clamp-2">{d.aiSummary}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => void removeDocument(d.id)}
                    className="p-1.5 rounded-lg text-[#756b6b] hover:text-[#b91c1c]"
                    aria-label={ui.delete}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'requests' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#756b6b] uppercase tracking-wide">
                Booking Requests ({bookings.length})
              </div>
              {bookings.length === 0 ? (
                <p className="text-xs text-[#756b6b]">No requests saved yet.</p>
              ) : (
                bookings.map((b) => (
                  <div key={b.id} className="p-3.5 rounded-2xl border border-black/[0.08] bg-white">
                    <div className="text-sm font-semibold text-[#161112]">{b.targetName}</div>
                    <div className="text-xs text-[#5a5052]">{b.kind} · {b.preferredDate || 'Flexible'} · {b.status}</div>
                  </div>
                ))
              )}
            </div>
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#756b6b] uppercase tracking-wide">
                SOS History ({sosEvents.length})
              </div>
              {sosEvents.length === 0 ? (
                <p className="text-xs text-[#756b6b]">No SOS events logged yet.</p>
              ) : (
                sosEvents.map((s) => (
                  <div key={s.id} className="p-3.5 rounded-2xl border border-black/[0.08] bg-white">
                    <div className="text-sm font-semibold text-[#161112] capitalize">{s.triggerSource} · {s.status}</div>
                    <div className="text-xs text-[#5a5052]">{new Date(s.createdAt).toLocaleString()}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
