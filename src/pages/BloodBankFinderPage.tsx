import React, { useEffect, useState } from 'react';
import { Droplets, ExternalLink, Loader2, MapPin, Phone } from 'lucide-react';
import { SAMPLE_BLOOD_BANKS } from '../data/directory';
import { useApp } from '../context/AppContext';
import { callNearbySearch, type NearbySearchResponse } from '../lib/api';
import type { BloodGroup } from '../types/healthcare';

const GROUPS: Array<BloodGroup | 'ALL'> = ['ALL', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export function BloodBankFinderPage() {
  const { voiceFilters, clearVoiceFilters, addBooking, donors, registerDonor, profile } = useApp();
  const [group, setGroup] = useState<BloodGroup | 'ALL'>('ALL');
  const [query, setQuery] = useState('');
  const [liveResult, setLiveResult] = useState<NearbySearchResponse | null>(null);
  const [searchingLive, setSearchingLive] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);

  // Donor form
  const [donorName, setDonorName] = useState(profile.displayName === 'Guest Explorer' ? '' : profile.displayName);
  const [donorGroup, setDonorGroup] = useState<BloodGroup>('O+');
  const [donorCity, setDonorCity] = useState('');
  const [donorPhone, setDonorPhone] = useState(profile.phone || '');

  // Emergency blood request
  const [reqUnits, setReqUnits] = useState('1');
  const [reqHospital, setReqHospital] = useState('');
  const [reqGroup, setReqGroup] = useState<BloodGroup>('O+');

  useEffect(() => {
    if (voiceFilters.bloodGroup || voiceFilters.bloodQuery !== undefined) {
      if (voiceFilters.bloodGroup) setGroup(voiceFilters.bloodGroup);
      if (voiceFilters.bloodQuery !== undefined) setQuery(voiceFilters.bloodQuery);
      clearVoiceFilters();
    }
  }, [voiceFilters.bloodGroup, voiceFilters.bloodQuery, clearVoiceFilters]);

  const filtered = SAMPLE_BLOOD_BANKS.filter((bb) => {
    if (group !== 'ALL' && !bb.groupsListed.includes(group)) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return bb.name.toLowerCase().includes(q) || bb.area.toLowerCase().includes(q);
  });

  const handleLiveSearch = () => {
    setLiveError(null);
    if (!('geolocation' in navigator)) {
      setLiveError('Browser geolocation unavailable.');
      return;
    }
    setSearchingLive(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const data = await callNearbySearch({
            query: `${group === 'ALL' ? '' : group} blood bank ${query}`.trim() || 'blood bank',
            category: 'blood_bank',
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
          setLiveResult(data);
        } catch (err) {
          setLiveError(err instanceof Error ? err.message : 'Live search failed.');
        } finally {
          setSearchingLive(false);
        }
      },
      (err) => {
        setSearchingLive(false);
        setLiveError(err.message || 'Location permission denied.');
      },
    );
  };

  const handleDonorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!donorName.trim() || !donorPhone.trim()) return;
    await registerDonor({
      name: donorName.trim(),
      bloodGroup: donorGroup,
      city: donorCity.trim() || 'Local city',
      phone: donorPhone.trim(),
      available: true,
      lastDonated: 'Not recorded',
    });
    setDonorCity('');
  };

  const handleBloodRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqHospital.trim()) return;
    await addBooking({
      kind: 'blood',
      targetName: reqHospital.trim(),
      detail: `Emergency request: ${reqUnits} unit(s) of ${reqGroup}`,
      preferredDate: new Date().toISOString().slice(0, 10),
      slot: 'Urgent',
      status: 'requested',
      source: 'demo-directory',
      createdAt: new Date().toISOString(),
    });
    setReqHospital('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#161212]">
          Blood Bank Finder
        </h1>
        <p className="text-sm text-[#5c5353] mt-1 max-w-[66ch]">
          Filter sample regional blood centres by blood group, search real nearby blood banks via GPS, log emergency requests, or save your voluntary donor profile.
        </p>
      </div>

      {/* Filters */}
      <div className="liquid-glass rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {GROUPS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroup(g)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                group === g ? 'bg-[#b91c1c] text-white' : 'bg-black/[0.04] text-[#3c3434] hover:bg-red-50'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by area or blood bank name..."
            className="flex-1 h-10 px-4 rounded-xl border border-black/[0.12] bg-white text-sm focus:outline-none focus:border-[#b91c1c]"
          />
          <button
            type="button"
            onClick={handleLiveSearch}
            disabled={searchingLive}
            className="btn-glossy-red px-4 h-10 rounded-xl text-xs whitespace-nowrap"
          >
            {searchingLive ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
            Find Real Nearby (GPS)
          </button>
        </div>
      </div>

      {liveError && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#991b1b]">{liveError}</div>
      )}

      {liveResult && (
        <div className="liquid-glass rounded-2xl p-5 space-y-3">
          <div className="text-sm font-semibold text-[#161212]">Live Google Maps Blood Bank Results</div>
          <p className="text-xs text-[#5c5353] whitespace-pre-wrap">{liveResult.summary}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {liveResult.places.map((p) => (
              <a
                key={p.url}
                href={p.url}
                target="_blank"
                rel="noreferrer"
                className="p-3.5 rounded-xl bg-white border border-black/[0.08] flex items-center justify-between gap-2 hover:border-red-200"
              >
                <span className="text-xs font-medium text-[#161212] truncate">{p.name}</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#b91c1c] shrink-0" />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Sample Listings */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {filtered.map((bb) => (
          <div key={bb.id} className="liquid-glass-subtle rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between text-xs text-[#756b6b]">
              <span className="inline-flex items-center gap-1 text-[#991b1b] font-medium">
                <Droplets className="w-3.5 h-3.5" />
                {bb.hours}
              </span>
              <span className="font-mono tabular-nums">~{bb.distanceKm} km</span>
            </div>
            <h3 className="font-display text-lg font-semibold text-[#161212]">{bb.name}</h3>
            <div className="text-xs text-[#5c5353]">{bb.area}</div>
            <div className="text-xs font-mono text-[#161212]">
              Groups listed: {bb.groupsListed.join(', ')}
            </div>
            <div className="text-xs text-[#756b6b]">{bb.sampleStockNote}</div>
            <div className="pt-2 border-t border-black/[0.06] flex gap-2">
              <a
                href={`tel:${bb.phone.replace(/\s+/g, '')}`}
                className="btn-glossy-white flex-1 py-2 rounded-lg text-xs"
              >
                <Phone className="w-3.5 h-3.5" />
                Call Centre
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Emergency Request & Donor Registration */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleBloodRequest} className="liquid-glass rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#161212]">Log Emergency Blood Request</h2>
          <p className="text-xs text-[#756b6b]">
            Saves a draft request in your history. Live hospital blood banks are not automatically paged — call them directly.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs text-[#5c5353] space-y-1">
              <span>Blood group</span>
              <select
                value={reqGroup}
                onChange={(e) => setReqGroup(e.target.value as BloodGroup)}
                className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
              >
                {GROUPS.filter((g) => g !== 'ALL').map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </label>
            <label className="text-xs text-[#5c5353] space-y-1">
              <span>Units needed</span>
              <input
                type="number"
                min="1"
                max="10"
                value={reqUnits}
                onChange={(e) => setReqUnits(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm font-mono"
              />
            </label>
          </div>
          <label className="block text-xs text-[#5c5353] space-y-1">
            <span>Hospital or centre name</span>
            <input
              type="text"
              required
              value={reqHospital}
              onChange={(e) => setReqHospital(e.target.value)}
              placeholder="e.g. City General Hospital Ward 3"
              className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
            />
          </label>
          <button type="submit" className="btn-glossy-red w-full py-2.5 rounded-xl text-sm">
            Save Blood Request
          </button>
        </form>

        <form onSubmit={handleDonorSubmit} className="liquid-glass-subtle rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#161212]">Voluntary Donor Registration</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
              placeholder="Full name"
              className="h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
            />
            <select
              value={donorGroup}
              onChange={(e) => setDonorGroup(e.target.value as BloodGroup)}
              className="h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
            >
              {GROUPS.filter((g) => g !== 'ALL').map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
            <input
              type="text"
              value={donorCity}
              onChange={(e) => setDonorCity(e.target.value)}
              placeholder="City / area"
              className="h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
            />
            <input
              type="tel"
              required
              value={donorPhone}
              onChange={(e) => setDonorPhone(e.target.value)}
              placeholder="Phone number"
              className="h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
            />
          </div>
          <button type="submit" className="btn-glossy-white w-full py-2.5 rounded-xl text-sm">
            Save Donor Profile
          </button>
          {donors.length > 0 && (
            <div className="text-xs text-[#5c5353] pt-2 border-t border-black/[0.06]">
              Saved donor record: <strong>{donors[0].name}</strong> ({donors[0].bloodGroup}) · {donors[0].city}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
