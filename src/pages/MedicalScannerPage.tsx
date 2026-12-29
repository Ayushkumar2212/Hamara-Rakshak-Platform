import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  FileScan,
  FolderPlus,
  Loader2,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  callMedicalScanner,
  fileToBase64,
  type MedicalScanResponse,
} from '../lib/api';

export function MedicalScannerPage() {
  const { profile, addDocument, setRoute } = useApp();
  const [scanType, setScanType] = useState<'auto' | 'medicine' | 'prescription' | 'report'>('auto');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MedicalScanResponse | null>(null);
  const [saved, setSaved] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    if (!picked) return;
    if (picked.size > 3 * 1024 * 1024) {
      setError('Please choose a file smaller than 3 MB (serverless upload limit).');
      return;
    }
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!allowed.includes(picked.type)) {
      setError('Supported formats: JPG, PNG, WebP, or PDF.');
      return;
    }
    setError(null);
    setResult(null);
    setSaved(false);
    setFile(picked);
    if (picked.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(picked));
    } else {
      setPreviewUrl(null);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setSaved(false);
    try {
      const base64Data = await fileToBase64(file);
      const data = await callMedicalScanner({
        base64Data,
        mimeType: file.type as 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf',
        scanType,
        language: profile.preferredLanguage,
        notes: notes.trim() || undefined,
      });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze document.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToLocker = async () => {
    if (!file || !result) return;
    const cat =
      scanType === 'medicine'
        ? 'medicine'
        : scanType === 'prescription'
          ? 'prescription'
          : 'lab-report';
    await addDocument({
      title: result.title || file.name,
      category: cat,
      fileName: file.name,
      mimeType: file.type,
      fileSizeBytes: file.size,
      aiSummary: `${result.summary} ${result.confidenceNote}`.slice(0, 1400),
      uploadedAt: new Date().toISOString(),
      localPreviewUrl: previewUrl || undefined,
    });
    setSaved(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#161212]">
          AI Medical Scanner
        </h1>
        <p className="text-sm text-[#5c5353] mt-1 max-w-[64ch]">
          Analyze medicine labels, handwritten prescriptions, lab reports, and PDF documents using Gemini multimodal extraction. Always verify dosages and values with your doctor or pharmacist.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Upload Controls */}
        <div className="lg:col-span-5 liquid-glass rounded-3xl p-6 space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-medium text-[#5c5353]">Document type</div>
            <div className="flex flex-wrap gap-1.5 p-1 bg-black/[0.04] rounded-xl">
              {([
                ['auto', 'Auto'],
                ['medicine', 'Medicine'],
                ['prescription', 'Prescription'],
                ['report', 'Lab Report / PDF'],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setScanType(id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    scanType === id
                      ? 'bg-white text-[#161212] shadow-sm'
                      : 'text-[#5c5353] hover:text-[#161212]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full rounded-2xl border-2 border-dashed border-black/[0.14] hover:border-[#b91c1c] bg-white/70 p-8 text-center transition-colors space-y-2"
          >
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Uploaded medical document preview"
                className="max-h-48 mx-auto rounded-xl object-contain"
              />
            ) : (
              <Upload className="w-8 h-8 text-[#b91c1c] mx-auto" />
            )}
            <div className="text-sm font-medium text-[#161212]">
              {file ? file.name : 'Choose Image or PDF (max 3 MB)'}
            </div>
            <div className="text-xs text-[#756b6b]">
              JPG, PNG, WebP, or PDF · Camera capture supported on mobile
            </div>
          </button>

          <label className="block text-xs text-[#5c5353] space-y-1.5">
            <span>Optional question or note</span>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Check if any value is outside reference range"
              className="w-full px-3.5 py-2.5 rounded-xl border border-black/[0.12] bg-white text-sm focus:outline-none focus:border-[#b91c1c]"
            />
          </label>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#991b1b]">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              disabled={!file || loading}
              onClick={handleAnalyze}
              className="btn-glossy-red flex-1 py-3 rounded-xl text-sm"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileScan className="w-4 h-4" />}
              {loading ? 'Analyzing...' : 'Analyze Document'}
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-glossy-white px-4 py-3 rounded-xl text-sm"
              aria-label="Capture or replace file"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Structured Extraction Results */}
        <div className="lg:col-span-7 liquid-glass-subtle rounded-3xl p-6 min-h-[360px]">
          {!result && !loading && (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-2 text-[#756b6b]">
              <FileScan className="w-10 h-10 text-[#d0c8c8]" />
              <div className="text-sm font-medium text-[#3c3434]">No scan analyzed yet</div>
              <p className="text-xs max-w-sm">
                Upload a medicine pack, prescription, or diagnostic PDF on the left to extract structured entries, cautions, and questions for your doctor.
              </p>
            </div>
          )}

          {loading && (
            <div className="py-16 text-center space-y-3 text-[#5c5353]">
              <Loader2 className="w-8 h-8 animate-spin text-[#b91c1c] mx-auto" />
              <div className="text-sm">Reading document with Gemini AI...</div>
            </div>
          )}

          {result && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-black/[0.06] pb-4">
                <div>
                  <div className="text-xs text-[#991b1b] font-medium">{result.detectedType}</div>
                  <h2 className="font-display text-2xl font-semibold text-[#161212] mt-0.5">
                    {result.title}
                  </h2>
                </div>
                <button
                  type="button"
                  disabled={saved}
                  onClick={handleSaveToLocker}
                  className={saved ? 'btn-glossy-white px-4 py-2 rounded-xl text-xs' : 'btn-glossy-red px-4 py-2 rounded-xl text-xs'}
                >
                  <FolderPlus className="w-4 h-4" />
                  {saved ? 'Saved in Locker' : 'Save to Locker'}
                </button>
              </div>

              <p className="text-sm text-[#3c3434] leading-relaxed">{result.summary}</p>

              {result.items.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-black/[0.08] text-xs text-[#756b6b]">
                        <th className="py-2 pr-3 font-medium">Item / Test</th>
                        <th className="py-2 px-3 font-medium">Value / Dose</th>
                        <th className="py-2 pl-3 font-medium">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/[0.05]">
                      {result.items.map((item, idx) => (
                        <tr key={`${item.name}-${idx}`}>
                          <td className="py-2.5 pr-3 font-medium text-[#161212]">{item.name}</td>
                          <td className="py-2.5 px-3 font-mono text-xs tabular-nums text-[#3c3434]">
                            {item.valueOrDose}
                          </td>
                          <td className="py-2.5 pl-3 text-xs text-[#5c5353]">
                            <span
                              className={
                                item.attention === 'high'
                                  ? 'text-[#b91c1c] font-semibold'
                                  : item.attention === 'watch'
                                    ? 'text-amber-700 font-medium'
                                    : ''
                              }
                            >
                              {item.attention !== 'normal' ? `[${item.attention.toUpperCase()}] ` : ''}
                            </span>
                            {item.note}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {result.warnings.length > 0 && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#991b1b]">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Cautions &amp; Verification Notes</span>
                  </div>
                  <ul className="list-disc pl-5 text-xs text-[#7f1d1d] space-y-1">
                    {result.warnings.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.questionsForDoctor.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-[#161212]">Questions to ask your doctor</div>
                  <ul className="list-disc pl-5 text-xs text-[#5c5353] space-y-1">
                    {result.questionsForDoctor.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-3 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-3 text-xs text-[#756b6b]">
                <span>{result.confidenceNote}</span>
                {saved && (
                  <button
                    type="button"
                    onClick={() => setRoute('health-locker')}
                    className="text-[#991b1b] font-medium hover:underline"
                  >
                    Open Health Locker
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
