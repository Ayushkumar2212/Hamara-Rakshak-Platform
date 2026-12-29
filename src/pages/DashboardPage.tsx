import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Building2,
  Droplets,
  FileScan,
  FolderLock,
  HeartPulse,
  MessageSquareHeart,
  Mic,
  Phone,
  Plus,
  ShieldAlert,
  Stethoscope,
  Trash2,
  UserRound,
  Users,
  Wind,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EcgWaveform } from '../components/EcgWaveform';
import { useApp } from '../context/AppContext';
import { getUI } from '../lib/i18n';
import { getLanguageMeta } from '../lib/languages';

type TrendMetric = 'hr' | 'spo2' | 'bp';

function getHrLabel(hr: number): string {
  if (hr < 55) return 'Low · rest check';
  if (hr > 105) return 'Elevated · monitor';
  return 'Within typical range';
}

function getSpo2Label(spo2: number): string {
  if (spo2 < 92) return 'Low · seek care';
  if (spo2 < 95) return 'Borderline · recheck';
  return 'Normal saturation';
}

function getBpLabel(sys: number, dia: number): string {
  if (sys >= 140 || dia >= 90) return 'Elevated · consult';
  if (sys < 90 || dia < 60) return 'Low · hydrate & rest';
  return 'Normal reading';
}

