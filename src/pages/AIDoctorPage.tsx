import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
  ArrowRight,
} from 'lucide-react';
import { LanguagePicker } from '../components/LanguagePicker';
import { useApp } from '../context/AppContext';
import { callAiDoctor, type DoctorResponse } from '../lib/api';
import {
  detectLanguageFromText,
  getLanguageMeta,
  isDevanagariOrBihar,
} from '../lib/languages';
import {
  DEFAULT_SPEECH_PITCH,
  getRecognitionLang,
  getSpeechRecognition,
  speakText,
  stopSpeaking,
  type SpeechRecognitionLike,
} from '../lib/speech';
import type { AppRoute, LanguageCode } from '../types/healthcare';

const DOCTOR_IMG = '/src/assets/images/ai_doctor_portrait_1798044799028.jpg';

interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  meta?: DoctorResponse;
}

const STARTER_PROMPTS: Partial<Record<LanguageCode, string[]>> = {
  en: [
    'I have had a mild fever and body ache since yesterday.',
    'What could cause sudden dizziness when standing up?',
    'How can I manage acidity after meals safely?',
  ],
  hi: [
    'मुझे कल से हल्का बुखार और बदन दर्द है।',
    'अचानक चक्कर आने के क्या कारण हो सकते हैं?',
    'खाने के बाद एसिडिटी को सुरक्षित तरीके से कैसे कम करें?',
  ],
  hinglish: [
    'Mujhe kal se halka bukhar aur body ache hai.',
    'Achanak khade hone par chakkar kyun aa sakte hain?',
    'Khane ke baad acidity ke liye safe care kya hai?',
  ],
  bho: [
    'हमरा काल से हल्का बुखार आ देह में दर्द बा।',
    'अचानक खड़ा होखे पर चक्कर काहे आवेला?',
    'खाना के बाद गैस/एसिडिटी खातिर सुरक्षित उपाय का बा?',
  ],
  mai: [
    'हमरा काल्हि सँ हल्का बुखार आ देह दर्द अछि।',
    'अचानक खड़ा हेबा पर चक्कर किएक अबैत अछि?',
    'खाना के बाद एसिडिटी के सुरक्षित उपाय की अछि?',
  ],
  mag: [
    'हमरा काल से हल्का बुखार आ देह दर्द हइ।',
    'अचानक खड़ा होए पर चक्कर काहे आवे हइ?',
    'खाना के बाद गैस के सुरक्षित उपाय का हइ?',
  ],
};

