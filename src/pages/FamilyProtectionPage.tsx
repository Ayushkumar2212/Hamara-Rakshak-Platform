import React, { useState } from 'react';
import { Copy, Phone, Plus, Trash2, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { BloodGroup } from '../types/healthcare';

const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export function FamilyProtectionPage() {
  const {
    familyMembers,
    addFamilyMember,
    toggleFamilyLocationSharing,
    removeFamilyMember,
    contacts,
    addContact,
    removeContact,
    profile,
    showToast,
  } = useApp();

  // Family form
  const [fName, setFName] = useState('');
  const [fRelation, setFRelation] = useState('Parent');
  const [fAge, setFAge] = useState('');
  const [fBlood, setFBlood] = useState<BloodGroup>('O+');
  const [fCond, setFCond] = useState('');
  const [fPhone, setFPhone] = useState('');

  // Contact form
  const [cName, setCName] = useState('');
  const [cRelation, setCRelation] = useState('Family');
  const [cPhone, setCPhone] = useState('');
  const [cConsent, setCConsent] = useState(true);

  const handleAddFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fName.trim()) return;
    await addFamilyMember({
      name: fName.trim(),
      relation: fRelation.trim(),
      age: fAge.trim(),
      bloodGroup: fBlood,
      conditions: fCond.trim() || 'None listed',
      emergencyPhone: fPhone.trim(),
      locationSharingEnabled: false,
    });
    setFName('');
    setFAge('');
    setFCond('');
    setFPhone('');
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim() || !cPhone.trim()) return;
    await addContact({
      name: cName.trim(),
      relation: cRelation.trim(),
      phone: cPhone.trim(),
      email: '',
      isPrimary: contacts.length === 0,
      shareLocationConsent: cConsent,
    });
    setCName('');
    setCPhone('');
  };

  const copyEmergencyCard = () => {
    const summary = `HAMARA RAKSHAK Emergency Card\nName: ${profile.displayName}\nBlood Group: ${
      profile.bloodGroup || 'Unknown'
    }\nAllergies: ${profile.allergies || 'None'}\nContacts: ${contacts
      .map((c) => `${c.name} (${c.phone})`)
      .join(', ')}`;
    navigator.clipboard?.writeText(summary);
    showToast('Emergency medical card copied to clipboard.');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#161212]">
            Family Protection
          </h1>
          <p className="text-sm text-[#5c5353] mt-1 max-w-[66ch]">
            Manage loved ones' medical quick-profiles, trusted SOS contacts, and explicit consent toggles for location sharing.
          </p>
        </div>
        <button type="button" onClick={copyEmergencyCard} className="btn-glossy-white px-4 py-2.5 rounded-xl text-xs shrink-0">
          <Copy className="w-4 h-4" />
          Copy Emergency Card
        </button>
      </div>

      {/* Trusted Emergency Contacts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 liquid-glass-subtle rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#161212]">
            Trusted Emergency Contacts ({contacts.length})
          </h2>
          {contacts.length === 0 ? (
            <p className="text-sm text-[#756b6b]">No emergency contacts added yet.</p>
          ) : (
            <div className="space-y-3">
              {contacts.map((c) => (
                <div key={c.id} className="p-4 rounded-xl bg-white border border-black/[0.06] flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#161212] truncate">
                      {c.name} {c.isPrimary ? '· Primary' : ''}
                    </div>
                    <div className="text-xs text-[#5c5353]">
                      {c.relation} · <span className="font-mono tabular-nums">{c.phone}</span> · Location consent: {c.shareLocationConsent ? 'Granted' : 'Off'}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={`tel:${c.phone.replace(/\s+/g, '')}`}
                      className="p-2 rounded-lg hover:bg-black/[0.05] text-[#991b1b]"
                      aria-label={`Call ${c.name}`}
                    >
                      <Phone className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => removeContact(c.id)}
                      className="p-2 rounded-lg hover:bg-red-50 text-[#756b6b] hover:text-[#b91c1c]"
                      aria-label={`Remove ${c.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleAddContact} className="lg:col-span-5 liquid-glass rounded-2xl p-6 space-y-3.5">
          <h3 className="font-display text-lg font-semibold text-[#161212]">Add Emergency Contact</h3>
          <input
            type="text"
            required
            value={cName}
            onChange={(e) => setCName(e.target.value)}
            placeholder="Contact full name"
            className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={cRelation}
              onChange={(e) => setCRelation(e.target.value)}
              placeholder="Relation"
              className="h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
            />
            <input
              type="tel"
              required
              value={cPhone}
              onChange={(e) => setCPhone(e.target.value)}
              placeholder="Phone number"
              className="h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
            />
          </div>
          <label className="flex items-center gap-2.5 text-xs text-[#3c3434]">
            <input
              type="checkbox"
              checked={cConsent}
              onChange={(e) => setCConsent(e.target.checked)}
              className="accent-[#b91c1c]"
            />
            Allow preparing my GPS link in SOS SMS drafts for this contact
          </label>
          <button type="submit" className="btn-glossy-red w-full py-2.5 rounded-xl text-sm">
            <Plus className="w-4 h-4" />
            Save Contact
          </button>
        </form>
      </div>

      {/* Family Profiles */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#b91c1c]" />
            <h2 className="font-display text-xl font-semibold text-[#161212]">Family Health Profiles</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {familyMembers.map((m) => (
              <div key={m.id} className="liquid-glass-subtle rounded-2xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#161212]">{m.name}</h3>
                    <div className="text-xs text-[#756b6b]">
                      {m.relation} · Age {m.age || '--'} · <span className="font-mono font-semibold text-[#991b1b]">{m.bloodGroup}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFamilyMember(m.id)}
                    className="p-1.5 rounded-lg text-[#756b6b] hover:text-[#b91c1c] hover:bg-red-50"
                    aria-label={`Remove ${m.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="text-xs text-[#5c5353]">Notes: {m.conditions}</div>
                <div className="pt-2 border-t border-black/[0.06] flex items-center justify-between gap-2">
                  <span className="text-xs text-[#5c5353]">Location sharing consent</span>
                  <button
                    type="button"
                    onClick={() => toggleFamilyLocationSharing(m.id, !m.locationSharingEnabled)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium ${
                      m.locationSharingEnabled
                        ? 'bg-[#b91c1c] text-white'
                        : 'bg-black/[0.06] text-[#3c3434]'
                    }`}
                  >
                    {m.locationSharingEnabled ? 'Enabled' : 'Paused'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleAddFamily} className="lg:col-span-5 liquid-glass rounded-2xl p-6 space-y-3.5 h-fit">
          <h3 className="font-display text-lg font-semibold text-[#161212]">Add Family Profile</h3>
          <input
            type="text"
            required
            value={fName}
            onChange={(e) => setFName(e.target.value)}
            placeholder="Full name"
            className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
          />
          <div className="grid grid-cols-3 gap-2.5">
            <input
              type="text"
              value={fRelation}
              onChange={(e) => setFRelation(e.target.value)}
              placeholder="Relation"
              className="h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
            />
            <input
              type="number"
              value={fAge}
              onChange={(e) => setFAge(e.target.value)}
              placeholder="Age"
              className="h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm font-mono"
            />
            <select
              value={fBlood}
              onChange={(e) => setFBlood(e.target.value as BloodGroup)}
              className="h-10 px-2 rounded-xl border border-black/[0.12] bg-white text-sm"
            >
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
          </div>
          <input
            type="text"
            value={fCond}
            onChange={(e) => setFCond(e.target.value)}
            placeholder="Known conditions or allergies"
            className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
          />
          <input
            type="tel"
            value={fPhone}
            onChange={(e) => setFPhone(e.target.value)}
            placeholder="Phone number"
            className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
          />
          <button type="submit" className="btn-glossy-white w-full py-2.5 rounded-xl text-sm">
            Save Family Member
          </button>
        </form>
      </div>
    </div>
  );
}
