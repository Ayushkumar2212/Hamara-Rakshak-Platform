import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Loader2,
  ScanEye,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { callSkinAnalyzer, type SkinScanResponse } from '../lib/api';

export function SkinAnalyzerPage() {
  const { profile, setRoute } = useApp();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [base64Data, setBase64Data] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg');
  const [duration, setDuration] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SkinScanResponse | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Camera capture is unavailable in this browser. Please upload a skin photo instead.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      setError('Camera permission denied or unavailable. Please upload a photo instead.');
    }
  };

  const captureFrame = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    setPreviewUrl(dataUrl);
    setBase64Data(dataUrl.split(',')[1]);
    setMimeType('image/jpeg');
    setResult(null);
    stopCamera();
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please upload a JPG, PNG, or WebP photograph.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setError('Image must be smaller than 3 MB (serverless upload limit).');
      return;
    }
    stopCamera();
    setError(null);
    setResult(null);
    setMimeType(file.type as 'image/jpeg' | 'image/png' | 'image/webp');
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || '');
      setPreviewUrl(url);
      setBase64Data(url.split(',')[1]);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!base64Data) return;
    setLoading(true);
    setError(null);
    try {
      const res = await callSkinAnalyzer({
        base64Data,
        mimeType,
        language: profile.preferredLanguage,
        duration: duration.trim() || undefined,
        symptoms: symptoms.trim() || undefined,
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze photo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#161212]">
          AI Skin Analyzer
        </h1>
        <p className="text-sm text-[#5c5353] mt-1 max-w-[64ch]">
          Capture a well-lit close-up or upload an image for structured visual observations. Phone photos cannot replace an in-person dermatology exam or biopsy.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 liquid-glass rounded-3xl p-6 space-y-4">
          {cameraActive ? (
            <div className="relative rounded-2xl overflow-hidden bg-black aspect-[4/3]">
              <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
              <div className="absolute bottom-3 inset-x-0 flex justify-center gap-3">
                <button type="button" onClick={captureFrame} className="btn-glossy-red px-5 py-2.5 rounded-xl text-xs">
                  Capture Photo
                </button>
                <button type="button" onClick={stopCamera} className="btn-glossy-white px-4 py-2.5 rounded-xl text-xs">
                  <X className="w-4 h-4" />
                  Close
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-black/[0.1] bg-white/80 aspect-[4/3] flex items-center justify-center overflow-hidden p-3">
              {previewUrl ? (
                <img src={previewUrl} alt="Skin area for visual analysis" className="w-full h-full object-contain rounded-xl" />
              ) : (
                <div className="text-center space-y-2 text-[#756b6b]">
                  <ScanEye className="w-9 h-9 mx-auto text-[#d0c8c8]" />
                  <div className="text-xs">Use natural daylight and steady focus</div>
                </div>
              )}
            </div>
          )}

          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleUpload}
            className="hidden"
          />

          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={startCamera} className="btn-glossy-white py-2.5 rounded-xl text-xs">
              <Camera className="w-4 h-4 text-[#b91c1c]" />
              Use Camera
            </button>
            <button type="button" onClick={() => fileRef.current?.click()} className="btn-glossy-white py-2.5 rounded-xl text-xs">
              <Upload className="w-4 h-4" />
              Upload Photo
            </button>
          </div>

          <label className="block text-xs text-[#5c5353] space-y-1">
            <span>How long has it been visible?</span>
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="e.g. 4 days"
              className="w-full px-3 py-2 rounded-xl border border-black/[0.12] bg-white text-sm focus:outline-none focus:border-[#b91c1c]"
            />
          </label>
          <label className="block text-xs text-[#5c5353] space-y-1">
            <span>Associated symptoms</span>
            <input
              type="text"
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="e.g. mild itching, dry skin, no fever"
              className="w-full px-3 py-2 rounded-xl border border-black/[0.12] bg-white text-sm focus:outline-none focus:border-[#b91c1c]"
            />
          </label>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#991b1b]">
              {error}
            </div>
          )}

          <button
            type="button"
            disabled={!base64Data || loading}
            onClick={handleAnalyze}
            className="btn-glossy-red w-full py-3 rounded-xl text-sm"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ScanEye className="w-4 h-4" />}
            {loading ? 'Analyzing Image...' : 'Run Skin Triage'}
          </button>
        </div>

        <div className="lg:col-span-7 liquid-glass-subtle rounded-3xl p-6 min-h-[360px]">
          {!result && !loading && (
            <div className="h-full py-16 text-center space-y-2 text-[#756b6b]">
              <ScanEye className="w-10 h-10 mx-auto text-[#d0c8c8]" />
              <div className="text-sm font-medium text-[#3c3434]">Ready for visual review</div>
              <p className="text-xs max-w-sm mx-auto">
                Upload or capture a clear photo to review objective visual features, possible categories to discuss with a dermatologist, and urgent warning signs.
              </p>
            </div>
          )}

          {loading && (
            <div className="py-16 text-center space-y-3 text-[#5c5353]">
              <Loader2 className="w-8 h-8 animate-spin text-[#b91c1c] mx-auto" />
              <div className="text-sm">Reviewing visual features with Gemini AI...</div>
            </div>
          )}

          {result && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4 border-b border-black/[0.06] pb-3">
                <h2 className="font-display text-2xl font-semibold text-[#161212]">
                  Visual Triage Summary
                </h2>
                <span
                  className={`text-xs font-semibold uppercase ${
                    result.urgency === 'high'
                      ? 'text-[#b91c1c]'
                      : result.urgency === 'moderate'
                        ? 'text-amber-700'
                        : 'text-[#5c5353]'
                  }`}
                >
                  Urgency: {result.urgency}
                </span>
              </div>

              <p className="text-sm text-[#3c3434] leading-relaxed">{result.visualSummary}</p>

              {result.possibleCategories.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#161212]">
                    Possibilities to discuss with a dermatologist
                  </div>
                  <div className="space-y-2">
                    {result.possibleCategories.map((c) => (
                      <div key={c.label} className="p-3 rounded-xl bg-white border border-black/[0.06]">
                        <div className="text-sm font-semibold text-[#161212]">{c.label}</div>
                        <div className="text-xs text-[#5c5353] mt-0.5">{c.rationale}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.generalCareSteps.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-[#161212]">General skin-care guidance</div>
                  <ul className="list-disc pl-5 text-xs text-[#5c5353] space-y-1">
                    {result.generalCareSteps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.redFlags.length > 0 && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#991b1b]">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Seek prompt medical evaluation if you notice</span>
                  </div>
                  <ul className="list-disc pl-5 text-xs text-[#7f1d1d] space-y-1">
                    {result.redFlags.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-3 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#756b6b]">{result.imageQualityNote}</span>
                <button
                  type="button"
                  onClick={() => setRoute('doctors')}
                  className="btn-glossy-white px-4 py-2 rounded-xl text-xs"
                >
                  Find a Dermatologist
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
