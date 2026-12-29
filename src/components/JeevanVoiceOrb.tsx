import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Accessibility,
  Check,
  Mic,
  MicOff,
  Repeat2,
  Send,
  ShieldAlert,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  SAMPLE_BLOOD_BANKS,
  SAMPLE_DIAGNOSTICS,
  SAMPLE_DOCTORS,
  SAMPLE_HOSPITALS,
} from '../data/directory';
import { callVoiceAssistant } from '../lib/api';
import { getUI } from '../lib/i18n';
import {
  detectLanguageFromText,
  isDevanagariOrBihar,
  isValidLanguageCode,
} from '../lib/languages';
import {
  DEFAULT_SPEECH_PITCH,
  getRecognitionFallbackLang,
  getRecognitionLang,
  getSpeechRecognition,
  playSoftAlertTone,
  speakText,
  stopSpeaking,
  type SpeechRecognitionLike,
} from '../lib/speech';
import {
  matchLocalVoiceIntent,
  VOICE_PAGE_DESCRIPTIONS,
  voiceRegistry,
} from '../lib/voiceRegistry';
import type { AppRoute, BloodGroup, LanguageCode, VoiceAction } from '../types/healthcare';
import { JeevanFlameOrb3D, type FlameOrbState } from './JeevanFlameOrb3D';
import { LanguagePicker } from './LanguagePicker';

interface LogEntry {
  id: string;
  sender: 'user' | 'jeevan';
  text: string;
}

const VALID_ROUTES: AppRoute[] = [
  'landing',
  'auth',
  'dashboard',
  'sos',
  'ai-doctor',
  'scanner',
  'hospitals',
  'blood-bank',
  'doctors',
  'diagnostics',
  'skin-analyzer',
  'health-locker',
  'profile',
  'family',
  'map',
  'history',
  'settings',
];

const SESSION_TIMEOUT_MS = 90_000;

const STATE_TEXT: Record<FlameOrbState, { en: string; hi: string; hinglish: string }> = {
  idle: { en: 'Ready', hi: 'तैयार', hinglish: 'Ready' },
  listening: { en: 'Listening', hi: 'सुन रहा हूं', hinglish: 'Sun raha hoon' },
  thinking: { en: 'Thinking', hi: 'सोच रहा हूं', hinglish: 'Soch raha hoon' },
  speaking: { en: 'Speaking', hi: 'बोल रहा हूं', hinglish: 'Bol raha hoon' },
  executing: { en: 'Executing', hi: 'कार्य कर रहा हूं', hinglish: 'Action kar raha hoon' },
  success: { en: 'Done', hi: 'पूरा हुआ', hinglish: 'Ho gaya' },
  error: { en: 'Needs attention', hi: 'त्रुटि', hinglish: 'Error' },
};

