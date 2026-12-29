import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Droplets,
  ExternalLink,
  Loader2,
  LocateFixed,
  Navigation,
} from 'lucide-react';
import { SAMPLE_BLOOD_BANKS, SAMPLE_HOSPITALS } from '../data/directory';
import { callNearbySearch, type NearbySearchResponse } from '../lib/api';

type Layer = 'all' | 'hospital' | 'blood_bank';

interface PinItem {
  id: string;
  name: string;
  kind: 'hospital' | 'blood_bank';
  area: string;
  distanceKm: number;
  x: number;
  y: number;
  note: string;
}

export function HealthcareMapPage() {
  const [layer, setLayer] = useState<Layer>('all');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsNote, setGpsNote] = useState('Click Locate Me to center on your browser GPS coordinates.');
  const [selectedPin, setSelectedPin] = useState<PinItem | null>(null);
  const [liveData, setLiveData] = useState<NearbySearchResponse | null>(null);
  const [loadingLive, setLoadingLive] = useState(false);

  const locate = () => {
    if (!('geolocation' in navigator)) {
      setGpsNote('Geolocation is unavailable in this browser.');
      return;
    }
    setGpsNote('Fetching GPS position...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        });
        setGpsNote(`GPS centered at ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
      },
      (err) => setGpsNote(err.message || 'Location permission denied.'),
    );
  };

  useEffect(() => {
    locate();
  }, []);

  const pins = useMemo<PinItem[]>(() => {
    const hPins: PinItem[] = SAMPLE_HOSPITALS.map((h) => ({
      id: h.id,
      name: h.name,
      kind: 'hospital',
      area: h.area,
      distanceKm: h.distanceKm,
      x: 50 + h.lngOffset * 1250,
      y: 50 - h.latOffset * 1250,
      note: h.sampleBedsNote,
    }));
    const bPins: PinItem[] = SAMPLE_BLOOD_BANKS.map((b) => ({
      id: b.id,
      name: b.name,
      kind: 'blood_bank',
      area: b.area,
      distanceKm: b.distanceKm,
      x: 50 + b.lngOffset * 1250,
      y: 50 - b.latOffset * 1250,
      note: b.sampleStockNote,
    }));
    const combined = [...hPins, ...bPins];
    return layer === 'all' ? combined : combined.filter((p) => p.kind === layer);
  }, [layer]);

  const fetchRealFacilities = async () => {
    const targetCoords = coords || { lat: 28.6139, lng: 77.209 };
    setLoadingLive(true);
    try {
      const res = await callNearbySearch({
        query: layer === 'blood_bank' ? 'blood bank' : 'emergency hospital',
        category: layer === 'blood_bank' ? 'blood_bank' : 'hospital',
        latitude: targetCoords.lat,
        longitude: targetCoords.lng,
      });
      setLiveData(res);
    } catch (err) {
      setGpsNote(err instanceof Error ? err.message : 'Unable to fetch nearby facilities.');
    } finally {
      setLoadingLive(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#161212]">
            Interactive Healthcare Map
          </h1>
          <p className="text-sm text-[#5c5353] mt-1 max-w-[66ch]">
            Relative spatial radar plotting sample nearby medical pins around your GPS position. Click Live Maps Search to retrieve real Google Maps facilities and directions.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button type="button" onClick={locate} className="btn-glossy-white px-4 py-2 rounded-xl text-xs">
            <LocateFixed className="w-4 h-4 text-[#b91c1c]" />
            Locate Me
          </button>
          <button
            type="button"
            onClick={fetchRealFacilities}
            disabled={loadingLive}
            className="btn-glossy-red px-4 py-2 rounded-xl text-xs"
          >
            {loadingLive ? <Loader2 className="w-4 h-4 animate-spin" /> : <Navigation className="w-4 h-4" />}
            Live Maps Search
          </button>
        </div>
      </div>

      {/* Layer Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-black/[0.04] rounded-xl">
          {([
            ['all', 'All Facilities'],
            ['hospital', 'Hospitals'],
            ['blood_bank', 'Blood Banks'],
          ] as Array<[Layer, string]>).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setLayer(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                layer === id ? 'bg-white text-[#161212] shadow-sm' : 'text-[#5c5353]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="text-xs text-[#756b6b]">{gpsNote}</span>
      </div>

      {/* Interactive Radar Canvas + Side Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 relative rounded-3xl overflow-hidden border border-black/[0.08] bg-white min-h-[420px]">
          {/* Subtle coordinate grid rings */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <pattern id="medgrid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(22,18,18,0.045)" strokeWidth="0.3" />
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#medgrid)" />
            <circle cx="50" cy="50" r="14" fill="rgba(185,28,28,0.03)" stroke="rgba(185,28,28,0.16)" strokeWidth="0.35" strokeDasharray="1.5 1.5" />
            <circle cx="50" cy="50" r="28" fill="none" stroke="rgba(185,28,28,0.12)" strokeWidth="0.3" strokeDasharray="1.5 1.5" />
            <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(22,18,18,0.08)" strokeWidth="0.25" />
          </svg>

          {/* User GPS center marker */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none z-10"
            style={{ left: '50%', top: '50%' }}
          >
            <div className="w-4 h-4 rounded-full bg-[#b91c1c] ring-4 ring-red-200" />
            <span className="mt-1 text-[10px] font-semibold bg-white/95 px-2 py-0.5 rounded-full border border-black/[0.08] text-[#161212]">
              You
            </span>
          </div>

          {/* Interactive Facility Pins */}
          {pins.map((p) => {
            const active = selectedPin?.id === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPin(p)}
                style={{ left: `${Math.min(90, Math.max(10, p.x))}%`, top: `${Math.min(88, Math.max(12, p.y))}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 p-2 rounded-full border shadow-md transition-transform ${
                  active
                    ? 'scale-125 bg-[#161212] text-white border-white'
                    : p.kind === 'hospital'
                      ? 'bg-[#b91c1c] text-white border-white hover:scale-110'
                      : 'bg-white text-[#b91c1c] border-[#b91c1c] hover:scale-110'
                }`}
                title={p.name}
                aria-label={p.name}
              >
                {p.kind === 'hospital' ? (
                  <Building2 className="w-3.5 h-3.5" />
                ) : (
                  <Droplets className="w-3.5 h-3.5" />
                )}
              </button>
            );
          })}

          <div className="absolute bottom-3 left-3 text-[11px] bg-white/92 px-3 py-1 rounded-full border border-black/[0.08] text-[#5c5353]">
            Sample spatial layout · Not live street routing tiles
          </div>
        </div>

        {/* Selected Detail & Live Grounded Results */}
        <div className="lg:col-span-4 space-y-4">
          <div className="liquid-glass rounded-2xl p-5 space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#161212]">
              {selectedPin ? selectedPin.name : 'Select a Map Pin'}
            </h2>
            {selectedPin ? (
              <>
                <div className="text-xs text-[#756b6b]">
                  {selectedPin.kind === 'hospital' ? 'Hospital' : 'Blood Bank'} · {selectedPin.area} · ~{selectedPin.distanceKm} km
                </div>
                <p className="text-xs text-[#5c5353] leading-relaxed">{selectedPin.note}</p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedPin.name.replace('(Sample)', ''))}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-glossy-red w-full py-2.5 rounded-xl text-xs"
                >
                  Open Directions in Google Maps
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </>
            ) : (
              <p className="text-xs text-[#5c5353] leading-relaxed">
                Tap any red hospital marker or white blood-bank marker on the map to inspect details and launch real Google Maps directions.
              </p>
            )}
          </div>

          {liveData && (
            <div className="liquid-glass-subtle rounded-2xl p-5 space-y-3 max-h-[260px] overflow-y-auto">
              <div className="text-xs font-semibold text-[#161212]">Real Nearby (Google Maps)</div>
              {liveData.places.map((p) => (
                <a
                  key={p.url}
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block p-2.5 rounded-xl bg-white border border-black/[0.06] hover:border-red-200 text-xs"
                >
                  <span className="font-medium text-[#161212]">{p.name}</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
