import type { LanguageCode } from '../types/healthcare';
import { getLanguageMeta, isDevanagariOrBihar } from './languages';

export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

export function getSpeechRecognition(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function getRecognitionLang(lang: LanguageCode): string {
  return getLanguageMeta(lang).sttLocale;
}

export function getRecognitionFallbackLang(activeLang: string): string | null {
  if (activeLang === 'en-IN') return 'en-US';
  if (activeLang === 'en-US') return null;
  if (activeLang !== 'hi-IN') return 'hi-IN';
  return 'en-IN';
}

// Module-level references prevent Chrome from GC-ing active utterances or leaking stale timers
let activeUtterance: SpeechSynthesisUtterance | null = null;
let speakStartTimer: number | null = null;
let speakSafetyTimer: number | null = null;
let speakSessionId = 0;

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  try {
    // Trigger eager voice list population in Chromium browsers
    window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', () => {
      window.speechSynthesis.getVoices();
    });
  } catch {
    // ignore
  }
}

function clearSpeakTimers() {
  if (speakStartTimer !== null) {
    window.clearTimeout(speakStartTimer);
    speakStartTimer = null;
  }
  if (speakSafetyTimer !== null) {
    window.clearTimeout(speakSafetyTimer);
    speakSafetyTimer = null;
  }
}

function pickPreferredVoice(voices: SpeechSynthesisVoice[], lang: LanguageCode): SpeechSynthesisVoice | undefined {
  const lower = (s: string) => s.toLowerCase();
  const meta = getLanguageMeta(lang);
  const target = lower(meta.ttsLocale);
  const prefix = target.split('-')[0];
  const fallback = meta.fallbackLocale ? lower(meta.fallbackLocale) : '';

  // Prefer clear, bright / female voices for crisp high-pitch legibility
  const isBrightVoice = (v: SpeechSynthesisVoice) =>
    /google|swara|lekha|heera|veena|aditi|neerja|kalpana|samantha|zira|aria|jenny|female|natural/i.test(v.name);

  const pickFrom = (list: SpeechSynthesisVoice[]) =>
    list.find(isBrightVoice) || list[0];

  const exactList = voices.filter((v) => lower(v.lang) === target);
  if (exactList.length > 0) return pickFrom(exactList);

  const sameLangList = voices.filter((v) => lower(v.lang).startsWith(prefix));
  if (sameLangList.length > 0) return pickFrom(sameLangList);

  if (isDevanagariOrBihar(lang) || lang === 'auto') {
    const hiList = voices.filter((v) => lower(v.lang) === 'hi-in' || lower(v.lang).startsWith('hi'));
    if (hiList.length > 0) return pickFrom(hiList);
  }

  if (fallback) {
    const fbList = voices.filter(
      (v) => lower(v.lang) === fallback || lower(v.lang).startsWith(fallback.split('-')[0]),
    );
    if (fbList.length > 0) return pickFrom(fbList);
  }

  const enInList = voices.filter((v) => lower(v.lang).startsWith('en-in'));
  if (enInList.length > 0) return pickFrom(enInList);

  const enList = voices.filter((v) => lower(v.lang).startsWith('en'));
  if (enList.length > 0) return pickFrom(enList);

  return voices[0];
}

export const DEFAULT_SPEECH_PITCH = 1.38;

export function speakText(
  text: string,
  lang: LanguageCode,
  rate = 1.0,
  onStart?: () => void,
  onEnd?: () => void,
  pitch = DEFAULT_SPEECH_PITCH,
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return false;
  }

  try {
    const cleaned = text.replace(/[#*_`~]/g, '').replace(/\s+/g, ' ').trim();
    if (!cleaned) {
      onEnd?.();
      return false;
    }

    const session = ++speakSessionId;
    clearSpeakTimers();
    const synth = window.speechSynthesis;
    const wasBusy = synth.speaking || synth.pending;
    if (wasBusy) {
      synth.cancel();
    }

    const safeRate = Math.min(2, Math.max(0.6, rate));
    const safePitch = Math.min(1.85, Math.max(0.8, pitch));
    let settled = false;
    const finish = () => {
      if (settled || session !== speakSessionId) return;
      settled = true;
      clearSpeakTimers();
      activeUtterance = null;
      onEnd?.();
    };

    const launch = () => {
      if (session !== speakSessionId) return;
      const utterance = new SpeechSynthesisUtterance(cleaned);
      const voices = synth.getVoices();
      const preferred = pickPreferredVoice(voices, lang);
      // Match utterance.lang to the installed voice's locale so regional codes like
      // bho-IN / mai-IN never silence Chromium/Android TTS when falling back to hi-IN.
      if (preferred) {
        utterance.voice = preferred;
        utterance.lang = preferred.lang;
      } else {
        utterance.lang = isDevanagariOrBihar(lang) ? 'hi-IN' : getLanguageMeta(lang).ttsLocale;
      }
      utterance.rate = safeRate;
      utterance.pitch = safePitch;
      utterance.volume = 1.0;

      utterance.onstart = () => {
        if (session !== speakSessionId) return;
        onStart?.();
      };
      utterance.onend = finish;
      utterance.onerror = finish;

      activeUtterance = utterance;
      onStart?.();
      try {
        synth.resume();
      } catch {
        // ignore
      }
      synth.speak(utterance);

      // Safeguard against Chrome/Safari silently dropping utterance.onend
      const maxDurationMs = Math.max(4500, Math.min(35000, Math.round((cleaned.length * 115) / safeRate) + 2500));
      speakSafetyTimer = window.setTimeout(finish, maxDurationMs);
    };

    if (wasBusy) {
      // Short pause after cancel() avoids Chromium swallowing the new utterance
      speakStartTimer = window.setTimeout(launch, 65);
    } else {
      launch();
    }
    return true;
  } catch {
    onEnd?.();
    return false;
  }
}

export function stopSpeaking() {
  speakSessionId++;
  clearSpeakTimers();
  activeUtterance = null;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function playSoftAlertTone(type: 'tick' | 'sos' | 'confirm' = 'tick') {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'sos') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1046.5, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(1567.98, ctx.currentTime + 0.16);
      gain.gain.setValueAtTime(0.085, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.34);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } else if (type === 'confirm') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(783.99, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1318.51, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.075, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
      osc.start();
      osc.stop(ctx.currentTime + 0.21);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1318.51, ctx.currentTime);
      gain.gain.setValueAtTime(0.055, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    }

    window.setTimeout(() => ctx.close().catch(() => {}), 500);
  } catch {
    // audio unavailable
  }
}