export function JeevanVoiceOrb() {
  const {
    route,
    setRoute,
    goBack,
    profile,
    updateProfile,
    accessibility,
    updateAccessibility,
    announce,
    documents,
    setVoiceFilters,
    setAutoStartSOSCountdown,
    addBooking,
    addNotification,
    showToast,
  } = useApp();

  const [open, setOpen] = useState(false);
  const [orbState, setOrbState] = useState<FlameOrbState>('idle');
  const [continuousMode, setContinuousMode] = useState(true);
  const [audioLevel, setAudioLevel] = useState(0);
  const [input, setInput] = useState('');
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 'welcome',
      sender: 'jeevan',
      text: getUI(profile.preferredLanguage).voiceWelcome,
    },
  ]);
  const [pendingConfirm, setPendingConfirm] = useState<VoiceAction[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const recSessionRef = useRef(0);
  const transcriptRef = useRef('');
  const submittedRef = useRef(false);
  const lastReplyRef = useRef<string>(getUI(profile.preferredLanguage).voiceWelcome);
  const logsEndRef = useRef<HTMLDivElement | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const continuousRef = useRef(false);
  const openRef = useRef(false);
  const lastSpokenRouteRef = useRef<AppRoute>(route);

  const lang = profile.preferredLanguage;
  const ui = getUI(lang);
  const isHindiLike = isDevanagariOrBihar(lang);
  const effectiveContinuous = continuousMode || accessibility.handsFreeMode;

  useEffect(() => {
    continuousRef.current = effectiveContinuous;
  }, [effectiveContinuous]);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [logs.length, pendingConfirm.length, interimTranscript]);

  // Smooth procedural orb level pulse during listening/speaking without claiming getUserMedia
  // (avoids microphone contention that aborts SpeechRecognition on Android Chrome, Safari & iframes).
  useEffect(() => {
    if (orbState !== 'listening' && orbState !== 'speaking') {
      setAudioLevel(0);
      return;
    }
    let phase = 0;
    const timer = window.setInterval(() => {
      phase += orbState === 'speaking' ? 0.45 : 0.3;
      const level = 0.28 + Math.abs(Math.sin(phase)) * (orbState === 'speaking' ? 0.56 : 0.42);
      setAudioLevel(level);
    }, 85);
    return () => window.clearInterval(timer);
  }, [orbState]);

  const clearSessionTimer = useCallback(() => {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const abortRecognition = useCallback(() => {
    recSessionRef.current += 1;
    clearSessionTimer();
    const current = recRef.current;
    recRef.current = null;
    if (current) {
      try {
        current.onresult = null;
        current.onerror = null;
        current.onend = null;
        current.abort();
      } catch {
        // ignore
      }
    }
    transcriptRef.current = '';
    submittedRef.current = false;
    setInterimTranscript('');
  }, [clearSessionTimer]);

  useEffect(() => {
    return () => {
      abortRecognition();
      stopSpeaking();
    };
  }, [abortRecognition]);

  // Spoken page description when Hands-Free Mode is active and route changes
  useEffect(() => {
    if (route === lastSpokenRouteRef.current) return;
    lastSpokenRouteRef.current = route;
    const desc = VOICE_PAGE_DESCRIPTIONS[route]?.[lang] || VOICE_PAGE_DESCRIPTIONS[route]?.en;
    if (desc) {
      announce(desc);
      if (accessibility.handsFreeMode && profile.autoSpeak) {
        speakText(
          desc,
          lang,
          profile.speechRate,
          () => setOrbState('speaking'),
          () => setOrbState('idle'),
          profile.speechPitch ?? DEFAULT_SPEECH_PITCH,
        );
      }
    }
  }, [route, lang, accessibility.handsFreeMode, profile.autoSpeak, profile.speechRate, profile.speechPitch, announce]);

  const setTransientState = useCallback((next: 'success' | 'error') => {
    setOrbState(next);
    window.setTimeout(() => {
      setOrbState((cur) => (cur === next ? 'idle' : cur));
    }, 1800);
  }, []);

  const readCurrentPage = useCallback((): string => {
    const desc = VOICE_PAGE_DESCRIPTIONS[route]?.[lang] || VOICE_PAGE_DESCRIPTIONS[route]?.en;
    const main = document.querySelector('main');
    const heading = main?.querySelector('h1, h2')?.textContent?.trim();
    const firstItems = Array.from(main?.querySelectorAll('h2, h3') ?? [])
      .map((el) => el.textContent?.trim())
      .filter(Boolean)
      .slice(0, 4)
      .join(', ');
    if (heading && firstItems && firstItems !== heading) {
      return `${desc} Current heading: ${heading}. Sections on screen: ${firstItems}.`;
    }
    return desc;
  }, [route, lang]);

  const startListeningRef = useRef<(langOverride?: string, isFallback?: boolean) => void>(() => {});

  const speakAndContinue = useCallback(
    (text: string, allowAutoListen = true, langOverride?: LanguageCode) => {
      const cleaned = text.trim();
      if (!cleaned) {
        setTransientState('success');
        return;
      }
      lastReplyRef.current = cleaned;
      announce(cleaned);

      if (!profile.autoSpeak) {
        setTransientState('success');
        return;
      }

      // Soft visual pulse if TTS unsupported
      const started = speakText(
        cleaned,
        langOverride || lang,
        profile.speechRate,
        () => setOrbState('speaking'),
        () => {
          setOrbState('idle');
          if (allowAutoListen && continuousRef.current && openRef.current) {
            window.setTimeout(() => {
              if (continuousRef.current && openRef.current) {
                startListeningRef.current();
              }
            }, 420);
          }
        },
        profile.speechPitch ?? DEFAULT_SPEECH_PITCH,
      );
      if (!started) {
        setTransientState('success');
      }
    },
    [profile.autoSpeak, profile.speechRate, profile.speechPitch, lang, announce, setTransientState],
  );

  const executeSafeAction = useCallback(
    async (action: { name: string; args: Record<string, unknown> }): Promise<string | void> => {
      setOrbState('executing');
      const a = action.args;

      // Allow external pages/modules to override via centralized registry
      const customResult = await voiceRegistry.execute(action.name, a);
      if (customResult) return customResult;

      switch (action.name) {
        case 'navigate_to': {
          const target = String(a.page || '') as AppRoute;
          if (VALID_ROUTES.includes(target)) {
            setRoute(target);
            showToast(`Opened ${target.replace(/-/g, ' ')}`);
            return VOICE_PAGE_DESCRIPTIONS[target]?.[lang];
          }
          break;
        }
        case 'go_back': {
          goBack();
          showToast('Returned to previous page');
          break;
        }
        case 'scroll_page': {
          const dir = String(a.direction || 'down');
          if (dir === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
          else if (dir === 'bottom') window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
          else if (dir === 'up') window.scrollBy({ top: -window.innerHeight * 0.7, behavior: 'smooth' });
          else window.scrollBy({ top: window.innerHeight * 0.7, behavior: 'smooth' });
          break;
        }
        case 'read_page': {
          return readCurrentPage();
        }
        case 'search_hospitals': {
          setVoiceFilters({
            hospitalQuery: String(a.query || ''),
            hospitalIcuOnly: Boolean(a.icuOnly),
          });
          setRoute('hospitals');
          const top = SAMPLE_HOSPITALS[0];
          return lang === 'hi'
            ? `अस्पताल सूची खोल दी गई है। पहला नमूना विकल्प है ${top.name}, क्षेत्र ${top.area}। लाइव उपलब्धता के लिए कृपया कॉल या मैप्स खोज का उपयोग करें।`
            : `Opened Hospital Finder. First sample listing is ${top.name} in ${top.area}. Use Maps Search or call directly to verify live bed availability.`;
        }
        case 'search_blood_banks': {
          const group = String(a.bloodGroup || 'ALL') as BloodGroup | 'ALL';
          setVoiceFilters({
            bloodGroup: group,
            bloodQuery: String(a.query || ''),
          });
          setRoute('blood-bank');
          const matching = group === 'ALL'
            ? SAMPLE_BLOOD_BANKS
            : SAMPLE_BLOOD_BANKS.filter((b) => b.groupsListed.includes(group));
          const first = matching[0];
          return first
            ? lang === 'hi'
              ? `${group} ब्लड बैंक सूची खोली गई है। पहला नमूना केंद्र ${first.name}, नंबर ${first.phone}। कृपया स्टॉक की पुष्टि कॉल करके करें।`
              : `Filtered Blood Banks for ${group}. First sample listing is ${first.name}, phone ${first.phone}. Please confirm real-time stock by phone.`
            : `Filtered Blood Banks for ${group}. Please call the blood centres listed or use Maps Search to check stock.`;
        }
        case 'search_doctors': {
          setVoiceFilters({
            doctorSpecialty: String(a.specialty || 'ALL'),
            doctorQuery: String(a.query || ''),
          });
          setRoute('doctors');
          const firstDoc = SAMPLE_DOCTORS[0];
          return `Opened Doctor Finder filtered by ${String(a.specialty || 'all specialties')}. Sample option: ${firstDoc.name}.`;
        }
        case 'search_diagnostics': {
          setVoiceFilters({ diagnosticQuery: String(a.query || '') });
          setRoute('diagnostics');
          const firstTest = SAMPLE_DIAGNOSTICS[0];
          return `Opened Diagnostic Test Finder. Sample test available: ${firstTest.name}.`;
        }
        case 'select_result': {
          const idx = Math.max(0, (Number(a.index) || 1) - 1);
          const field = String(a.field || 'summary');
          const cat = String(a.category || (route === 'blood-bank' ? 'blood_bank' : route === 'doctors' ? 'doctor' : 'hospital'));

          if (cat === 'blood_bank') {
            const b = SAMPLE_BLOOD_BANKS[idx] || SAMPLE_BLOOD_BANKS[0];
            return field === 'phone'
              ? lang === 'hi'
                ? `${b.name} का नंबर है ${b.phone}। यह नमूना निर्देशिका रिकॉर्ड है।`
                : `The contact number for ${b.name} is ${b.phone}. This is a sample directory listing.`
              : `${b.name}, ${b.area}, open ${b.hours}, phone ${b.phone}.`;
          }
          if (cat === 'doctor') {
            const d = SAMPLE_DOCTORS[idx] || SAMPLE_DOCTORS[0];
            return `${d.name}, ${d.specialty}, next indicative slot ${d.nextSlot}, fee ₹${d.consultationFeeInr}.`;
          }
          const h = SAMPLE_HOSPITALS[idx] || SAMPLE_HOSPITALS[0];
          return field === 'phone'
            ? lang === 'hi'
              ? `${h.name} का संपर्क नंबर है ${h.phone}। कृपया लाइव बेड उपलब्धता कॉल करके सत्यापित करें।`
              : `The contact number for ${h.name} is ${h.phone}. Please call to verify real-time availability.`
            : `${h.name}, ${h.area}, phone ${h.phone}. ${h.sampleBedsNote}.`;
        }
        case 'read_health_document': {
          setRoute('health-locker');
          const q = String(a.query || '').toLowerCase();
          const match =
            documents.find((d) => d.title.toLowerCase().includes(q) || d.category.includes(q)) ||
            documents[0];
          if (!match) {
            return lang === 'hi'
              ? 'आपका हेल्थ लॉकर अभी खाली है। कृपया AI मेडिकल स्कैनर या हेल्थ लॉकर में अपनी ब्लड रिपोर्ट अपलोड करें।'
              : 'No saved medical documents are in your Health Locker yet. Please upload a report in Medical Scanner or Health Locker so I can explain it aloud.';
          }
          return lang === 'hi'
            ? `दस्तावेज़: ${match.title}। सारांश: ${match.aiSummary || 'इस दस्तावेज़ का AI सारांश अभी उपलब्ध नहीं है।' }। यह चिकित्सा निदान नहीं है; कृपया अपने डॉक्टर से परामर्श लें।`
            : `Document: ${match.title}. Summary: ${match.aiSummary || 'No summary saved yet.'} Note: this explanation is informational and not a medical diagnosis.`;
        }
        case 'fill_form_field': {
          const field = String(a.field || '');
          const value = String(a.value || '').trim();
          if (!value) break;
          if (field === 'bloodGroup' && ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].includes(value.toUpperCase())) {
            await updateProfile({ bloodGroup: value.toUpperCase() as BloodGroup });
            return `Updated your blood group to ${value.toUpperCase()}.`;
          }
          if (field === 'age') {
            await updateProfile({ age: value.slice(0, 12) });
            return `Updated your age to ${value}.`;
          }
          if (field === 'phone') {
            await updateProfile({ phone: value.slice(0, 32) });
            return `Updated your phone number.`;
          }
          if (field === 'allergies') {
            await updateProfile({ allergies: value.slice(0, 300) });
            return `Saved allergies note: ${value}.`;
          }
          if (field === 'emergencyNote') {
            await updateProfile({ emergencyNote: value.slice(0, 400) });
            return `Saved emergency note.`;
          }
          break;
        }
        case 'manage_contacts': {
          const page = a.page === 'family' ? 'family' : 'sos';
          setRoute(page);
          break;
        }
        case 'update_settings': {
          const patch: Partial<typeof profile> = {};
          if (typeof a.language === 'string' && isValidLanguageCode(a.language)) {
            patch.preferredLanguage = a.language;
          }
          if (typeof a.autoSpeak === 'boolean') patch.autoSpeak = a.autoSpeak;
          if (typeof a.shakeEnabled === 'boolean') patch.shakeEnabled = a.shakeEnabled;
          if (typeof a.speechRate === 'number') {
            patch.speechRate = Math.min(1.8, Math.max(0.6, a.speechRate));
          }
          await updateProfile(patch);
          showToast('Updated assistant preferences.');
          break;
        }
        case 'update_accessibility': {
          const patch: Partial<typeof accessibility> = {};
          if (typeof a.handsFreeMode === 'boolean') {
            patch.handsFreeMode = a.handsFreeMode;
            if (a.handsFreeMode) {
              setContinuousMode(true);
              await updateProfile({ autoSpeak: true });
            } else {
              setContinuousMode(false);
            }
          }
          if (typeof a.highContrast === 'boolean') patch.highContrast = a.highContrast;
          if (typeof a.largeText === 'boolean') patch.largeText = a.largeText;
          updateAccessibility(patch);
          showToast('Accessibility settings updated.');
          break;
        }
        case 'control_speech': {
          const cmd = String(a.command || '');
          if (cmd === 'stop_speaking') {
            stopSpeaking();
            setOrbState('idle');
            return '';
          }
          if (cmd === 'stop_listening') {
            abortRecognition();
            setContinuousMode(false);
            updateAccessibility({ handsFreeMode: false });
            setOrbState('idle');
            return '';
          }
          if (cmd === 'repeat') {
            return lastReplyRef.current;
          }
          if (cmd === 'mute') {
            stopSpeaking();
            await updateProfile({ autoSpeak: false });
            return '';
          }
          if (cmd === 'unmute') {
            await updateProfile({ autoSpeak: true });
            return 'Voice replies turned back on.';
          }
          break;
        }
        default:
          break;
      }

      if (action.name !== 'control_speech' && action.name !== 'scroll_page') {
        addNotification({
          title: 'HAMARA RAKSHAK AI executed command',
          body: `Action: ${action.name.replace(/_/g, ' ')}`,
          category: 'voice',
        }).catch(() => {});
      }
      return undefined;
    },
    [
      route,
      lang,
      documents,
      profile,
      accessibility,
      setRoute,
      goBack,
      setVoiceFilters,
      updateProfile,
      updateAccessibility,
      addNotification,
      showToast,
      readCurrentPage,
      abortRecognition,
    ],
  );

  const handleConfirmAction = async (action: VoiceAction) => {
    setPendingConfirm((prev) => prev.filter((p) => p.id !== action.id));
    playSoftAlertTone('confirm');

    if (action.name === 'prepare_emergency_sos') {
      setVoiceFilters({ sosReason: String(action.args.reason || 'Voice SOS request') });
      setAutoStartSOSCountdown(true);
      setRoute('sos');
      setOpen(false);
      showToast('1-minute Emergency SOS siren started.');
      speakAndContinue(
        lang === 'hi'
          ? 'इमरजेंसी SOS का 1 मिनट का सायरन शुरू कर दिया गया है। आप इसे कभी भी बंद कर सकते हैं।'
          : 'Emergency SOS 1-minute siren started. You can cancel and stop the siren at any time.',
        false,
      );
    } else if (action.name === 'share_location') {
      setRoute('sos');
      showToast('Location sharing screen opened — tap Capture GPS to confirm.');
      speakAndContinue(
        'Opened Emergency SOS location controls. Please approve the browser location prompt to capture GPS coordinates.',
        false,
      );
    } else if (action.name === 'request_booking') {
      const kind = (['hospital', 'doctor', 'diagnostic', 'blood'].includes(String(action.args.kind))
        ? String(action.args.kind)
        : 'hospital') as 'hospital' | 'doctor' | 'diagnostic' | 'blood';
      await addBooking({
        kind,
        targetName: String(action.args.targetName || 'Requested Facility'),
        detail: String(action.args.detail || 'Drafted via HAMARA RAKSHAK AI voice assistant'),
        preferredDate: new Date().toISOString().slice(0, 10),
        slot: 'Earliest available',
        status: 'requested',
        source: 'voice-assistant',
        createdAt: new Date().toISOString(),
      });
      setRoute('history');
      speakAndContinue(
        `Saved a ${kind} request draft for ${String(action.args.targetName || 'the selected facility')}. Remember to call the facility to confirm availability.`,
        false,
      );
    }
  };

  const handleRejectAction = (id: string) => {
    setPendingConfirm((prev) => prev.filter((p) => p.id !== id));
    showToast('Action cancelled.');
    speakAndContinue(lang === 'hi' ? 'यह कार्य रद्द कर दिया गया है।' : 'Action cancelled.', false);
  };

  const sendCommand = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text) return;
      setError(null);
      setLastFailedPrompt(null);
      setInterimTranscript('');
      setInput('');
      setLogs((prev) => [...prev.slice(-14), { id: `u-${Date.now()}`, sender: 'user', text }]);
      setOrbState('thinking');

      const effectiveLang = detectLanguageFromText(text, lang);

      // 1. Check instant local safety/accessibility/offline matcher first
      const local = matchLocalVoiceIntent(text, effectiveLang);
      if (local.handled) {
        let extraSpeech = '';
        const confirmQueue: VoiceAction[] = [];

        for (const act of local.actions) {
          if (act.requiresConfirmation) {
            confirmQueue.push({
              id: `loc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              name: act.name,
              args: act.args,
              requiresConfirmation: true,
            });
          } else {
            const spoken = await executeSafeAction(act);
            if (spoken) extraSpeech = spoken;
          }
        }

        if (confirmQueue.length > 0) {
          setPendingConfirm((prev) => [...prev, ...confirmQueue]);
        }

        const finalReply = (local.reply || extraSpeech).trim();
        const isSilence = local.actions.some(
          (a) => a.name === 'control_speech' && ['stop_speaking', 'stop_listening', 'mute'].includes(String(a.args.command)),
        );
        if (finalReply) {
          setLogs((prev) => [...prev.slice(-14), { id: `j-${Date.now()}`, sender: 'jeevan', text: finalReply }]);
          speakAndContinue(finalReply, !isSilence && confirmQueue.length === 0, effectiveLang);
        } else {
          setOrbState('idle');
        }
        return;
      }

      // 2. Call Gemini structured function calling endpoint with session history
      try {
        const res = await callVoiceAssistant({
          transcript: text,
          language: effectiveLang,
          currentPage: route,
          handsFreeMode: accessibility.handsFreeMode,
          history: logs.slice(-6).map((l) => ({
            role: l.sender === 'user' ? 'user' : 'assistant',
            text: l.text,
          })),
        });

        const autoActions = res.actions.filter((a) => !a.requiresConfirmation);
        const gatedActions = res.actions.filter((a) => a.requiresConfirmation);
        let extraSpoken = '';

        for (const act of autoActions) {
          const out = await executeSafeAction(act);
          if (out) extraSpoken = out;
        }
        if (gatedActions.length > 0) {
          setPendingConfirm((prev) => [...prev, ...gatedActions]);
        }

        const finalText = (
          extraSpoken ||
          res.reply ||
          (isDevanagariOrBihar(effectiveLang)
            ? 'आपका अनुरोध समझ लिया गया है, लेकिन अभी कोई अतिरिक्त कार्रवाई आवश्यक नहीं थी।'
            : 'I heard you. Try saying a screen name like Hospitals, Blood Bank, AI Doctor, Profile, or Emergency SOS.')
        ).trim();
        setLogs((prev) => [...prev.slice(-14), { id: `j-${Date.now()}`, sender: 'jeevan', text: finalText }]);
        speakAndContinue(finalText, gatedActions.length === 0, effectiveLang);
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Unable to reach HAMARA RAKSHAK AI right now. Manual SOS and navigation remain available.';
        setError(msg);
        setLastFailedPrompt(text);
        setOrbState('error');
        const friendly =
          isDevanagariOrBihar(effectiveLang)
            ? 'अभी AI सेवा से संपर्क नहीं हो पाया। आप सीधे "अस्पताल", "ब्लड बैंक", "AI डॉक्टर", "प्रोफ़ाइल" या "इमरजेंसी SOS" बोल सकते हैं।'
            : 'Could not reach the AI service right now. Built-in voice navigation (Hospitals, Blood Bank, AI Doctor, Profile, SOS) still works instantly.';
        setLogs((prev) => [...prev.slice(-14), { id: `j-err-${Date.now()}`, sender: 'jeevan', text: friendly }]);
        announce(msg);
        if (profile.autoSpeak) {
          speakText(
            friendly,
            effectiveLang,
            profile.speechRate,
            undefined,
            () => setOrbState('idle'),
            profile.speechPitch ?? DEFAULT_SPEECH_PITCH,
          );
        }
      }
    },
    [
      lang,
      route,
      logs,
      accessibility.handsFreeMode,
      profile.autoSpeak,
      profile.speechRate,
      profile.speechPitch,
      executeSafeAction,
      speakAndContinue,
      announce,
    ],
  );

  const startListening = useCallback(
    (langOverride?: string, isFallback = false) => {
      setError(null);
      setLastFailedPrompt(null);
      stopSpeaking();
      abortRecognition();

      const Rec = getSpeechRecognition();
      if (!Rec) {
        setOpen(true);
        const fallbackMsg =
          lang === 'hi'
            ? 'इस ब्राउज़र में वॉइस पहचान उपलब्ध नहीं है। आप नीचे लिखकर कमांड दे सकते हैं या Chrome उपयोग करें।'
            : 'Voice recognition is not supported in this browser. Type your command below or use Chrome on Android/Desktop.';
        setError(fallbackMsg);
        setOrbState('error');
        announce(fallbackMsg);
        return;
      }

      const activeLang = langOverride || getRecognitionLang(lang);
      const sid = recSessionRef.current;

      try {
        const rec = new Rec();
        rec.lang = activeLang;
        rec.continuous = false;
        rec.interimResults = true;

        rec.onresult = (ev) => {
          if (sid !== recSessionRef.current) return;
          let combined = '';
          let hasFinal = false;
          for (let i = 0; i < ev.results.length; i++) {
            const res = ev.results[i];
            if (res?.[0]?.transcript) {
              combined += `${combined ? ' ' : ''}${res[0].transcript.trim()}`;
            }
            if (res?.isFinal) hasFinal = true;
          }
          if (combined) {
            transcriptRef.current = combined;
            setInterimTranscript(combined);
          }
          if (hasFinal && combined.trim() && !submittedRef.current) {
            submittedRef.current = true;
            clearSessionTimer();
            setInterimTranscript('');
            try {
              rec.stop();
            } catch {
              // ignore
            }
            void sendCommand(combined.trim());
          }
        };

        rec.onerror = (ev) => {
          if (sid !== recSessionRef.current) return;
          clearSessionTimer();

          // Auto-retry once with en-US if browser lacks en-IN / hi-IN speech pack
          if (ev.error === 'language-not-supported' && !isFallback) {
            const fallbackLang = getRecognitionFallbackLang(activeLang);
            if (fallbackLang) {
              startListeningRef.current(fallbackLang, true);
              return;
            }
          }

          if (ev.error === 'aborted') {
            setInterimTranscript('');
            setOrbState((s) => (s === 'listening' ? 'idle' : s));
            return;
          }

          if (ev.error === 'no-speech') {
            const buffered = transcriptRef.current.trim();
            if (buffered && !submittedRef.current) {
              submittedRef.current = true;
              setInterimTranscript('');
              void sendCommand(buffered);
              return;
            }
            setInterimTranscript('');
            setOrbState('idle');
            const hint =
              lang === 'hi'
                ? 'कोई आवाज़ सुनाई नहीं दी। माइक बटन दबाकर फिर से बोलें।'
                : 'No speech detected. Tap the mic button and speak clearly.';
            setError(hint);
            announce(hint);
            return;
          }

          setInterimTranscript('');
          setOrbState('error');
          if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
            setContinuousMode(false);
          }
          const msg =
            ev.error === 'not-allowed' || ev.error === 'service-not-allowed'
              ? lang === 'hi'
                ? 'माइक्रोफ़ोन की अनुमति नहीं मिली। कृपया ब्राउज़र सेटिंग्स में माइक चालू करें या नीचे लिखकर कमांड दें।'
                : 'Microphone permission was blocked. Allow microphone access in your browser site settings, or type your command below.'
              : ev.error === 'audio-capture'
                ? lang === 'hi'
                  ? 'माइक्रोफ़ोन नहीं मिला। कृपया अपने डिवाइस का माइक जांचें।'
                  : 'No microphone was detected on this device. Please connect a mic or type below.'
                : ev.error === 'network'
                  ? 'Speech service needs an internet connection. You can still type commands below.'
                  : `Microphone paused (${ev.error}). Tap the mic button to try again.`;
          setError(msg);
          announce(msg);
        };

        rec.onend = () => {
          if (sid !== recSessionRef.current) return;
          clearSessionTimer();
          recRef.current = null;
          const buffered = transcriptRef.current.trim();
          transcriptRef.current = '';
          setInterimTranscript('');
          if (buffered && !submittedRef.current) {
            submittedRef.current = true;
            void sendCommand(buffered);
            return;
          }
          setOrbState((s) => (s === 'listening' ? 'idle' : s));
        };

        recRef.current = rec;
        setOpen(true);
        setOrbState('listening');
        playSoftAlertTone('tick');
        rec.start();
        timeoutRef.current = window.setTimeout(() => {
          if (sid !== recSessionRef.current) return;
          try {
            rec.stop();
          } catch {
            // ignore
          }
          setContinuousMode(false);
          setOrbState((s) => (s === 'listening' ? 'idle' : s));
        }, SESSION_TIMEOUT_MS);
      } catch {
        setOrbState('error');
        setError('Could not start microphone listening. Please allow mic access or type below.');
      }
    },
    [lang, sendCommand, abortRecognition, clearSessionTimer, announce],
  );

  useEffect(() => {
    startListeningRef.current = startListening;
  }, [startListening]);

  const toggleListen = useCallback(() => {
    if (orbState === 'listening') {
      const buffered = transcriptRef.current.trim();
      abortRecognition();
      if (buffered) {
        void sendCommand(buffered);
      } else {
        setOrbState('idle');
      }
      return;
    }
    startListening();
  }, [orbState, startListening, abortRecognition, sendCommand]);

  // Keyboard shortcuts (Alt+J) & global Voice Command trigger event
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        setOpen(true);
        startListening();
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
        abortRecognition();
        stopSpeaking();
      }
    };
    const onVoiceStart = () => {
      setOpen(true);
      startListening();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('hr:voice-start', onVoiceStart);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('hr:voice-start', onVoiceStart);
    };
  }, [open, startListening, abortRecognition]);

  const stateLabel =
    (lang === 'en' || lang === 'hi' || lang === 'hinglish'
      ? STATE_TEXT[orbState][lang]
      : orbState === 'listening'
        ? ui.listening
        : orbState === 'thinking'
          ? ui.thinking
          : orbState === 'speaking'
            ? ui.speaking
            : orbState === 'idle'
              ? ui.ready
              : isHindiLike
                ? STATE_TEXT[orbState].hi
                : STATE_TEXT[orbState].en) || STATE_TEXT[orbState].en;

  return (
    <>
      {/* Accessible Drawer */}
      {open && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label="HAMARA RAKSHAK AI Voice Assistant"
          className="fixed bottom-[158px] md:bottom-[98px] right-3 sm:right-6 z-50 w-[calc(100vw-1.5rem)] max-w-[400px] liquid-glass rounded-3xl p-4 sm:p-5 flex flex-col max-h-[68vh] sm:max-h-[72vh] space-y-3"
        >
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-black/[0.08]">
            <div className="min-w-0">
              <div className="font-display text-base sm:text-lg font-bold text-[#161112] leading-tight">
                HAMARA RAKSHAK AI
              </div>
              <div className="text-[11px] text-[#5a5052]" aria-live="polite">
                Your Voice, Your Care · <strong>{stateLabel}</strong>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const next = !accessibility.handsFreeMode;
                  updateAccessibility({ handsFreeMode: next });
                  if (next) {
                    setContinuousMode(true);
                    updateProfile({ autoSpeak: true });
                    speakAndContinue(
                      lang === 'hi'
                        ? 'हैंड्स-फ्री एक्सेसिबिलिटी मोड चालू है। मैं आपको बोलकर निर्देश दूंगा।'
                        : 'Hands-Free Accessibility Mode enabled. I will describe screens and listen for follow-up commands.',
                      false,
                    );
                  } else {
                    setContinuousMode(false);
                  }
                }}
                className={`p-2 rounded-xl transition-colors ${
                  accessibility.handsFreeMode
                    ? 'bg-[#b91c1c] text-white'
                    : 'hover:bg-black/[0.05] text-[#5a5052]'
                }`}
                aria-label="Toggle Hands-Free Accessibility Mode"
                aria-pressed={accessibility.handsFreeMode}
                title="Hands-Free Accessibility Mode"
              >
                <Accessibility className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (profile.autoSpeak) stopSpeaking();
                  updateProfile({ autoSpeak: !profile.autoSpeak });
                }}
                className="p-2 rounded-xl hover:bg-black/[0.05] text-[#5a5052]"
                aria-label={profile.autoSpeak ? 'Mute spoken replies' : 'Unmute spoken replies'}
                aria-pressed={profile.autoSpeak}
              >
                {profile.autoSpeak ? (
                  <Volume2 className="w-4 h-4 text-[#b91c1c]" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  abortRecognition();
                  stopSpeaking();
                }}
                className="p-2 rounded-xl hover:bg-black/[0.05] text-[#5a5052]"
                aria-label="Close HAMARA RAKSHAK AI assistant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Language Switcher + Speech Controls */}
          <div className="flex items-center justify-between gap-2">
            <LanguagePicker
              compact
              value={lang}
              onChange={(code) => {
                void updateProfile({ preferredLanguage: code });
              }}
              className="flex-1 min-w-0"
              ariaLabel="Voice & app language"
            />
            <button
              type="button"
              onClick={() => speakAndContinue(lastReplyRef.current, false)}
              className="p-2 rounded-xl bg-black/[0.045] hover:bg-red-50 text-[#5a5052] hover:text-[#991b1b]"
              aria-label="Repeat last response"
              title="Repeat last response"
            >
              <Repeat2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setOrbState('idle');
              }}
              className="p-2 rounded-xl bg-black/[0.045] hover:bg-red-50 text-[#5a5052] hover:text-[#991b1b]"
              aria-label="Stop speaking"
              title="Stop speaking"
            >
              <Square className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Continuous Session + Speed & Pitch Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5a5052] px-0.5">
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={effectiveContinuous}
                onChange={(e) => {
                  const next = e.target.checked;
                  setContinuousMode(next);
                  if (!next && accessibility.handsFreeMode) {
                    updateAccessibility({ handsFreeMode: false });
                  }
                }}
                className="accent-[#b91c1c] rounded"
              />
              <span>Auto-listen</span>
            </label>
            <label className="inline-flex items-center gap-1">
              <span>Pitch</span>
              <input
                type="range"
                min={0.9}
                max={1.7}
                step={0.05}
                value={profile.speechPitch ?? DEFAULT_SPEECH_PITCH}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  void updateProfile({ speechPitch: next });
                }}
                className="w-14 accent-[#b91c1c]"
                aria-label="Voice pitch"
              />
              <span className="font-mono tabular-nums w-7 text-right">
                {(profile.speechPitch ?? DEFAULT_SPEECH_PITCH).toFixed(1)}
              </span>
            </label>
            <label className="inline-flex items-center gap-1">
              <span>Speed</span>
              <input
                type="range"
                min={0.7}
                max={1.5}
                step={0.1}
                value={profile.speechRate}
                onChange={(e) => updateProfile({ speechRate: Number(e.target.value) })}
                className="w-12 accent-[#b91c1c]"
                aria-label="Speaking speed"
              />
              <span className="font-mono tabular-nums w-7 text-right">{profile.speechRate.toFixed(1)}×</span>
            </label>
          </div>

          {/* Pending Sensitive Confirmations */}
          {pendingConfirm.length > 0 && (
            <div className="space-y-2" role="alert">
              {pendingConfirm.map((act) => (
                <div
                  key={act.id}
                  className="p-3.5 rounded-2xl bg-red-50 border border-red-200 space-y-2.5"
                >
                  <div className="flex items-start gap-2 text-xs text-[#8f1622] font-semibold">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Confirm action:{' '}
                      {act.name === 'prepare_emergency_sos'
                        ? `Start 30s SOS countdown (${String(act.args.reason || 'emergency')})?`
                        : act.name === 'share_location'
                          ? 'Open GPS location sharing controls?'
                          : `Log ${String(act.args.kind || '')} request for ${String(act.args.targetName || '')}?`}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleConfirmAction(act)}
                      className="btn-glossy-red flex-1 py-2 rounded-xl text-xs"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRejectAction(act.id)}
                      className="btn-glossy-white px-3 py-2 rounded-xl text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Transcript Log */}
          <div
            className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-[110px]"
            role="log"
            aria-live="polite"
            aria-label="Conversation history"
          >
            {logs.map((entry) => (
              <div
                key={entry.id}
                className={`text-xs leading-relaxed p-3 rounded-2xl ${
                  entry.sender === 'user'
                    ? 'bg-[#b91c1c] text-white ml-8'
                    : 'bg-white border border-black/[0.08] text-[#161112] mr-5'
                }`}
              >
                {entry.text}
              </div>
            ))}
            {orbState === 'listening' && (
              <div
                className="text-xs leading-relaxed p-3 rounded-2xl bg-red-50 border border-red-200 text-[#8f1622] ml-8 italic"
                aria-live="polite"
              >
                {interimTranscript
                  ? `"${interimTranscript}"`
                  : `${ui.listening}…`}
              </div>
            )}
            <div ref={logsEndRef} />
          </div>

          {error && (
            <div
              className="text-xs text-[#8f1622] bg-red-50 px-3 py-2 rounded-xl border border-red-200 flex items-center justify-between gap-2"
              role="alert"
            >
              <span className="leading-snug">{error}</span>
              {lastFailedPrompt && (
                <button
                  type="button"
                  onClick={() => void sendCommand(lastFailedPrompt)}
                  className="shrink-0 px-2.5 py-1 rounded-lg bg-white border border-red-200 text-[#b91c1c] font-semibold hover:bg-red-100"
                >
                  Retry
                </button>
              )}
            </div>
          )}

          {/* Quick Voice Prompts */}
          <div className="flex flex-wrap gap-1.5">
            {[
              isHindiLike ? 'मुझे दिखाई नहीं देता' : 'Read this page',
              isHindiLike ? 'मेरे आसपास अस्पताल' : 'Nearby hospital',
              isHindiLike ? 'O पॉजिटिव ब्लड' : 'O+ blood bank',
              isHindiLike ? 'प्रोफ़ाइल खोलो' : 'Open profile',
            ].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendCommand(chip)}
                className="px-2.5 py-1 rounded-lg bg-black/[0.045] hover:bg-red-50 hover:text-[#8f1622] text-[11px] text-[#4a4142] transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              abortRecognition();
              void sendCommand(input);
            }}
            className="flex items-center gap-2 pt-1"
          >
            <button
              type="button"
              onClick={toggleListen}
              className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center ${
                orbState === 'listening' ? 'btn-glossy-red' : 'btn-glossy-white'
              }`}
              aria-label={orbState === 'listening' ? 'Stop listening' : 'Start speaking command'}
              aria-pressed={orbState === 'listening'}
            >
              {orbState === 'listening' ? (
                <MicOff className="w-4 h-4" />
              ) : (
                <Mic className="w-4 h-4 text-[#b91c1c]" />
              )}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={ui.voicePlaceholder}
              aria-label="Voice or text command"
              className="flex-1 min-w-0 h-10 px-3 rounded-xl border border-black/[0.15] bg-white text-xs text-[#161112] focus:outline-none focus:border-[#b91c1c]"
            />
            <button
              type="submit"
              disabled={!input.trim() || orbState === 'thinking'}
              className="btn-glossy-red w-10 h-10 rounded-xl shrink-0"
              aria-label="Send command"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}

      {/* Persistent Floating AI Flame Orb + Accessible Mic Button */}
      <div
        className="fixed bottom-[82px] right-3 sm:right-5 md:bottom-5 md:right-5 z-40 flex items-center gap-2 pointer-events-none"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {!open && (
          <button
            type="button"
            onClick={() => startListening()}
            className="pointer-events-auto btn-glossy-white px-3.5 py-2.5 rounded-full text-xs shadow-lg border border-red-200/80"
            aria-label="Speak command to HAMARA RAKSHAK AI"
          >
            <span className="w-2 h-2 rounded-full bg-[#b91c1c] shrink-0" aria-hidden="true" />
            <Mic className="w-4 h-4 text-[#b91c1c]" aria-hidden="true" />
            <span>{ui.speak}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            if (open) {
              setOpen(false);
              abortRecognition();
              stopSpeaking();
            } else {
              setOpen(true);
              startListening();
            }
          }}
          className={`pointer-events-auto relative w-[64px] h-[64px] sm:w-[70px] sm:h-[70px] rounded-full flex items-center justify-center focus:outline-none focus-visible:ring-3 focus-visible:ring-[#b91c1c] focus-visible:ring-offset-2 flame-orb-trigger flame-trigger-${orbState}`}
          aria-label={`HAMARA RAKSHAK AI — Your Voice, Your Care. Status: ${stateLabel}. ${open ? 'Close assistant' : 'Open assistant and start listening'}. Shortcut Alt+J`}
          aria-expanded={open}
          title={`HAMARA RAKSHAK AI · ${stateLabel} (Alt+J)`}
        >
          <JeevanFlameOrb3D state={orbState} audioLevel={audioLevel} size={66} />
          {/* Live audio waveform overlay when listening/speaking */}
          {(orbState === 'listening' || orbState === 'speaking') && (
            <span
              className="absolute inset-0 flex items-center justify-center gap-[3px] pointer-events-none"
              aria-hidden="true"
            >
              {[0.55, 0.9, 1.0, 0.85, 0.55].map((mul, i) => {
                const h = 10 + Math.round((audioLevel > 0.04 ? audioLevel : 0.45) * 18 * mul);
                return (
                  <span
                    key={i}
                    className="w-[3px] rounded-full bg-white shadow-sm orb-wave-bar"
                    style={{ height: `${h}px`, animationDelay: `${i * 0.09}s` }}
                  />
                );
              })}
            </span>
          )}
          <span className="sr-only">
            HAMARA RAKSHAK AI voice assistant, status {stateLabel}
          </span>
        </button>
      </div>
    </>
  );
}
