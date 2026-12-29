import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  Share2,
  ShieldAlert,
  Smartphone,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { EmergencyContactsSetupModal, MAX_SOS_CONTACTS } from '../components/EmergencyContactsSetupModal';
import { useApp } from '../context/AppContext';
import { EMERGENCY_NUMBERS } from '../data/directory';
import { startEmergencySiren, stopEmergencySiren } from '../lib/siren';
import { playSoftAlertTone } from '../lib/speech';

const SIREN_DURATION_SECONDS = 60;

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function normalizePhone(phone: string): string {
  return phone.replace(/[^\d+]/g, '');
}

function normalizeWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function EmergencySOSPage() {
  const {
    contacts,
    addContact,
    removeContact,
    profile,
    addSOSEvent,
    cancelSOSEvent,
    addNotification,
    showToast,
    voiceFilters,
    autoStartSOSCountdown,
    setAutoStartSOSCountdown,
    setRoute,
  } = useApp();

  const [countdown, setCountdown] = useState<number | null>(null);
  const [activeEventId, setActiveEventId] = useState<string | null>(null);
  const [triggered, setTriggered] = useState(false);
  const [autoLaunched, setAutoLaunched] = useState(false);
  const [triggerSource, setTriggerSource] = useState<'manual' | 'shake' | 'voice' | 'test'>('manual');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showSetupModal, setShowSetupModal] = useState(false);

  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newRelation, setNewRelation] = useState('');

  const [coords, setCoords] = useState<{ lat: number; lng: number; acc: number } | null>(null);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [gpsMessage, setGpsMessage] = useState('');

  const [sensorSupported, setSensorSupported] = useState(false);
  const [sensorEnabled, setSensorEnabled] = useState(false);
  const [sensorStatus, setSensorStatus] = useState('Not armed — tap to enable shake detection.');
  const lastShakeRef = useRef(0);
  const smsAnchorRef = useRef<HTMLAnchorElement | null>(null);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const fetchLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setGpsStatus('error');
      setGpsMessage('Geolocation is not supported in this browser.');
      return;
    }
    setGpsStatus('loading');
    setGpsMessage('Acquiring live GPS coordinates...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
          acc: Math.round(pos.coords.accuracy),
        });
        setGpsStatus('ready');
        setGpsMessage(`GPS locked (±${Math.round(pos.coords.accuracy)} m accuracy)`);
      },
      (err) => {
        setGpsStatus('error');
        setGpsMessage(err.message || 'Location permission denied.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 10000 },
    );
  }, []);

  useEffect(() => {
    setSensorSupported(typeof window !== 'undefined' && 'DeviceMotionEvent' in window);
    fetchLocation();
    return () => {
      stopEmergencySiren();
    };
  }, [fetchLocation]);

  const mapsUrl = coords ? `https://www.google.com/maps?q=${coords.lat},${coords.lng}` : '';

  const alertMessage = useMemo(() => {
    const lines = [
      'HIGH ALERT - DANGER! EMERGENCY SOS',
      'I did NOT cancel the 1-minute emergency siren. Please help immediately!',
      voiceFilters.sosReason ? `Reason: ${voiceFilters.sosReason}` : null,
      '',
      '--- DANGER LOCATION ---',
      coords
        ? `Live Map: ${mapsUrl}\nCoordinates: ${coords.lat}, ${coords.lng} (±${coords.acc}m)`
        : 'GPS location unavailable — please call me immediately.',
      `Time: ${new Date().toLocaleString('en-IN')}`,
      '',
      '--- PROFILE DETAILS ---',
      `Name: ${profile.displayName || 'HAMARA RAKSHAK AI User'}`,
      profile.phone ? `Phone: ${profile.phone}` : null,
      profile.email ? `Email: ${profile.email}` : null,
      `Blood Group: ${profile.bloodGroup || 'Unknown'}`,
      profile.age ? `Age: ${profile.age}` : null,
      `Allergies: ${profile.allergies || 'None listed'}`,
      profile.emergencyNote ? `Medical Note: ${profile.emergencyNote}` : null,
    ].filter((line) => line !== null);
    return lines.join('\n');
  }, [coords, mapsUrl, profile, voiceFilters.sosReason]);

  const encodedSmsBody = useMemo(() => encodeURIComponent(alertMessage), [alertMessage]);

  const sosContacts = useMemo(() => contacts.slice(0, MAX_SOS_CONTACTS), [contacts]);
  const groupSmsHref = useMemo(() => {
    const nums = sosContacts.map((c) => normalizePhone(c.phone)).filter(Boolean).join(',');
    return nums ? `sms:${nums}?body=${encodedSmsBody}` : `sms:?body=${encodedSmsBody}`;
  }, [sosContacts, encodedSmsBody]);

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (!next) {
        stopEmergencySiren();
      } else if (countdown !== null) {
        startEmergencySiren();
      }
      return next;
    });
  };

  const startCountdown = useCallback(
    (source: 'manual' | 'shake' | 'voice' | 'test') => {
      if (countdown !== null || triggered) return;
      setTriggerSource(source);
      setTriggered(false);
      setAutoLaunched(false);
      setCountdown(SIREN_DURATION_SECONDS);
      fetchLocation();
      if (soundEnabledRef.current) {
        startEmergencySiren();
      }
      showToast('1-minute Emergency Siren started! Tap Cancel anytime to stop.');
    },
    [countdown, triggered, fetchLocation, showToast],
  );

  // Triggered when voice assistant confirms SOS
  useEffect(() => {
    if (autoStartSOSCountdown) {
      setAutoStartSOSCountdown(false);
      startCountdown('voice');
    }
  }, [autoStartSOSCountdown, setAutoStartSOSCountdown, startCountdown]);

  // 1-minute siren countdown tick & high-alert auto-dispatch trigger
  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      stopEmergencySiren();
      setCountdown(null);
      setTriggered(true);
      if (soundEnabledRef.current) {
        playSoftAlertTone('sos');
      }

      const recipientSummary = sosContacts.map((c) => c.phone).join(', ');
      const noteText = `1-min siren completed without cancel. Targets (${sosContacts.length}): ${recipientSummary || 'none'}`.slice(0, 290);

      void addSOSEvent({
        triggerSource,
        latitude: coords?.lat ?? null,
        longitude: coords?.lng ?? null,
        accuracyMeters: coords?.acc ?? null,
        status: 'triggered',
        contactsPrepared: sosContacts.length,
        note: noteText,
        createdAt: new Date().toISOString(),
      }).then((id) => setActiveEventId(id));

      void addNotification({
        title: 'HIGH ALERT Emergency SOS Triggered',
        body: `1-minute siren was not cancelled. Danger location & profile details prepared for ${sosContacts.length} emergency contact(s).`,
        category: 'sos',
      });

      // Attempt automatic launch of the pre-filled group SMS composer with all saved contacts
      if (sosContacts.length > 0 && smsAnchorRef.current) {
        try {
          smsAnchorRef.current.click();
          setAutoLaunched(true);
        } catch {
          // Fallback buttons remain visible
        }
      }
      showToast('HIGH ALERT! Opening emergency message with location & profile details.');
      return;
    }

    const timer = window.setTimeout(() => {
      setCountdown((c) => (c !== null ? c - 1 : null));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [countdown, triggerSource, coords, sosContacts, addSOSEvent, addNotification, showToast]);

  // DeviceMotion shake listener
  useEffect(() => {
    if (!sensorEnabled || !sensorSupported) return;

    const handleMotion = (event: DeviceMotionEvent) => {
      const acc = event.accelerationIncludingGravity;
      if (!acc || acc.x === null || acc.y === null || acc.z === null) return;
      const magnitude = Math.sqrt(acc.x * acc.x + acc.y * acc.y + acc.z * acc.z);
      const now = Date.now();
      if (magnitude > 24 && now - lastShakeRef.current > 4000) {
        lastShakeRef.current = now;
        startCountdown('shake');
      }
    };

    window.addEventListener('devicemotion', handleMotion);
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [sensorEnabled, sensorSupported, startCountdown]);

  const armShakeSensor = async () => {
    if (!sensorSupported) {
      setSensorStatus('DeviceMotion sensor is unavailable on this browser/device. Use manual trigger or Test Siren.');
      return;
    }
    try {
      const DME = DeviceMotionEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      if (typeof DME.requestPermission === 'function') {
        const perm = await DME.requestPermission();
        if (perm !== 'granted') {
          setSensorStatus('Motion sensor permission denied by browser.');
          return;
        }
      }
      setSensorEnabled(true);
      setSensorStatus('Armed — shake device firmly to start 1-minute siren.');
      showToast('Shake-to-SOS sensor armed.');
    } catch {
      setSensorStatus('Unable to access motion sensor on this device.');
    }
  };

  const handleCancel = async () => {
    stopEmergencySiren();
    setCountdown(null);
    setTriggered(false);
    setAutoLaunched(false);
    if (activeEventId) {
      await cancelSOSEvent(activeEventId);
      setActiveEventId(null);
    } else {
      await addSOSEvent({
        triggerSource,
        latitude: coords?.lat ?? null,
        longitude: coords?.lng ?? null,
        accuracyMeters: coords?.acc ?? null,
        status: 'cancelled',
        contactsPrepared: sosContacts.length,
        note: '1-minute siren cancelled by user before dispatch.',
        createdAt: new Date().toISOString(),
      });
    }
    showToast('Emergency siren stopped and SOS cancelled.');
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (contacts.length >= MAX_SOS_CONTACTS) {
      showToast('Maximum 5 emergency numbers saved. Remove one to replace.');
      return;
    }
    if (newPhone.trim().replace(/[^\d+]/g, '').length < 6) {
      showToast('Please enter a valid emergency phone number.');
      return;
    }
    await addContact({
      name: newName.trim() || `Emergency Contact ${contacts.length + 1}`,
      phone: newPhone.trim(),
      relation: newRelation.trim() || 'Trusted Contact',
      email: '',
      isPrimary: contacts.length === 0,
      shareLocationConsent: true,
    });
    setNewName('');
    setNewPhone('');
    setNewRelation('');
  };

  const handleShareNative = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'HIGH ALERT — EMERGENCY SOS',
          text: alertMessage,
          url: mapsUrl || undefined,
        });
      } catch {
        // cancelled by user
      }
    } else {
      await navigator.clipboard?.writeText(alertMessage);
      showToast('Full alert message copied to clipboard.');
    }
  };

  const ringProgress =
    countdown !== null ? ((SIREN_DURATION_SECONDS - countdown) / SIREN_DURATION_SECONDS) * 100 : 0;

  return (
    <div className="space-y-8">
      {/* Hidden group SMS anchor triggered automatically at 00:00 */}
      <a ref={smsAnchorRef} href={groupSmsHref} className="hidden" aria-hidden="true">
        Dispatch Group SMS
      </a>

      <EmergencyContactsSetupModal open={showSetupModal} onClose={() => setShowSetupModal(false)} />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#161212]">
            Smart Emergency SOS
          </h1>
          <p className="text-sm text-[#5c5353] mt-1 max-w-[65ch]">
            Tap Start SOS to sound a loud <strong>1-minute emergency siren</strong>. Cancel anytime during the 60 seconds — if not cancelled, a HIGH ALERT danger message with your live GPS location and profile details is launched for all <strong>{sosContacts.length} / 5</strong> saved emergency numbers.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowSetupModal(true)}
            className="btn-glossy-white px-4 py-2 rounded-xl text-xs whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            {contacts.length}/5 Numbers
          </button>
          <button
            type="button"
            onClick={toggleSound}
            className="btn-glossy-white px-4 py-2 rounded-xl text-xs whitespace-nowrap"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-[#b91c1c]" /> : <VolumeX className="w-4 h-4" />}
            Siren: {soundEnabled ? 'On' : 'Muted'}
          </button>
        </div>
      </div>

      {/* High-Alert Dispatched Panel (visible after 1-minute siren finishes) */}
      {triggered && (
        <section
          role="alert"
          className="rounded-3xl bg-gradient-to-br from-[#991b1b] to-[#5c0d14] text-white p-6 sm:p-7 space-y-5 shadow-xl"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-7 h-7 text-red-100 shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-2xl font-bold leading-tight">
                  HIGH ALERT — Danger Dispatch Ready
                </h2>
                <p className="text-xs text-red-100 mt-1 max-w-2xl leading-relaxed">
                  {autoLaunched
                    ? 'The 1-minute siren completed. Your device SMS composer was triggered with all saved numbers, danger location, and profile details. Tap below to resend or share via WhatsApp immediately.'
                    : 'The 1-minute siren completed. Tap below to immediately send the pre-filled HIGH ALERT location & profile details to your emergency numbers.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold shrink-0"
            >
              Reset / I Am Safe
            </button>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={groupSmsHref}
              className="px-5 py-3 rounded-xl bg-white text-[#8f1622] hover:bg-red-50 text-sm font-bold inline-flex items-center gap-2 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              Send High Alert SMS to All {sosContacts.length} Numbers
            </a>
            <button
              type="button"
              onClick={() => void handleShareNative()}
              className="px-4 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              Share Alert
            </button>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(alertMessage);
                showToast('Full HIGH ALERT message copied.');
              }}
              className="px-4 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <Copy className="w-4 h-4" />
              Copy Details
            </button>
          </div>

          <pre className="whitespace-pre-wrap text-xs font-mono bg-black/25 rounded-2xl p-4 text-red-50 leading-relaxed overflow-x-auto">
            {alertMessage}
          </pre>
        </section>
      )}

      {/* Main Countdown Centerpiece */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div
          className={`lg:col-span-6 rounded-3xl p-8 flex flex-col items-center justify-center text-center space-y-6 transition-colors border ${
            countdown !== null
              ? 'bg-red-50 border-[#b91c1c] shadow-lg'
              : 'liquid-glass border-black/[0.08]'
          }`}
        >
          <div className="relative w-56 h-56 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(22,18,18,0.08)" strokeWidth="8" />
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="#b91c1c"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 52}`}
                strokeDashoffset={`${2 * Math.PI * 52 * (1 - (countdown !== null ? ringProgress / 100 : triggered ? 1 : 0))}`}
                className="transition-[stroke-dashoffset] duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              {countdown !== null ? (
                <>
                  <div className="text-5xl font-mono font-bold tabular-nums text-[#b91c1c]">
                    {formatTimer(countdown)}
                  </div>
                  <div className="text-xs font-semibold text-[#8f1622] mt-1">
                    {soundEnabled ? 'SIREN ACTIVE' : 'MUTED COUNTDOWN'}
                  </div>
                  <div className="text-[11px] text-[#5c5353] mt-0.5">
                    Sending alert at 00:00
                  </div>
                </>
              ) : triggered ? (
                <>
                  <AlertTriangle className="w-10 h-10 text-[#b91c1c] mb-1" />
                  <div className="text-sm font-bold text-[#b91c1c]">Alert Ready</div>
                  <div className="text-xs text-[#5c5353] mt-0.5">Tap SMS / WhatsApp</div>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => startCountdown('manual')}
                  className="btn-glossy-red w-40 h-40 rounded-full flex-col gap-1 text-base font-display shadow-xl"
                >
                  <ShieldAlert className="w-9 h-9" />
                  <span>Start SOS</span>
                  <span className="text-[11px] font-sans font-medium text-red-100">1-Min Siren</span>
                </button>
              )}
            </div>
          </div>

          {countdown !== null || triggered ? (
            <button
              type="button"
              onClick={handleCancel}
              className="w-full max-w-xs min-h-[52px] px-6 py-3 rounded-2xl bg-[#161212] hover:bg-black text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg transition-colors"
            >
              <X className="w-5 h-5" />
              {countdown !== null ? 'CANCEL & STOP SIREN' : 'Cancel / Mark Safe'}
            </button>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={armShakeSensor}
                className="btn-glossy-white px-4 py-2.5 rounded-xl text-xs"
              >
                <Smartphone className="w-4 h-4" />
                {sensorEnabled ? 'Shake Sensor Armed' : 'Enable Shake Sensor'}
              </button>
              <button
                type="button"
                onClick={() => startCountdown('test')}
                className="btn-glossy-white px-4 py-2.5 rounded-xl text-xs"
              >
                Test 1-Min Siren
              </button>
            </div>
          )}

          <p className="text-xs text-[#756b6b] max-w-sm leading-relaxed">{sensorStatus}</p>
        </div>

        {/* GPS & Emergency Helplines */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white rounded-2xl border border-black/[0.08] p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#161212]">
                <MapPin className="w-4 h-4 text-[#b91c1c]" />
                <span>Live Danger Location (GPS)</span>
              </div>
              <button
                type="button"
                onClick={fetchLocation}
                className="text-xs font-medium text-[#991b1b] hover:underline"
              >
                Refresh GPS
              </button>
            </div>
            <div className="text-xs text-[#5c5353]">
              {gpsStatus === 'loading' ? 'Acquiring coordinates...' : gpsMessage}
            </div>
            {coords && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-black/[0.06]">
                <div className="font-mono text-sm tabular-nums text-[#161212]">
                  {coords.lat}, {coords.lng}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(`${coords.lat}, ${coords.lng}`);
                      showToast('Coordinates copied.');
                    }}
                    className="text-xs font-medium text-[#5c5353] hover:text-[#161212]"
                  >
                    Copy
                  </button>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-medium text-[#991b1b] hover:underline"
                  >
                    Open in Maps
                  </a>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-black/[0.08] p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#161212]">
              Emergency Helplines (Direct Dial)
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {EMERGENCY_NUMBERS.map((num) => (
                <a
                  key={num.number}
                  href={`tel:${num.number}`}
                  className="p-3.5 rounded-xl border border-black/[0.08] bg-[#fcfbfa] hover:border-red-200 flex items-center justify-between gap-2 transition-colors"
                >
                  <div>
                    <div className="text-xs text-[#5c5353]">{num.label}</div>
                    <div className="text-lg font-mono font-semibold tabular-nums text-[#991b1b]">
                      {num.number}
                    </div>
                  </div>
                  <Phone className="w-4 h-4 text-[#b91c1c] shrink-0" />
                </a>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-black/[0.08] p-5 flex items-start gap-2.5 text-xs text-[#5c5353] leading-relaxed">
            <CheckCircle2 className="w-4 h-4 text-[#991b1b] shrink-0 mt-0.5" />
            <span>
              Profile details included automatically: <strong>{profile.displayName || 'Name'}</strong>
              {profile.bloodGroup ? ` · ${profile.bloodGroup}` : ''}
              {profile.age ? ` · Age ${profile.age}` : ''}
              {profile.phone ? ` · ${profile.phone}` : ''}.{' '}
              <button type="button" onClick={() => setRoute('profile')} className="text-[#8f1622] underline font-medium">
                Edit Profile
              </button>
            </span>
          </div>
        </div>
      </div>

      {/* 5 Emergency Numbers Manager */}
      <section className="bg-white rounded-3xl border border-black/[0.08] p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#161212]">
              5 Emergency SOS Numbers ({sosContacts.length} / {MAX_SOS_CONTACTS})
            </h2>
            <p className="text-xs text-[#5c5353] mt-0.5">
              When the 1-minute siren finishes without cancel, your HIGH ALERT danger location &amp; profile details are sent to all saved numbers below.
            </p>
          </div>
          {sosContacts.length > 0 && (
            <a
              href={groupSmsHref}
              className="btn-glossy-red px-4 py-2 rounded-xl text-xs whitespace-nowrap"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Message All {sosContacts.length}
            </a>
          )}
        </div>

        {/* Add contact form if fewer than 5 */}
        {contacts.length < MAX_SOS_CONTACTS && (
          <form onSubmit={handleAddContact} className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-4 rounded-2xl bg-[#fcfbfa] border border-black/[0.06]">
            <input
              type="text"
              placeholder="Name (e.g. Papa / Maa / Friend)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="sm:col-span-4 h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm focus:outline-none focus:border-[#b91c1c]"
            />
            <input
              type="tel"
              inputMode="tel"
              placeholder="Phone (+91 98XXXXXXXX)"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              required
              className="sm:col-span-4 h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm font-mono tabular-nums focus:outline-none focus:border-[#b91c1c]"
            />
            <input
              type="text"
              placeholder="Relation (optional)"
              value={newRelation}
              onChange={(e) => setNewRelation(e.target.value)}
              className="sm:col-span-2 h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm focus:outline-none focus:border-[#b91c1c]"
            />
            <button type="submit" className="sm:col-span-2 btn-glossy-red h-10 rounded-xl text-xs whitespace-nowrap">
              <Plus className="w-3.5 h-3.5" />
              Add #{contacts.length + 1}
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {sosContacts.length === 0 ? (
            <div className="md:col-span-2 p-6 rounded-2xl border border-dashed border-black/[0.15] text-center space-y-3">
              <p className="text-sm text-[#5c5353]">
                Abhi koi emergency number save nahi hai. Apne 5 bharosemand number abhi add karein.
              </p>
              <button
                type="button"
                onClick={() => setShowSetupModal(true)}
                className="btn-glossy-red px-5 py-2.5 rounded-xl text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                Setup 5 Emergency Numbers
              </button>
            </div>
          ) : (
            sosContacts.map((c, idx) => {
              const cleanTel = normalizePhone(c.phone);
              const waNum = normalizeWhatsAppPhone(c.phone);
              return (
                <div
                  key={c.id}
                  className="p-4 rounded-2xl bg-[#fcfbfa] border border-black/[0.07] flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#161212] truncate">
                      <span className="font-mono text-[#b91c1c] mr-1.5">#{idx + 1}</span>
                      {c.name}
                    </div>
                    <div className="text-xs text-[#756b6b] mt-0.5">
                      {c.relation || 'Trusted Contact'} · <span className="font-mono tabular-nums">{c.phone}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={`tel:${cleanTel}`}
                      className="btn-glossy-white px-2.5 py-1.5 rounded-lg text-xs"
                      aria-label={`Call ${c.name}`}
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Call
                    </a>
                    <a
                      href={`sms:${cleanTel}?body=${encodedSmsBody}`}
                      className="btn-glossy-red px-2.5 py-1.5 rounded-lg text-xs"
                      aria-label={`SMS ${c.name}`}
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      SMS
                    </a>
                    <a
                      href={`https://wa.me/${waNum}?text=${encodedSmsBody}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1.5 rounded-lg border border-black/[0.12] bg-white hover:border-[#b91c1c] text-xs font-medium text-[#161212]"
                      aria-label={`WhatsApp ${c.name}`}
                    >
                      WA
                    </a>
                    <button
                      type="button"
                      onClick={() => void removeContact(c.id)}
                      className="p-1.5 text-[#756b6b] hover:text-[#b91c1c]"
                      aria-label={`Remove ${c.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <p className="text-xs text-[#756b6b] leading-relaxed">
          Browser security prevents silent background carrier SMS without user interaction. When the 1-minute siren ends, this screen logs your event, triggers the pre-filled group SMS link with all 5 numbers, your live Google Maps danger link, and your complete profile details, and provides instant WhatsApp / SMS / Share / 108 / 112 actions.
        </p>
      </section>
    </div>
  );
}
