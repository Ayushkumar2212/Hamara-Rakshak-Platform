import React, { useEffect, useRef, useState } from 'react';
import { PhoneCall, ShieldAlert, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const MAX_SOS_CONTACTS = 5;

interface SlotDraft {
  name: string;
  phone: string;
  relation: string;
}

interface EmergencyContactsSetupModalProps {
  open: boolean;
  onClose: () => void;
}

export function EmergencyContactsSetupModal({ open, onClose }: EmergencyContactsSetupModalProps) {
  const { contacts, addContact, showToast, setRoute } = useApp();

  const remainingSlots = Math.max(0, MAX_SOS_CONTACTS - contacts.length);
  const [slots, setSlots] = useState<SlotDraft[]>(() =>
    Array.from({ length: MAX_SOS_CONTACTS }, (_, idx) => {
      const existing = contacts[idx];
      return {
        name: existing?.name || '',
        phone: existing?.phone || '',
        relation: existing?.relation || (idx === 0 ? 'Primary Family' : 'Trusted Contact'),
      };
    }),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const prevOpenRef = useRef(false);

  useEffect(() => {
    if (open && !prevOpenRef.current) {
      setError(null);
      setSlots(
        Array.from({ length: MAX_SOS_CONTACTS }, (_, idx) => {
          const existing = contacts[idx];
          return {
            name: existing?.name || '',
            phone: existing?.phone || '',
            relation: existing?.relation || (idx === 0 ? 'Primary Family' : 'Trusted Contact'),
          };
        }),
      );
    }
    prevOpenRef.current = open;
  }, [open, contacts]);

  if (!open) return null;

  const updateSlot = (idx: number, field: keyof SlotDraft, value: string) => {
    setSlots((prev) => prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s)));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const existingPhones = new Set(contacts.map((c) => c.phone.replace(/\s+/g, '')));
    const newEntries = slots
      .map((s, idx) => ({
        idx,
        name: s.name.trim() || `Emergency Contact ${idx + 1}`,
        phone: s.phone.trim(),
        relation: s.relation.trim() || 'Trusted Contact',
      }))
      .filter((entry) => entry.phone.length >= 3 && !existingPhones.has(entry.phone.replace(/\s+/g, '')));

    if (newEntries.length === 0 && contacts.length === 0) {
      setError('Kam se kam 1 emergency mobile number daalein (5 tak save kar sakte hain).');
      return;
    }

    const invalid = newEntries.find((entry) => entry.phone.replace(/[^\d+]/g, '').length < 6);
    if (invalid) {
      setError(`Contact ${invalid.idx + 1}: Kripya valid phone number daalein.`);
      return;
    }

    setSaving(true);
    try {
      for (const entry of newEntries.slice(0, remainingSlots)) {
        await addContact({
          name: entry.name.slice(0, 120),
          phone: entry.phone.slice(0, 32),
          relation: entry.relation.slice(0, 60),
          email: '',
          isPrimary: contacts.length === 0 && entry.idx === newEntries[0]?.idx,
          shareLocationConsent: true,
        });
      }
      try {
        sessionStorage.setItem('hr_sos_setup_skipped', '1');
      } catch {
        // ignore
      }
      const savedNow = Math.min(newEntries.length, remainingSlots);
      showToast(`${Math.min(MAX_SOS_CONTACTS, contacts.length + savedNow)} / 5 Emergency SOS numbers saved.`);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleSkip = () => {
    try {
      sessionStorage.setItem('hr_sos_setup_skipped', '1');
    } catch {
      // ignore
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Set up 5 Emergency SOS Numbers"
    >
      <form
        onSubmit={handleSave}
        className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-black/[0.08] p-6 sm:p-7 space-y-5 my-auto"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5 text-[#b91c1c]" />
            </div>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#161212] leading-snug">
                5 Emergency Numbers Setup
              </h2>
              <p className="text-xs text-[#5c5353] mt-1 leading-relaxed">
                Apne 5 bharosemand contacts ke number pehle se save karein. SOS click karne par <strong>1 minute ka siren</strong> bajega — agar cancel nahi hua, toh live location aur aapki profile details in sabhi numbers par alert ke liye turant ready ho jayengi.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSkip}
            className="p-1.5 rounded-lg text-[#756b6b] hover:bg-black/[0.05] shrink-0"
            aria-label="Close setup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#8f1622]">
            {error}
          </div>
        )}

        <div className="space-y-2.5 max-h-[50vh] overflow-y-auto pr-1">
          {slots.map((slot, idx) => {
            const isSaved = idx < contacts.length;
            return (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-3 rounded-2xl bg-[#fcfbfa] border border-black/[0.07] items-center"
              >
                <div className="sm:col-span-1 flex items-center justify-between sm:justify-center">
                  <span className="text-xs font-mono font-semibold text-[#b91c1c]">#{idx + 1}</span>
                  {isSaved && <span className="text-[10px] font-medium text-[#5c5353] sm:hidden">Saved</span>}
                </div>
                <input
                  type="text"
                  placeholder={idx === 0 ? 'Name (e.g. Papa / Maa)' : `Contact ${idx + 1} name`}
                  value={slot.name}
                  disabled={isSaved}
                  onChange={(e) => updateSlot(idx, 'name', e.target.value)}
                  className="sm:col-span-5 h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm disabled:opacity-70 focus:outline-none focus:border-[#b91c1c]"
                />
                <input
                  type="tel"
                  inputMode="tel"
                  placeholder="+91 98XXXXXXXX"
                  value={slot.phone}
                  disabled={isSaved}
                  onChange={(e) => updateSlot(idx, 'phone', e.target.value)}
                  className="sm:col-span-6 h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm font-mono tabular-nums disabled:opacity-70 focus:outline-none focus:border-[#b91c1c]"
                />
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-black/[0.06]">
          <button
            type="button"
            onClick={() => {
              handleSkip();
              setRoute('sos');
            }}
            className="text-xs font-medium text-[#8f1622] hover:underline inline-flex items-center gap-1"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            Manage on SOS Page
          </button>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleSkip}
              className="btn-glossy-white px-4 py-2.5 rounded-xl text-xs"
            >
              Skip for now
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-glossy-red px-5 py-2.5 rounded-xl text-xs"
            >
              {saving ? 'Saving...' : 'Save Emergency Numbers'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