export function DashboardPage() {
  const {
    user,
    isDemoMode,
    profile,
    vitals,
    addVital,
    removeVital,
    contacts,
    bookings,
    documents,
    familyMembers,
    sosEvents,
    notifications,
    setRoute,
  } = useApp();

  const lang = profile.preferredLanguage;
  const ui = getUI(lang);
  const langMeta = getLanguageMeta(lang);

  // Open the entry form automatically when no vitals are saved yet so users type & save immediately
  const [showVitalForm, setShowVitalForm] = useState(vitals.length === 0);
  const [trendMetric, setTrendMetric] = useState<TrendMetric>('hr');
  const [heartRate, setHeartRate] = useState('');
  const [spo2, setSpo2] = useState('');
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [glucose, setGlucose] = useState('');
  const [temperature, setTemperature] = useState('');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (vitals.length === 0) {
      setShowVitalForm(true);
    }
  }, [vitals.length]);

  const latest = vitals[vitals.length - 1];

  const chartData = useMemo(
    () =>
      vitals.slice(-10).map((v) => ({
        date: new Date(v.recordedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
        hr: v.heartRate,
        spo2: v.spo2,
        sys: v.systolic,
        dia: v.diastolic,
      })),
    [vitals],
  );

  const handleAddVital = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const hrNum = Number(heartRate);
    const spNum = Number(spo2);
    const sysNum = Number(systolic);
    const diaNum = Number(diastolic);

    if (!heartRate.trim() || !spo2.trim() || !systolic.trim() || !diastolic.trim()) {
      setFormError('Please enter Heart Rate, Oxygen (SpO2), Systolic BP, and Diastolic BP.');
      return;
    }
    if (
      hrNum < 20 ||
      hrNum > 260 ||
      spNum < 40 ||
      spNum > 100 ||
      sysNum < 40 ||
      sysNum > 300 ||
      diaNum < 20 ||
      diaNum > 200
    ) {
      setFormError('Please enter valid readings (HR 20–260, SpO2 40–100, BP 40–300 / 20–200).');
      return;
    }

    setSaving(true);
    try {
      await addVital({
        heartRate: hrNum,
        spo2: spNum,
        systolic: sysNum,
        diastolic: diaNum,
        glucose: glucose.trim() ? Math.min(800, Math.max(0, Number(glucose))) : 0,
        temperature: temperature.trim() ? Math.min(115, Math.max(85, Number(temperature))) : 98.6,
        note: note.trim(),
        recordedAt: new Date().toISOString(),
      });
      setHeartRate('');
      setSpo2('');
      setSystolic('');
      setDiastolic('');
      setGlucose('');
      setTemperature('');
      setNote('');
      setShowVitalForm(false);
    } finally {
      setSaving(false);
    }
  };

  const firstName = profile.displayName.split(' ')[0] || 'there';

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Top 2-Column Hero Command Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className="lg:col-span-8 bg-white rounded-3xl border border-black/[0.08] p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6d6264]">
              <span>{isDemoMode ? ui.demoSimulated : user ? ui.cloudSynced : ui.localPreview}</span>
              <span aria-hidden="true">·</span>
              <span>
                {ui.bloodGroup}: <strong className="font-medium text-[#161212]">{profile.bloodGroup || ui.notSet}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>{langMeta.nativeName}</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#161212] text-balance">
              {ui.greeting}, {firstName}
            </h1>
            <p className="text-sm text-[#5c5353] max-w-xl leading-relaxed">
              Record your personal vitals, consult Dr. Rakshak in any Bihar or Indian state language, or reach emergency care in one tap.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setRoute('ai-doctor')}
              className="btn-glossy-red px-5 py-2.5 rounded-xl text-sm whitespace-nowrap"
            >
              <MessageSquareHeart className="w-4 h-4" />
              {ui.askAiDoctor}
            </button>
            <button
              type="button"
              onClick={() => setShowVitalForm((v) => !v)}
              className="btn-glossy-white px-4 py-2.5 rounded-xl text-sm whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              {ui.logVitals}
            </button>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('hr:voice-start'))}
              className="px-4 py-2.5 rounded-xl border border-red-200 bg-red-50/70 hover:bg-red-100 text-[#8f1622] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Mic className="w-4 h-4 text-[#b91c1c]" />
              {ui.speak}
            </button>
          </div>
        </section>

        <section className="lg:col-span-4 rounded-3xl bg-gradient-to-br from-[#b91c1c] to-[#74101b] text-white p-6 flex flex-col justify-between gap-5 shadow-md">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-medium text-red-100">24×7 Rapid Safety</div>
              <h2 className="font-display text-xl font-semibold mt-0.5 leading-snug">
                {ui.sos}
              </h2>
            </div>
            <ShieldAlert className="w-6 h-6 text-red-100 shrink-0" />
          </div>

          <div className="rounded-2xl bg-black/15 px-3 py-2 flex items-center justify-between">
            <EcgWaveform className="w-28 h-7" stroke="#fecaca" strokeWidth={1.8} />
            <span className="text-xs font-mono tabular-nums text-red-100">
              {contacts.length} SOS contacts
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setRoute('sos')}
              className="w-full py-2.5 px-4 rounded-xl bg-white text-[#8f1622] hover:bg-red-50 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              Open SOS Countdown
              <ArrowRight className="w-4 h-4" />
            </button>
            <div className="grid grid-cols-2 gap-2">
              <a
                href="tel:108"
                className="py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                Call 108
              </a>
              <a
                href="tel:112"
                className="py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                Call 112
              </a>
            </div>
          </div>
        </section>
      </div>

      {/* Add / Type Vitals Form (auto-open when no readings saved) */}
      {showVitalForm && (
        <form onSubmit={handleAddVital} className="bg-white rounded-3xl border border-red-200/80 p-6 space-y-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#161212]">
                {ui.enterVitalsTitle}
              </h2>
              <p className="text-xs text-[#5c5353] mt-0.5">{ui.enterVitalsSub}</p>
            </div>
            {vitals.length > 0 && (
              <button
                type="button"
                onClick={() => setShowVitalForm(false)}
                className="text-xs font-medium text-[#756b6b] hover:text-[#161212] self-start sm:self-center"
              >
                {ui.cancel}
              </button>
            )}
          </div>

          {formError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#8f1622]">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            <label className="text-xs text-[#5c5353] space-y-1.5">
              <span>{ui.heartRate} *</span>
              <input
                type="number"
                inputMode="numeric"
                placeholder="e.g. 72"
                value={heartRate}
                onChange={(e) => setHeartRate(e.target.value)}
                required
                className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-[#fcfbfa] text-sm font-mono tabular-nums focus:bg-white focus:outline-none focus:border-[#b91c1c]"
              />
            </label>
            <label className="text-xs text-[#5c5353] space-y-1.5">
              <span>{ui.oxygen} *</span>
              <input
                type="number"
                inputMode="numeric"
                placeholder="e.g. 98"
                value={spo2}
                onChange={(e) => setSpo2(e.target.value)}
                required
                className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-[#fcfbfa] text-sm font-mono tabular-nums focus:bg-white focus:outline-none focus:border-[#b91c1c]"
              />
            </label>
            <label className="text-xs text-[#5c5353] space-y-1.5">
              <span>{ui.systolic} *</span>
              <input
                type="number"
                inputMode="numeric"
                placeholder="e.g. 120"
                value={systolic}
                onChange={(e) => setSystolic(e.target.value)}
                required
                className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-[#fcfbfa] text-sm font-mono tabular-nums focus:bg-white focus:outline-none focus:border-[#b91c1c]"
              />
            </label>
            <label className="text-xs text-[#5c5353] space-y-1.5">
              <span>{ui.diastolic} *</span>
              <input
                type="number"
                inputMode="numeric"
                placeholder="e.g. 80"
                value={diastolic}
                onChange={(e) => setDiastolic(e.target.value)}
                required
                className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-[#fcfbfa] text-sm font-mono tabular-nums focus:bg-white focus:outline-none focus:border-[#b91c1c]"
              />
            </label>
            <label className="text-xs text-[#5c5353] space-y-1.5">
              <span>{ui.glucose}</span>
              <input
                type="number"
                inputMode="numeric"
                placeholder="e.g. 95"
                value={glucose}
                onChange={(e) => setGlucose(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-[#fcfbfa] text-sm font-mono tabular-nums focus:bg-white focus:outline-none focus:border-[#b91c1c]"
              />
            </label>
            <label className="text-xs text-[#5c5353] space-y-1.5">
              <span>{ui.temperature}</span>
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                placeholder="e.g. 98.6"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-[#fcfbfa] text-sm font-mono tabular-nums focus:bg-white focus:outline-none focus:border-[#b91c1c]"
              />
            </label>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
            <label className="text-xs text-[#5c5353] space-y-1.5 flex-1">
              <span>{ui.optionalNote}</span>
              <input
                type="text"
                placeholder="e.g. Morning resting check"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-[#fcfbfa] text-sm focus:bg-white focus:outline-none focus:border-[#b91c1c]"
              />
            </label>
            <button type="submit" disabled={saving} className="btn-glossy-red h-10 px-6 rounded-xl text-sm whitespace-nowrap">
              {saving ? ui.saving : ui.saveReading}
            </button>
          </div>
        </form>
      )}

      {/* 4-Column Vitals Snapshot Strip — strictly shows saved user readings or blank entry prompt */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setShowVitalForm(true)}
          className="text-left bg-white rounded-2xl border border-black/[0.08] hover:border-red-200 p-5 transition-colors space-y-2"
        >
          <div className="flex items-center justify-between text-xs text-[#6d6264]">
            <span>{ui.heartRate}</span>
            <HeartPulse className="w-4 h-4 text-[#b91c1c]" aria-hidden="true" />
          </div>
          <div className="text-3xl font-mono font-semibold tabular-nums text-[#161212] tracking-tight">
            {latest ? latest.heartRate : '—'}
            <span className="text-xs font-sans font-normal text-[#756b6b] ml-1.5">bpm</span>
          </div>
          <div className="text-xs text-[#5c5353] truncate">
            {latest ? getHrLabel(latest.heartRate) : ui.tapToEnter}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setShowVitalForm(true)}
          className="text-left bg-white rounded-2xl border border-black/[0.08] hover:border-red-200 p-5 transition-colors space-y-2"
        >
          <div className="flex items-center justify-between text-xs text-[#6d6264]">
            <span>{ui.oxygen}</span>
            <Wind className="w-4 h-4 text-[#b91c1c]" aria-hidden="true" />
          </div>
          <div className="text-3xl font-mono font-semibold tabular-nums text-[#161212] tracking-tight">
            {latest ? `${latest.spo2}%` : '—'}
            <span className="text-xs font-sans font-normal text-[#756b6b] ml-1.5">SpO2</span>
          </div>
          <div className="text-xs text-[#5c5353] truncate">
            {latest ? getSpo2Label(latest.spo2) : ui.tapToEnter}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setShowVitalForm(true)}
          className="text-left bg-white rounded-2xl border border-black/[0.08] hover:border-red-200 p-5 transition-colors space-y-2"
        >
          <div className="flex items-center justify-between text-xs text-[#6d6264]">
            <span>{ui.bloodPressure}</span>
            <Activity className="w-4 h-4 text-[#b91c1c]" aria-hidden="true" />
          </div>
          <div className="text-3xl font-mono font-semibold tabular-nums text-[#161212] tracking-tight">
            {latest ? `${latest.systolic}/${latest.diastolic}` : '—'}
            <span className="text-xs font-sans font-normal text-[#756b6b] ml-1.5">mmHg</span>
          </div>
          <div className="text-xs text-[#5c5353] truncate">
            {latest ? getBpLabel(latest.systolic, latest.diastolic) : ui.tapToEnter}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setShowVitalForm(true)}
          className="text-left bg-white rounded-2xl border border-black/[0.08] hover:border-red-200 p-5 transition-colors space-y-2"
        >
          <div className="flex items-center justify-between text-xs text-[#6d6264]">
            <span>{ui.glucose} / {ui.temperature}</span>
            <UserRound className="w-4 h-4 text-[#b91c1c]" aria-hidden="true" />
          </div>
          <div className="text-3xl font-mono font-semibold tabular-nums text-[#161212] tracking-tight">
            {latest ? (latest.glucose > 0 ? latest.glucose : '—') : '—'}
            <span className="text-xs font-sans font-normal text-[#756b6b] ml-1.5">
              {latest ? `· ${latest.temperature.toFixed(1)}°F` : 'mg/dL'}
            </span>
          </div>
          <div className="text-xs text-[#5c5353] truncate">
            {latest ? new Date(latest.recordedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : ui.tapToEnter}
          </div>
        </button>
      </div>

      {/* Main Analytics + Care Services Hub */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Vitals Trend Panel */}
        <section className="lg:col-span-7 bg-white rounded-3xl border border-black/[0.08] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#161212]">{ui.vitalsTrend}</h2>
              <p className="text-xs text-[#756b6b] mt-0.5 tabular-nums">
                {ui.savedReadings}: {vitals.length}
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-black/[0.04] rounded-xl" role="tablist" aria-label="Vital metric filter">
              {([
                ['hr', 'HR'],
                ['spo2', 'SpO2'],
                ['bp', 'BP'],
              ] as Array<[TrendMetric, string]>).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={trendMetric === id}
                  onClick={() => setTrendMetric(id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    trendMetric === id
                      ? 'bg-white text-[#161212] shadow-xs'
                      : 'text-[#6d6264] hover:text-[#161212]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {vitals.length === 0 ? (
            <div className="h-[240px] rounded-2xl border border-dashed border-black/[0.12] bg-[#fcfbfa] flex flex-col items-center justify-center p-6 text-center gap-3">
              <Activity className="w-7 h-7 text-[#b91c1c]" />
              <p className="text-sm text-[#5c5353] max-w-sm leading-relaxed">{ui.noVitalsYet}</p>
              <button
                type="button"
                onClick={() => setShowVitalForm(true)}
                className="btn-glossy-red px-5 py-2.5 rounded-xl text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                Log First Entry
              </button>
            </div>
          ) : (
            <>
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="vitalFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#b91c1c" stopOpacity={0.18} />
                        <stop offset="95%" stopColor="#b91c1c" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(22,18,18,0.06)" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#756b6b' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#756b6b' }} domain={['auto', 'auto']} axisLine={false} tickLine={false} width={36} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid rgba(22,18,18,0.08)',
                        fontSize: '12px',
                      }}
                    />
                    {trendMetric === 'hr' && (
                      <Area type="monotone" dataKey="hr" name={ui.heartRate} stroke="#b91c1c" fill="url(#vitalFill)" strokeWidth={2.5} dot={{ r: 3.5 }} />
                    )}
                    {trendMetric === 'spo2' && (
                      <Area type="monotone" dataKey="spo2" name={ui.oxygen} stroke="#b91c1c" fill="url(#vitalFill)" strokeWidth={2.5} dot={{ r: 3.5 }} />
                    )}
                    {trendMetric === 'bp' && (
                      <>
                        <Area type="monotone" dataKey="sys" name={ui.systolic} stroke="#b91c1c" fill="url(#vitalFill)" strokeWidth={2.5} dot={{ r: 3.5 }} />
                        <Area type="monotone" dataKey="dia" name={ui.diastolic} stroke="#5c5353" fill="transparent" strokeWidth={2} dot={{ r: 3 }} />
                      </>
                    )}
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="overflow-x-auto border-t border-black/[0.06] pt-3">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-[#756b6b] font-medium border-b border-black/[0.05]">
                      <th className="text-left pb-2 font-medium">Date</th>
                      <th className="text-right pb-2 font-medium">HR</th>
                      <th className="text-right pb-2 font-medium">SpO2</th>
                      <th className="text-right pb-2 font-medium">BP</th>
                      <th className="text-left pb-2 pl-3 font-medium hidden sm:table-cell">Note</th>
                      <th className="text-right pb-2 w-8"><span className="sr-only">{ui.delete}</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.05]">
                    {[...vitals].reverse().slice(0, 5).map((v) => (
                      <tr key={v.id} className="hover:bg-black/[0.015]">
                        <td className="py-2.5 text-[#5c5353] whitespace-nowrap tabular-nums">
                          {new Date(v.recordedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                        </td>
                        <td className="py-2.5 text-right font-mono tabular-nums text-[#161212]">{v.heartRate}</td>
                        <td className="py-2.5 text-right font-mono tabular-nums text-[#161212]">{v.spo2}%</td>
                        <td className="py-2.5 text-right font-mono tabular-nums text-[#161212]">{v.systolic}/{v.diastolic}</td>
                        <td className="py-2.5 pl-3 text-[#756b6b] truncate max-w-[160px] hidden sm:table-cell">{v.note || '—'}</td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => void removeVital(v.id)}
                            className="p-1 text-[#756b6b] hover:text-[#b91c1c] transition-colors"
                            aria-label={ui.delete}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>

        {/* Quick Care Services Hub */}
        <section className="lg:col-span-5 space-y-3">
          <div className="px-1 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#161212]">Care &amp; Safety Hub</h2>
            <button
              type="button"
              onClick={() => setRoute('map')}
              className="text-xs font-medium text-[#8f1622] hover:underline whitespace-nowrap"
            >
              {ui.map}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 'ai-doctor' as const, label: ui.aiDoctor, sub: '32-language triage', icon: MessageSquareHeart },
              { id: 'scanner' as const, label: ui.scanner, sub: 'Reports & Rx PDF', icon: FileScan },
              { id: 'hospitals' as const, label: ui.hospitals, sub: 'ICU & Maps search', icon: Building2 },
              { id: 'blood-bank' as const, label: ui.bloodBank, sub: 'Groups & donors', icon: Droplets },
              { id: 'doctors' as const, label: ui.doctors, sub: 'Book specialists', icon: Stethoscope },
              { id: 'health-locker' as const, label: ui.healthLocker, sub: 'Private documents', icon: FolderLock },
              { id: 'family' as const, label: ui.family, sub: 'Consent sharing', icon: Users },
              { id: 'profile' as const, label: ui.profile, sub: user ? ui.cloudSynced : ui.signIn, icon: UserRound },
            ].map((tile) => {
              const Icon = tile.icon;
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => setRoute(tile.id)}
                  className="text-left bg-white rounded-2xl border border-black/[0.08] hover:border-red-200 p-4 transition-all hover:-translate-y-0.5 flex flex-col gap-2"
                >
                  <Icon className="w-5 h-5 text-[#b91c1c]" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#161212] truncate">{tile.label}</div>
                    <div className="text-xs text-[#756b6b] truncate mt-0.5">{tile.sub}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom 3-Column Overview Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="bg-white rounded-3xl border border-black/[0.08] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[#161212]">{ui.lockerFamily}</h2>
            <button
              type="button"
              onClick={() => setRoute('profile')}
              className="text-xs font-medium text-[#8f1622] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
            >
              {ui.profile} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-black/[0.05] text-sm">
            {[
              { label: 'Saved Health Docs', val: documents.length, target: 'health-locker' as const },
              { label: 'Family Profiles', val: familyMembers.length, target: 'family' as const },
              { label: 'Emergency Contacts', val: contacts.length, target: 'sos' as const },
              { label: 'SOS Events Logged', val: sosEvents.length, target: 'history' as const },
            ].map((row) => (
              <button
                key={row.label}
                type="button"
                onClick={() => setRoute(row.target)}
                className="w-full py-2.5 flex items-center justify-between gap-3 hover:text-[#8f1622] transition-colors"
              >
                <span className="text-[#5c5353]">{row.label}</span>
                <span className="font-mono font-semibold tabular-nums text-[#161212]">{row.val}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-3xl border border-black/[0.08] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[#161212]">{ui.recentRequests}</h2>
            <button
              type="button"
              onClick={() => setRoute('history')}
              className="text-xs font-medium text-[#8f1622] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
            >
              {ui.viewAll} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {bookings.length === 0 ? (
            <p className="text-sm text-[#756b6b] py-6 leading-relaxed">
              No hospital, doctor, diagnostic, or blood requests logged yet.
            </p>
          ) : (
            <div className="divide-y divide-black/[0.05]">
              {bookings.slice(0, 4).map((b) => (
                <div key={b.id} className="py-2.5">
                  <div className="text-sm font-medium text-[#161212] truncate">{b.targetName}</div>
                  <div className="text-xs text-[#756b6b] truncate mt-0.5">
                    {b.kind} · {b.preferredDate || 'Flexible'} · {b.status}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white rounded-3xl border border-black/[0.08] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[#161212]">{ui.latestNotifications}</h2>
            <button
              type="button"
              onClick={() => setRoute('history')}
              className="text-xs font-medium text-[#8f1622] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
            >
              {ui.openInbox} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {notifications.length === 0 ? (
            <p className="text-sm text-[#756b6b] py-6 leading-relaxed">
              You are all caught up. Voice commands, SOS events, and saved updates appear here.
            </p>
          ) : (
            <div className="divide-y divide-black/[0.05]">
              {notifications.slice(0, 3).map((n) => (
                <div key={n.id} className="py-2.5">
                  <div className="text-sm font-medium text-[#161212] truncate">{n.title}</div>
                  <div className="text-xs text-[#5c5353] mt-0.5 leading-relaxed line-clamp-2">{n.body}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