export function AIDoctorPage() {
  const { profile, updateProfile, setRoute, showToast } = useApp();
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceModeError, setVoiceModeError] = useState<string | null>(null);

  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const lang = profile.preferredLanguage;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      recRef.current?.abort();
      stopSpeaking();
    };
  }, []);

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;
    setError(null);
    setInput('');

    const userTurn: ChatTurn = { id: `u-${Date.now()}`, role: 'user', text };
    setMessages((prev) => [...prev, userTurn]);
    setLoading(true);

    try {
      const historyPayload = messages.slice(-10).map((m) => ({
        role: m.role,
        text: m.text,
      }));
      const effectiveLang = detectLanguageFromText(text, lang);
      const res = await callAiDoctor({
        message: text,
        language: effectiveLang,
        history: historyPayload,
        profileContext: {
          bloodGroup: profile.bloodGroup || undefined,
          allergies: profile.allergies || undefined,
          age: profile.age || undefined,
        },
      });
      const aiTurn: ChatTurn = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: res.reply,
        meta: res,
      };
      setMessages((prev) => [...prev, aiTurn]);

      if (profile.autoSpeak) {
        speakText(
          res.reply,
          effectiveLang,
          profile.speechRate,
          () => setSpeaking(true),
          () => setSpeaking(false),
          profile.speechPitch ?? DEFAULT_SPEECH_PITCH,
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI Doctor.');
    } finally {
      setLoading(false);
    }
  };

  const toggleVoiceInput = () => {
    setVoiceModeError(null);
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }

    const Rec = getSpeechRecognition();
    if (!Rec) {
      setVoiceModeError(
        'Speech recognition is not supported in this browser. Please type your symptoms or try Chrome / Edge.',
      );
      return;
    }

    try {
      stopSpeaking();
      const rec = new Rec();
      rec.lang = getRecognitionLang(lang);
      rec.continuous = false;
      rec.interimResults = false;

      rec.onresult = (ev) => {
        const transcript = ev.results[0]?.[0]?.transcript || '';
        setListening(false);
        if (transcript.trim()) {
          sendMessage(transcript);
        }
      };
      rec.onerror = (ev) => {
        setListening(false);
        setVoiceModeError(
          ev.error === 'not-allowed'
            ? 'Microphone permission denied. Allow microphone access in browser settings.'
            : `Voice input stopped (${ev.error}).`,
        );
      };
      rec.onend = () => setListening(false);
      recRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
      setVoiceModeError('Unable to start microphone. Please type your question.');
    }
  };

  const mapModuleRoute = (mod: DoctorResponse['recommendedModule']): AppRoute | null => {
    if (mod === 'skin') return 'skin-analyzer';
    if (mod === 'none') return null;
    return mod;
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="liquid-glass rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 bg-[#f0ecea] border border-black/[0.06]">
            <img
              src={DOCTOR_IMG}
              alt="Dr. Rakshak AI assistant portrait"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#161212]">
              Dr. Rakshak — AI Doctor
            </h1>
            <p className="text-xs text-[#5c5353] mt-1">
              Two-way voice &amp; text triage in {getLanguageMeta(lang).nativeName} &amp; all Bihar / Indian state languages · Auto-replies in your language.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <LanguagePicker
            compact
            value={lang}
            onChange={(code) => {
              void updateProfile({ preferredLanguage: code });
            }}
          />

          <button
            type="button"
            onClick={() => {
              if (profile.autoSpeak) stopSpeaking();
              updateProfile({ autoSpeak: !profile.autoSpeak });
            }}
            className="btn-glossy-white px-3 py-2 rounded-xl text-xs"
            title="Toggle spoken replies"
          >
            {profile.autoSpeak ? <Volume2 className="w-4 h-4 text-[#b91c1c]" /> : <VolumeX className="w-4 h-4" />}
            <span>{profile.autoSpeak ? 'Voice On' : 'Muted'}</span>
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setMessages([]);
                setError(null);
                showToast('Conversation cleared.');
              }}
              className="btn-glossy-white px-3 py-2 rounded-xl text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              New
            </button>
          )}
        </div>
      </div>

      {/* Chat Viewport */}
      <div className="liquid-glass-subtle rounded-3xl flex flex-col min-h-[480px] max-h-[68vh]">
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-8 space-y-5">
              <div className="max-w-lg space-y-2">
                <h2 className="font-display text-2xl font-semibold text-[#161212]">
                  {isDevanagariOrBihar(lang)
                    ? 'अपने लक्षण बताएं या माइक से अपनी भाषा में बात करें'
                    : lang === 'hinglish'
                      ? 'Apne symptoms batayein ya mic se baat karein'
                      : 'Speak or type in any Bihar or Indian language'}
                </h2>
                <p className="text-sm text-[#5c5353]">
                  Dr. Rakshak replies in the exact language you speak or write — with clear urgency triage and warning signs. In emergencies, call 108 or 112 immediately.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2.5 max-w-2xl">
                {(STARTER_PROMPTS[lang] || (isDevanagariOrBihar(lang) ? STARTER_PROMPTS.hi : STARTER_PROMPTS.en) || []).map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="btn-glossy-white px-4 py-2 rounded-xl text-xs text-left whitespace-normal"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[76%] rounded-2xl p-4 sm:p-5 space-y-3 ${
                    m.role === 'user'
                      ? 'bg-[#b91c1c] text-white'
                      : 'bg-white border border-black/[0.08] text-[#161212]'
                  }`}
                >
                  {m.meta && m.meta.urgency === 'emergency' && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#991b1b] flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span className="font-semibold">
                        Urgency: Emergency — Call 108 / 112 or open Emergency SOS immediately.
                      </span>
                    </div>
                  )}

                  <div className="text-sm leading-relaxed whitespace-pre-wrap">{m.text}</div>

                  {m.meta && (
                    <div className="space-y-3 pt-2 border-t border-black/[0.06]">
                      <div className="text-xs text-[#5c5353] flex items-center justify-between gap-2 flex-wrap">
                        <span>
                          Triage level:{' '}
                          <strong
                            className={
                              m.meta.urgency === 'emergency'
                                ? 'text-[#b91c1c]'
                                : m.meta.urgency === 'urgent'
                                  ? 'text-amber-700'
                                  : 'text-[#161212]'
                            }
                          >
                            {m.meta.urgency.toUpperCase()}
                          </strong>
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            speakText(
                              m.text,
                              lang,
                              profile.speechRate,
                              () => setSpeaking(true),
                              () => setSpeaking(false),
                              profile.speechPitch ?? DEFAULT_SPEECH_PITCH,
                            )
                          }
                          className="text-xs font-medium text-[#991b1b] hover:underline inline-flex items-center gap-1"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          Listen
                        </button>
                      </div>

                      {m.meta.redFlags.length > 0 && (
                        <div className="text-xs text-[#5c5353]">
                          <div className="font-semibold text-[#991b1b] mb-1">Warning signs to watch:</div>
                          <ul className="list-disc pl-4 space-y-0.5">
                            {m.meta.redFlags.map((flag) => (
                              <li key={flag}>{flag}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {m.meta.followUps.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {m.meta.followUps.map((fq) => (
                            <button
                              key={fq}
                              type="button"
                              onClick={() => sendMessage(fq)}
                              className="px-3 py-1.5 rounded-lg border border-black/[0.1] bg-[#faf9f8] hover:border-red-200 text-xs text-[#3c3434] transition-colors text-left"
                            >
                              {fq}
                            </button>
                          ))}
                        </div>
                      )}

                      {mapModuleRoute(m.meta.recommendedModule) && (
                        <button
                          type="button"
                          onClick={() => {
                            const target = mapModuleRoute(m.meta!.recommendedModule);
                            if (target) setRoute(target);
                          }}
                          className="btn-glossy-red px-4 py-2 rounded-xl text-xs"
                        >
                          Open {m.meta.recommendedModule === 'sos' ? 'Emergency SOS' : m.meta.recommendedModule}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-white border border-black/[0.08] rounded-2xl px-5 py-3.5 text-sm text-[#5c5353]">
                Dr. Rakshak is reviewing your message...
              </div>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-[#991b1b]">
              {error}
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Input Composer */}
        <div className="p-4 border-t border-black/[0.06] space-y-2">
          {voiceModeError && (
            <div className="text-xs text-[#991b1b] px-1">{voiceModeError}</div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2.5"
          >
            <button
              type="button"
              onClick={toggleVoiceInput}
              className={`shrink-0 w-11 h-11 rounded-xl flex items-center justify-center transition-all ${
                listening ? 'btn-glossy-red' : 'btn-glossy-white'
              }`}
              aria-label={listening ? 'Stop voice input' : 'Start voice input'}
            >
              {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-[#b91c1c]" />}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                listening
                  ? 'Listening... speak now'
                  : speaking
                    ? 'Speaking reply... type anytime'
                    : isDevanagariOrBihar(lang)
                      ? 'अपनी भाषा में लक्षण लिखें...'
                      : lang === 'hinglish'
                        ? 'Apne symptoms yahan likhein...'
                        : 'Describe symptoms in any language...'
              }
              className="flex-1 h-11 px-4 rounded-xl border border-black/[0.12] bg-white text-sm focus:outline-none focus:border-[#b91c1c]"
            />

            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="btn-glossy-red h-11 px-5 rounded-xl text-sm shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
