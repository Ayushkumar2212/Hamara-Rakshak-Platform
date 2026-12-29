import { useEffect, useState } from 'react';
import {
  Building2,
  ExternalLink,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  Search,
} from 'lucide-react';
import { SAMPLE_HOSPITALS } from '../data/directory';
import { useApp } from '../context/AppContext';
import { callNearbySearch, type NearbySearchResponse } from '../lib/api';

export function HospitalFinderPage() {
  const { voiceFilters, clearVoiceFilters, addBooking, showToast } = useApp();
  const [query, setQuery] = useState('');
  const [icuOnly, setIcuOnly] = useState(false);
  const [liveResult, setLiveResult] = useState<NearbySearchResponse | null>(null);
  const [searchingLive, setSearchingLive] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [selectedHosp, setSelectedHosp] = useState<string | null>(null);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState('Emergency / ICU inquiry');

  useEffect(() => {
    if (voiceFilters.hospitalQuery !== undefined || voiceFilters.hospitalIcuOnly !== undefined) {
      if (voiceFilters.hospitalQuery !== undefined) setQuery(voiceFilters.hospitalQuery);
      if (voiceFilters.hospitalIcuOnly !== undefined) setIcuOnly(voiceFilters.hospitalIcuOnly);
      clearVoiceFilters();
    }
  }, [voiceFilters.hospitalQuery, voiceFilters.hospitalIcuOnly, clearVoiceFilters]);

  const filtered = SAMPLE_HOSPITALS.filter((h) => {
    if (icuOnly && !h.hasICU) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      h.name.toLowerCase().includes(q) ||
      h.area.toLowerCase().includes(q) ||
      h.specialties.some((s) => s.toLowerCase().includes(q))
    );
  });

  const searchRealNearby = () => {
    setLiveError(null);
    if (!('geolocation' in navigator)) {
      setLiveError('Browser geolocation unavailable. Use the Google Maps links directly.');
      return;
    }
    setSearchingLive(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const data = await callNearbySearch({
            query: query.trim() || (icuOnly ? 'emergency hospital with ICU' : 'hospital'),
            category: 'hospital',
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
          setLiveResult(data);
        } catch (err) {
          setLiveError(err instanceof Error ? err.message : 'Unable to fetch nearby hospitals.');
        } finally {
          setSearchingLive(false);
        }
      },
      (err) => {
        setSearchingLive(false);
        setLiveError(err.message || 'Location permission denied.');
      },
      { timeout: 10000 },
    );
  };

  const handleRequest = async (name: string, source: 'demo-directory' | 'live-maps') => {
    await addBooking({
      kind: 'hospital',
      targetName: name,
      detail: reason.trim() || 'Bed / admission inquiry',
      preferredDate: date,
      slot: 'Immediate callback requested',
      status: 'requested',
      source,
      createdAt: new Date().toISOString(),
    });
    setSelectedHosp(null);
    showToast(`Logged reservation request for ${name}. Call directly to confirm availability.`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#161212]">
          Hospital Finder
        </h1>
        <p className="text-sm text-[#5c5353] mt-1 max-w-[66ch]">
          Browse the clearly labeled sample hospital directory below, or trigger a live Google Maps search via Gemini using your GPS location. Live ICU and bed counts are never fabricated — always confirm by phone.
        </p>
      </div>

      {/* Controls */}
      <div className="liquid-glass rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#756b6b] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, specialty (Cardiology, Stroke)..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-black/[0.12] bg-white text-sm focus:outline-none focus:border-[#b91c1c]"
          />
        </div>
        <button
          type="button"
          onClick={() => setIcuOnly((v) => !v)}
          className={`px-4 h-10 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
            icuOnly ? 'bg-[#b91c1c] text-white' : 'btn-glossy-white'
          }`}
        >
          ICU Listed Only
        </button>
        <button
          type="button"
          onClick={searchRealNearby}
          disabled={searchingLive}
          className="btn-glossy-red px-4 h-10 rounded-xl text-xs whitespace-nowrap"
        >
          {searchingLive ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
          Search Real Nearby (GPS)
        </button>
      </div>

      {liveError && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-[#991b1b]">
          {liveError}
        </div>
      )}

      {/* Real Maps Grounded Results */}
      {liveResult && (
        <div className="liquid-glass rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <h2 className="font-display text-xl font-semibold text-[#161212]">
              Live Nearby Results (Google Maps Grounded)
            </h2>
            <span className="text-xs text-[#756b6b]">{liveResult.availabilityNote}</span>
          </div>
          <p className="text-xs text-[#5c5353] whitespace-pre-wrap leading-relaxed">{liveResult.summary}</p>
          {liveResult.places.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {liveResult.places.map((p) => (
                <div key={p.url} className="p-4 rounded-xl bg-white border border-black/[0.08] flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#161212] truncate">{p.name}</div>
                    {p.snippets[0] && (
                      <div className="text-xs text-[#5c5353] mt-1 line-clamp-2">{p.snippets[0]}</div>
                    )}
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-glossy-white px-3 py-1.5 rounded-lg text-xs"
                    >
                      Directions <ExternalLink className="w-3 h-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleRequest(p.name, 'live-maps')}
                      className="text-xs font-medium text-[#991b1b] hover:underline"
                    >
                      Log Inquiry
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Sample Baseline Directory */}
      <div className="space-y-3">
        <div className="text-xs text-[#756b6b]">
          Sample directory ({filtered.length} shown) · Demo listings only — call facility to verify live ICU and bed availability
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((h) => (
            <div key={h.id} className="liquid-glass-subtle rounded-2xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-[#756b6b]">
                    <Building2 className="w-3.5 h-3.5 text-[#b91c1c]" />
                    <span>{h.area}</span>
                    <span>·</span>
                    <span className="font-mono tabular-nums">~{h.distanceKm} km</span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#161212] mt-1">
                    {h.name}
                  </h3>
                </div>
                {h.hasICU && (
                  <span className="text-xs font-semibold text-[#991b1b] shrink-0">ICU Listed</span>
                )}
              </div>

              <div className="text-xs text-[#5c5353]">
                {h.specialties.join(' · ')}
              </div>
              <div className="text-xs text-[#756b6b]">{h.sampleBedsNote}</div>

              {selectedHosp === h.id ? (
                <div className="pt-3 border-t border-black/[0.06] space-y-2.5">
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-black/[0.12] bg-white text-xs"
                  />
                  <input
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Reason for reservation inquiry"
                    className="w-full px-3 py-2 rounded-lg border border-black/[0.12] bg-white text-xs"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleRequest(h.name, 'demo-directory')}
                      className="btn-glossy-red flex-1 py-2 rounded-lg text-xs"
                    >
                      Save Request Log
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedHosp(null)}
                      className="btn-glossy-white px-3 py-2 rounded-lg text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="pt-3 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${h.phone.replace(/\s+/g, '')}`}
                      className="btn-glossy-white px-3 py-1.5 rounded-lg text-xs"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Call
                    </a>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.name.replace('(Sample)', '') + ' hospital')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-glossy-white px-3 py-1.5 rounded-lg text-xs"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      Directions
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedHosp(h.id)}
                    className="btn-glossy-red px-3.5 py-1.5 rounded-lg text-xs"
                  >
                    Request Bed
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
