import { useEffect, useState } from 'react';
import { Calendar, Search, Stethoscope } from 'lucide-react';
import { SAMPLE_DOCTORS } from '../data/directory';
import { useApp } from '../context/AppContext';

const SPECIALTIES = [
  'ALL',
  'Cardiology',
  'General Medicine',
  'Dermatology',
  'Neurology',
  'Pediatrics',
  'Orthopedics',
];

export function DoctorFinderPage() {
  const { voiceFilters, clearVoiceFilters, addBooking, showToast } = useApp();
  const [specialty, setSpecialty] = useState('ALL');
  const [query, setQuery] = useState('');
  const [bookingDocId, setBookingDocId] = useState<string | null>(null);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [mode, setMode] = useState('Video Consultation');

  useEffect(() => {
    if (voiceFilters.doctorSpecialty || voiceFilters.doctorQuery !== undefined) {
      if (voiceFilters.doctorSpecialty && SPECIALTIES.includes(voiceFilters.doctorSpecialty)) {
        setSpecialty(voiceFilters.doctorSpecialty);
      }
      if (voiceFilters.doctorQuery !== undefined) setQuery(voiceFilters.doctorQuery);
      clearVoiceFilters();
    }
  }, [voiceFilters.doctorSpecialty, voiceFilters.doctorQuery, clearVoiceFilters]);

  const filtered = SAMPLE_DOCTORS.filter((d) => {
    if (specialty !== 'ALL' && d.specialty.toLowerCase() !== specialty.toLowerCase()) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      d.name.toLowerCase().includes(q) ||
      d.specialty.toLowerCase().includes(q) ||
      d.clinic.toLowerCase().includes(q)
    );
  });

  const handleBook = async (name: string, spec: string, nextSlot: string) => {
    await addBooking({
      kind: 'doctor',
      targetName: name,
      detail: `${spec} · ${mode}`,
      preferredDate: date,
      slot: nextSlot,
      status: 'requested',
      source: 'demo-directory',
      createdAt: new Date().toISOString(),
    });
    setBookingDocId(null);
    showToast(`Draft appointment logged for ${name}.`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#161212]">
          Doctor Finder
        </h1>
        <p className="text-sm text-[#5c5353] mt-1 max-w-[64ch]">
          Browse specialist profiles (sample preview directory) and draft appointment requests into your account history.
        </p>
      </div>

      <div className="liquid-glass rounded-2xl p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#756b6b] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search doctor name, clinic, or specialty..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-black/[0.12] bg-white text-sm focus:outline-none focus:border-[#b91c1c]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SPECIALTIES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpecialty(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                specialty === s ? 'bg-[#b91c1c] text-white' : 'bg-black/[0.04] text-[#3c3434] hover:bg-red-50'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((doc) => (
          <div key={doc.id} className="liquid-glass-subtle rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[#756b6b]">
                <span className="inline-flex items-center gap-1 text-[#991b1b] font-medium">
                  <Stethoscope className="w-3.5 h-3.5" />
                  {doc.specialty}
                </span>
                <span className="font-mono tabular-nums">{doc.experienceYears} yrs</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-[#161212]">{doc.name}</h3>
              <div className="text-xs text-[#5c5353]">
                {doc.qualification} · {doc.clinic}
              </div>
              <div className="text-xs text-[#756b6b]">
                Languages: {doc.languages.join(', ')} · {doc.mode}
              </div>
              <div className="text-sm font-mono font-semibold tabular-nums text-[#161212] pt-1">
                ₹{doc.consultationFeeInr} <span className="font-sans font-normal text-xs text-[#756b6b]">sample fee · {doc.nextSlot}</span>
              </div>
            </div>

            {bookingDocId === doc.id ? (
              <div className="pt-3 border-t border-black/[0.06] space-y-2.5">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black/[0.12] bg-white text-xs"
                />
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black/[0.12] bg-white text-xs"
                >
                  <option>Video Consultation</option>
                  <option>In-Person Clinic Visit</option>
                </select>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleBook(doc.name, doc.specialty, doc.nextSlot)}
                    className="btn-glossy-red flex-1 py-2 rounded-lg text-xs"
                  >
                    Confirm Request
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookingDocId(null)}
                    className="btn-glossy-white px-3 py-2 rounded-lg text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setBookingDocId(doc.id)}
                className="btn-glossy-red w-full py-2.5 rounded-xl text-xs"
              >
                <Calendar className="w-3.5 h-3.5" />
                Request Appointment
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
