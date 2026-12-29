import type { AppRoute, BloodGroup, LanguageCode } from '../types/healthcare';
import { LANGUAGE_LIST } from './languages';

export interface VoiceRegistryEntry {
  name: string;
  description: string;
  requiresConfirmation: boolean;
  category: 'navigation' | 'search' | 'accessibility' | 'safety' | 'records' | 'settings';
}

export const VOICE_PAGE_DESCRIPTIONS: Record<AppRoute, Partial<Record<LanguageCode, string>> & { en: string; hi: string; hinglish: string }> = {
  landing: {
    en: 'Welcome screen for HAMARA RAKSHAK AI. Say Open Dashboard, Try Demo, Emergency SOS, or Enable Hands-Free Mode.',
    hi: 'हमारा रक्षक AI का स्वागत पेज है। आप डैशबोर्ड खोलें, इमरजेंसी SOS, या हैंड्स-फ्री मोड चालू करें बोल सकते हैं।',
    hinglish: 'Yeh HAMARA RAKSHAK AI ka welcome page hai. Aap Open Dashboard, Emergency SOS, ya Hands-Free Mode bolo.',
  },
  auth: {
    en: 'Sign in screen. You can sign in with Google or choose Hackathon Demo Login.',
    hi: 'साइन इन पेज है। आप Google से साइन इन कर सकते हैं या हैकाथॉन डेमो लॉगिन चुन सकते हैं।',
    hinglish: 'Sign in screen hai. Google se login karo ya Hackathon Demo choose karo.',
  },
  dashboard: {
    en: 'Healthcare Dashboard showing your latest vitals, heart rate, SpO2, blood pressure, recent requests, and quick access to Emergency SOS, AI Doctor, Hospitals, and Health Locker.',
    hi: 'हेल्थकेयर डैशबोर्ड। यहाँ आपकी ताज़ा धड़कन, ऑक्सीजन, ब्लड प्रेशर, हाल के अनुरोध और इमरजेंसी SOS, AI डॉक्टर, अस्पताल व हेल्थ लॉकर के विकल्प हैं।',
    hinglish: 'Healthcare Dashboard hai. Yahan vitals, heart rate, SpO2, BP, recent requests aur SOS, AI Doctor, Hospitals aur Locker ke options hain.',
  },
  sos: {
    en: 'Emergency SOS screen. Start or cancel the 1-minute emergency siren, save 5 emergency numbers, call 108 or 112, and send high alert danger location with your profile details.',
    hi: 'इमरजेंसी SOS पेज। 1 मिनट का सायरन शुरू या बंद करें, 5 इमरजेंसी नंबर सेव करें, 108 या 112 पर कॉल करें और लोकेशन व प्रोफ़ाइल विवरण भेजें।',
    hinglish: 'Emergency SOS page hai. 1 minute siren start ya cancel karo, 5 emergency numbers save karo, aur location + profile details bhejo.',
  },
  'ai-doctor': {
    en: 'AI Doctor consultation screen. Describe your symptoms by voice or text in Hindi, English, or Hinglish for structured triage guidance.',
    hi: 'AI डॉक्टर पेज। अपने लक्षण हिंदी, अंग्रेज़ी या हिंग्लिश में बोलकर या लिखकर बताएं।',
    hinglish: 'AI Doctor screen hai. Apne symptoms Hindi, English ya Hinglish mein bolo ya type karo.',
  },
  scanner: {
    en: 'AI Medical Scanner. Upload or photograph a medicine strip, prescription, lab report, or PDF for a plain-language summary.',
    hi: 'मेडिकल स्कैनर पेज। दवा के पत्ते, पर्चे, लैब रिपोर्ट या PDF की फोटो अपलोड करके सरल विवरण सुनें।',
    hinglish: 'Medical Scanner hai. Medicine, prescription, report ya PDF upload karke explanation suno.',
  },
  hospitals: {
    en: 'Hospital Finder. Search sample directory or live nearby hospitals on Google Maps, filter by ICU units, and say read first hospital or give first hospital phone number.',
    hi: 'अस्पताल खोज पेज। यहाँ पास के अस्पताल खोज सकते हैं, ICU फ़िल्टर लगा सकते हैं, और बोल सकते हैं पहला अस्पताल पढ़ो या नंबर बताओ।',
    hinglish: 'Hospital Finder hai. Nearby hospitals aur ICU search karo, ya bolo pehla hospital number batao.',
  },
  'blood-bank': {
    en: 'Blood Bank Finder. Filter by blood group such as O positive or A negative, register as a donor, or prepare a blood request.',
    hi: 'ब्लड बैंक खोज पेज। ब्लड ग्रुप जैसे O पॉजिटिव या A नेगेटिव से खोजें, डोनर बनें या रक्त अनुरोध तैयार करें।',
    hinglish: 'Blood Bank Finder hai. Blood group jaise O positive search karo, donor register karo ya blood request bhejo.',
  },
  doctors: {
    en: 'Doctor Finder. Filter specialists by department such as Cardiology or Dermatology and prepare an appointment request.',
    hi: 'डॉक्टर खोज पेज। विशेषज्ञता के अनुसार डॉक्टर खोजें और अपॉइंटमेंट अनुरोध तैयार करें।',
    hinglish: 'Doctor Finder hai. Specialty se doctor khojo aur appointment request ready karo.',
  },
  diagnostics: {
    en: 'Diagnostic Test Finder. Search blood tests and scans like CBC, Thyroid, HbA1c, or MRI to compare indicative prices and slots.',
    hi: 'डायग्नोस्टिक टेस्ट पेज। CBC, थायरॉइड, शुगर या MRI जैसे टेस्ट खोजें और अनुमानित कीमतों की तुलना करें।',
    hinglish: 'Diagnostic Test Finder hai. CBC, Thyroid, MRI tests search karo aur price compare karo.',
  },
  'skin-analyzer': {
    en: 'AI Skin Analyzer. Capture or upload a clear photograph of a skin concern for visual triage observations.',
    hi: 'स्किन एनालाइज़र पेज। त्वचा की समस्या की साफ फोटो अपलोड करके प्रारंभिक जानकारी प्राप्त करें।',
    hinglish: 'Skin Analyzer screen hai. Skin ki clear photo upload karke visual triage dekho.',
  },
  'health-locker': {
    en: 'Digital Health Locker. Your saved medical reports, prescriptions, and AI summaries are listed here. Say read my blood report or summarize my documents.',
    hi: 'डिजिटल हेल्थ लॉकर। यहाँ आपकी सहेजी गई रिपोर्ट, पर्चे और उनके सारांश रखे हैं। आप बोल सकते हैं मेरी ब्लड रिपोर्ट पढ़ो।',
    hinglish: 'Digital Health Locker hai. Aapki saved reports aur prescriptions yahan hain. Bolo meri blood report padho.',
  },
  family: {
    en: 'Family Protection screen. Manage family healthcare profiles, blood groups, emergency contacts, and consent-based location sharing.',
    hi: 'फैमिली प्रोटेक्शन पेज। परिवार के सदस्यों की प्रोफाइल, ब्लड ग्रुप, इमरजेंसी संपर्क और सहमति आधारित लोकेशन शेयरिंग यहाँ प्रबंधित करें।',
    hinglish: 'Family Protection page hai. Family profiles, emergency contacts aur consent location sharing manage karo.',
  },
  map: {
    en: 'Interactive Healthcare Map. Use GPS location to discover nearby hospitals, blood banks, clinics, and diagnostic labs.',
    hi: 'इंटरएक्टिव हेल्थकेयर मैप। GPS के साथ पास के अस्पताल, ब्लड बैंक और क्लीनिक खोजें।',
    hinglish: 'Healthcare Map hai. GPS se nearby hospitals, blood banks aur clinics dekho.',
  },
  history: {
    en: 'Emergency History and Notifications. Review past SOS events, booking requests, and alerts.',
    hi: 'इमरजेंसी इतिहास और सूचनाएं। यहाँ पिछले SOS अलर्ट, बुकिंग अनुरोध और सूचनाएं देख सकते हैं।',
    hinglish: 'Emergency History aur Notifications screen hai. Past SOS logs aur booking requests yahan hain.',
  },
  profile: {
    en: 'My Profile and Saved Vault. View your Google account, cloud sync status, personal medical ID, language, saved vitals, contacts, documents, and history.',
    hi: 'मेरी प्रोफाइल और सेव्ड डेटा। यहाँ आपका Google अकाउंट, क्लाउड सिंक, व्यक्तिगत जानकारी, भाषा, सेव्ड हार्ट रेट/BP, संपर्क और रिपोर्ट हैं।',
    hinglish: 'Meri Profile hai. Yahan Google account, cloud sync, language, saved vitals, contacts, reports aur history sab hai.',
  },
  settings: {
    en: 'Settings and Accessibility. Switch language, adjust speaking speed, enable Hands-Free Accessibility Mode, High Contrast, Large Text, install the app, or review feature readiness.',
    hi: 'सेटिंग्स और एक्सेसिबिलिटी। भाषा बदलें, बोलने की गति समायोजित करें, हैंड्स-फ्री मोड, हाई कंट्रास्ट या बड़ा टेक्स्ट चालू करें।',
    hinglish: 'Settings aur Accessibility hai. Language, speech speed, Hands-Free Mode, High Contrast aur Large Text set karo.',
  },
};

type VoiceActionHandler = (args: Record<string, unknown>) => Promise<string | void> | string | void;

class VoiceActionRegistry {
  private entries = new Map<string, VoiceRegistryEntry>();
  private handlers = new Map<string, VoiceActionHandler>();

  register(entry: VoiceRegistryEntry, handler?: VoiceActionHandler) {
    this.entries.set(entry.name, entry);
    if (handler) {
      this.handlers.set(entry.name, handler);
    }
  }

  registerHandler(name: string, handler: VoiceActionHandler) {
    this.handlers.set(name, handler);
  }

  unregisterHandler(name: string) {
    this.handlers.delete(name);
  }

  getEntry(name: string): VoiceRegistryEntry | undefined {
    return this.entries.get(name);
  }

  getAll(): VoiceRegistryEntry[] {
    return Array.from(this.entries.values());
  }

  async execute(name: string, args: Record<string, unknown>): Promise<string | void> {
    const handler = this.handlers.get(name);
    if (!handler) return undefined;
    return handler(args);
  }
}

export const voiceRegistry = new VoiceActionRegistry();

const CORE_COMMANDS: VoiceRegistryEntry[] = [
  { name: 'navigate_to', description: 'Open any page in the app', requiresConfirmation: false, category: 'navigation' },
  { name: 'go_back', description: 'Return to the previous page', requiresConfirmation: false, category: 'navigation' },
  { name: 'scroll_page', description: 'Scroll the current screen up, down, top, or bottom', requiresConfirmation: false, category: 'navigation' },
  { name: 'read_page', description: 'Read visible content on the current screen aloud', requiresConfirmation: false, category: 'accessibility' },
  { name: 'select_result', description: 'Read details or select a numbered search result (1st, 2nd, 3rd)', requiresConfirmation: false, category: 'search' },
  { name: 'read_health_document', description: 'Open Health Locker and read a saved report summary aloud', requiresConfirmation: false, category: 'records' },
  { name: 'search_hospitals', description: 'Search hospitals and optional ICU filter', requiresConfirmation: false, category: 'search' },
  { name: 'search_blood_banks', description: 'Filter blood banks by blood group', requiresConfirmation: false, category: 'search' },
  { name: 'search_doctors', description: 'Filter doctors by specialty', requiresConfirmation: false, category: 'search' },
  { name: 'search_diagnostics', description: 'Search diagnostic tests and prices', requiresConfirmation: false, category: 'search' },
  { name: 'fill_form_field', description: 'Fill supported form fields or notes by voice', requiresConfirmation: false, category: 'records' },
  { name: 'share_location', description: 'Open location sharing or request GPS coordinates', requiresConfirmation: true, category: 'safety' },
  { name: 'prepare_emergency_sos', description: 'Prepare Emergency SOS countdown screen', requiresConfirmation: true, category: 'safety' },
  { name: 'request_booking', description: 'Prepare a hospital, doctor, diagnostic, or blood booking request', requiresConfirmation: true, category: 'safety' },
  { name: 'manage_contacts', description: 'Open emergency contacts or family protection management', requiresConfirmation: false, category: 'records' },
  { name: 'update_settings', description: 'Switch language, voice speed, auto-speak, or shake detection', requiresConfirmation: false, category: 'settings' },
  { name: 'update_accessibility', description: 'Toggle hands-free mode, high contrast, large text, or reduced motion', requiresConfirmation: false, category: 'accessibility' },
  { name: 'control_speech', description: 'Stop speaking, repeat last response, mute, unmute, or stop listening', requiresConfirmation: false, category: 'accessibility' },
];

CORE_COMMANDS.forEach((cmd) => voiceRegistry.register(cmd));

export interface LocalIntentResult {
  handled: boolean;
  reply?: string;
  actions: Array<{ name: string; args: Record<string, unknown>; requiresConfirmation: boolean }>;
}

/**
 * Deterministic instant fallback matcher for offline / API-unavailable states and
 * immediate safety/accessibility commands (SOS, Home, Back, Blind Help, Stop/Repeat).
 */
export function matchLocalVoiceIntent(rawText: string, lang: LanguageCode): LocalIntentResult {
  const t = rawText.toLowerCase().trim();

  // Blind / Accessibility Help (matches exact user example & variants)
  if (
    t.includes('दिखाई नहीं देता') ||
    t.includes('blind') ||
    t.includes('cannot see') ||
    t.includes("can't see") ||
    t.includes('hands-free') ||
    t.includes('hands free') ||
    t.includes('voice command') ||
    t.includes('mic chalu') ||
    t.includes('माइक चालू') ||
    t.includes('एक्सेसिबिलिटी') ||
    t.includes('हैंड्स फ्री')
  ) {
    return {
      handled: true,
      reply:
        lang === 'hi' || t.includes('दिखाई')
          ? 'मैं हमारा रक्षक AI हूं। मैंने हैंड्स-फ्री एक्सेसिबिलिटी मोड चालू कर दिया है। आप बोलकर इस ऐप के सभी उपलब्ध फीचर्स इस्तेमाल कर सकते हैं। बताइए, मैं आपकी क्या सहायता करूं?'
          : lang === 'hinglish'
            ? 'Main HAMARA RAKSHAK AI hoon. Maine Hands-Free Accessibility Mode chalu kar diya hai. Aap bolkar poora app use kar sakte hain. Bataiye, kya madad karoon?'
            : 'I am HAMARA RAKSHAK AI. I have enabled Hands-Free Accessibility Mode. You can operate all available features by voice. How can I help you right now?',
      actions: [{ name: 'update_accessibility', args: { handsFreeMode: true }, requiresConfirmation: false }],
    };
  }

  // Stop speaking / silence
  if (
    /^(stop|quiet|silence|shut up|chup|ruko|band karo|बोलना बंद|चुप|बंद करो)$/.test(t) ||
    t.includes('stop speaking') ||
    t.includes('stop talking') ||
    t.includes('बोलना बंद करो')
  ) {
    return {
      handled: true,
      reply: '',
      actions: [{ name: 'control_speech', args: { command: 'stop_speaking' }, requiresConfirmation: false }],
    };
  }

  // Stop listening
  if (t.includes('stop listening') || t.includes('sunna band') || t.includes('सुनना बंद')) {
    return {
      handled: true,
      reply:
        lang === 'hi' ? 'ठीक है, मैं सुनना बंद कर रहा हूं।' : 'Okay, I have stopped listening.',
      actions: [{ name: 'control_speech', args: { command: 'stop_listening' }, requiresConfirmation: false }],
    };
  }

  // Repeat last reply
  if (t.includes('repeat') || t.includes('phir se bolo') || t.includes('दोहराओ') || t.includes('फिर से बताओ')) {
    return {
      handled: true,
      reply: '',
      actions: [{ name: 'control_speech', args: { command: 'repeat' }, requiresConfirmation: false }],
    };
  }

  // Read visible page content
  if (
    t.includes('read this page') ||
    t.includes('read page') ||
    t.includes('is page ko padho') ||
    t.includes('इस पेज को पढ़ो') ||
    t.includes('पेज पढ़कर सुनाओ')
  ) {
    return {
      handled: true,
      reply: '',
      actions: [{ name: 'read_page', args: {}, requiresConfirmation: false }],
    };
  }

  // Emergency SOS immediate route (never delayed by AI latency)
  if (
    t.includes('emergency') ||
    t.includes('इमरजेंसी') ||
    t.includes('आपातकालीन') ||
    t.includes('sos') ||
    t.includes('bachao') ||
    t.includes('बचाओ')
  ) {
    return {
      handled: true,
      reply:
        lang === 'hi' || t.includes('इमरजेंसी')
          ? 'मैं तुरंत इमरजेंसी SOS स्क्रीन खोल रहा हूं। आप 108 एम्बुलेंस या 112 पर कॉल कर सकते हैं। काउंटडाउन शुरू करने से पहले कृपया पुष्टि करें।'
          : 'Opening Emergency SOS now. You can dial 108 or 112 directly. Please confirm below if you want to start the 30-second countdown.',
      actions: [
        { name: 'navigate_to', args: { page: 'sos' }, requiresConfirmation: false },
        { name: 'prepare_emergency_sos', args: { reason: rawText, shareLocation: true }, requiresConfirmation: true },
      ],
    };
  }

  // Home / Dashboard
  if (
    t.includes('home page') ||
    t.includes('होम पेज') ||
    t.includes('go home') ||
    t.includes('dashboard') ||
    t.includes('होम पर चलो')
  ) {
    return {
      handled: true,
      reply: lang === 'hi' || t.includes('होम') ? 'होम डैशबोर्ड खोल रहा हूं।' : 'Opening the home dashboard.',
      actions: [{ name: 'navigate_to', args: { page: 'dashboard' }, requiresConfirmation: false }],
    };
  }

  // Go back
  if (t === 'back' || t.includes('go back') || t.includes('previous page') || t.includes('peeche jao') || t.includes('पीछे जाओ') || t.includes('वापस जाओ')) {
    return {
      handled: true,
      reply: lang === 'hi' ? 'पिछले पेज पर वापस जा रहा हूं।' : 'Going back to the previous screen.',
      actions: [{ name: 'go_back', args: {}, requiresConfirmation: false }],
    };
  }

  // Scroll
  if (t.includes('scroll down') || t.includes('neeche scroll') || t.includes('niche jao') || t.includes('neeche jao') || t.includes('नीचे जाओ')) {
    return {
      handled: true,
      reply: lang === 'hi' ? 'नीचे स्क्रॉल कर रहा हूं।' : 'Scrolling down.',
      actions: [{ name: 'scroll_page', args: { direction: 'down' }, requiresConfirmation: false }],
    };
  }
  if (t.includes('scroll up') || t.includes('upar scroll') || t.includes('upar jao') || t.includes('ऊपर जाओ')) {
    return {
      handled: true,
      reply: lang === 'hi' ? 'ऊपर स्क्रॉल कर रहा हूं।' : 'Scrolling up.',
      actions: [{ name: 'scroll_page', args: { direction: 'up' }, requiresConfirmation: false }],
    };
  }
  if (t.includes('scroll top') || t.includes('go to top') || t.includes('sabse upar') || t.includes('सबसे ऊपर')) {
    return {
      handled: true,
      reply: lang === 'hi' ? 'पेज के सबसे ऊपर जा रहा हूं।' : 'Scrolling to the top.',
      actions: [{ name: 'scroll_page', args: { direction: 'top' }, requiresConfirmation: false }],
    };
  }
  if (t.includes('scroll bottom') || t.includes('go to bottom') || t.includes('sabse niche') || t.includes('सबसे नीचे')) {
    return {
      handled: true,
      reply: lang === 'hi' ? 'पेज के सबसे नीचे जा रहा हूं।' : 'Scrolling to the bottom.',
      actions: [{ name: 'scroll_page', args: { direction: 'bottom' }, requiresConfirmation: false }],
    };
  }

  // High contrast / Large text quick toggles
  if (t.includes('high contrast') || t.includes('हाई कंट्रास्ट')) {
    const enable = !t.includes('off') && !t.includes('band') && !t.includes('बंद');
    return {
      handled: true,
      reply: enable ? 'High contrast mode turned on.' : 'High contrast mode turned off.',
      actions: [{ name: 'update_accessibility', args: { highContrast: enable }, requiresConfirmation: false }],
    };
  }
  if (t.includes('large text') || t.includes('big text') || t.includes('बड़ा टेक्स्ट')) {
    const enable = !t.includes('off') && !t.includes('band') && !t.includes('बंद') && !t.includes('normal');
    return {
      handled: true,
      reply: enable ? 'Large text mode turned on.' : 'Large text mode turned off.',
      actions: [{ name: 'update_accessibility', args: { largeText: enable }, requiresConfirmation: false }],
    };
  }

  // Universal Language Switch across ALL Bihar & Indian State Languages
  const isSwitchCue = /(language|bhasha|भाषा|speak in|switch to|mein bolo|me bolo|mein baat|me baat|karo|बात करो|बोलो|बदलो|बोलीं|बाजू|बोलऽ|কথা বলুন|பேசவும்|మాట్లాడు|બોલો|ਬੋਲੋ|بولیں|बोला)/.test(t);
  if (isSwitchCue) {
    for (const meta of LANGUAGE_LIST) {
      if (meta.code === 'auto') continue;
      const matched = meta.aliases.some((alias) => t.includes(alias.toLowerCase()));
      if (matched) {
        return {
          handled: true,
          reply:
            meta.code === 'hi'
              ? 'ठीक है, अब मैं हिंदी में बात करूंगा। बताइए मैं आपकी क्या मदद करूं?'
              : meta.code === 'bho'
                ? 'ठीक बा, अब हम भोजपुरी में बात करब। बताईं का मदद करीं?'
                : meta.code === 'mai'
                  ? 'ठीक अछि, आब हम मैथिली मे बात करब। कहू की मदद करू?'
                  : meta.code === 'mag'
                    ? 'ठीक हई, अब हम मगही में बात करब। बतावऽ का मदद करीं?'
                    : meta.code === 'hinglish'
                      ? 'Theek hai, ab main Hinglish mein baat karunga. Bolo kya madad karoon?'
                      : `Switched to ${meta.nativeName} (${meta.name}). Now I will listen and reply in ${meta.name}.`,
          actions: [{ name: 'update_settings', args: { language: meta.code }, requiresConfirmation: false }],
        };
      }
    }
  }

  // Greetings & Help (instant friendly confirmation in user's own language/dialect)
  if (
    /^(hi|hello|hey|namaste|namaskar|pranam|pranaam|salaam|salam|assalam|vanakkam|nomoshkar|sat sri akal|kem cho|hii|helo|नमस्ते|नमस्कार|प्रणाम|हेलो|हाय|सलाम|হ্যালো|নমস্কার|வணக்கம்|నమస్కారం|rakshak|rakshak ai|hamara rakshak|हमारा रक्षक|help|help me|मदद|मदद करो)[!.,?। ]*$/.test(t) ||
    t.includes('what can you do') ||
    t.includes('kya kar sakte') ||
    t.includes('क्या कर सकते') ||
    t.includes('ka haal') ||
    t.includes('का हाल') ||
    t.includes('की हाल') ||
    t.includes('kaise ho') ||
    t.includes('कैसे हो') ||
    t.includes('कइसे बा')
  ) {
    return {
      handled: true,
      reply:
        lang === 'bho' || /का हाल|कइसे बा/.test(t)
          ? 'प्रणाम! हम ठीक बानी। हम हमारा रक्षक AI हईं। रउआ भोजपुरी या कवनो भी भाषा में पूछ सकेनी — अस्पताल, ब्लड बैंक, डॉक्टर, AI डॉक्टर, प्रोफाइल या इमरजेंसी SOS खोलवावे खातिर बोलीं!'
          : lang === 'mai' || /की हाल/.test(t)
            ? 'प्रणाम! हम नीक छी। हम हमारा रक्षक AI छी। अहाँ मैथिली या कोनो भाषा मे पूछि सकैत छी — अस्पताल, ब्लड बैंक, डॉक्टर, AI डॉक्टर, प्रोफाइल या इमरजेंसी SOS खोलबाक लेल कहू!'
            : lang === 'mag'
              ? 'प्रणाम! हम ठीक हियई। हम हमारा रक्षक AI हियई। अपने मगही या कउनो भाषा में बात कर सकऽ हऽ। बताईं का मदद करीं?'
              : lang === 'hi' || /नमस्ते|नमस्कार|प्रणाम|मदद|क्या कर|कैसे हो/.test(t)
                ? 'नमस्ते! मैं बिल्कुल ठीक हूं, मैं हमारा रक्षक AI हूं। आप बिहार और भारत की किसी भी भाषा में बोल या लिख सकते हैं — अस्पताल, ब्लड बैंक, AI डॉक्टर, हेल्थ लॉकर, प्रोफाइल या इमरजेंसी SOS के लिए बताएं!'
                : lang === 'hinglish'
                  ? 'Namaste! Main bilkul theek hoon — main HAMARA RAKSHAK AI hoon. Aap kisi bhi bhasha mein bol ya likh sakte hain. Bataiye aaj kya madad karoon?'
                  : 'Hello! I am HAMARA RAKSHAK AI — Your Voice, Your Care. Speak or type in any Bihar or Indian language for AI Doctor, Hospitals, Blood Banks, Health Locker, Profile, or Emergency SOS!',
      actions: [],
    };
  }

  // Blood group quick fallback
  const bloodMatch = t.match(/\b(ab|a|b|o)\s*(positive|negative|\+|-|पॉजिटिव|नेगेटिव)/i);
  if (bloodMatch && (t.includes('blood') || t.includes('ब्लड') || t.includes('खून'))) {
    const grp = bloodMatch[1].toUpperCase();
    const sign = /positive|\+|पॉजिटिव/i.test(bloodMatch[2]) ? '+' : '-';
    const bloodGroup = `${grp}${sign}` as BloodGroup;
    return {
      handled: true,
      reply:
        lang === 'hi' || t.includes('ब्लड')
          ? `${bloodGroup} ब्लड बैंक खोज रहा हूं।`
          : `Searching blood banks for ${bloodGroup}.`,
      actions: [{ name: 'search_blood_banks', args: { bloodGroup, query: '' }, requiresConfirmation: false }],
    };
  }

  // Blood bank module without explicit blood group
  if (
    t.includes('blood bank') ||
    t.includes('ब्लड बैंक') ||
    t.includes('donate blood') ||
    t.includes('blood donor') ||
    t.includes('रक्तदान')
  ) {
    return {
      handled: true,
      reply: lang === 'hi' || t.includes('ब्लड') ? 'ब्लड बैंक खोज पेज खोल रहा हूं।' : 'Opening Blood Bank Finder.',
      actions: [{ name: 'search_blood_banks', args: { bloodGroup: 'ALL', query: '' }, requiresConfirmation: false }],
    };
  }

  // AI Doctor consultation (check before generic doctor finder)
  if (
    t.includes('ai doctor') ||
    t.includes('एआई डॉक्टर') ||
    t.includes('talk to doctor') ||
    t.includes('symptom checker') ||
    t.includes('check my symptoms') ||
    t.includes('डॉक्टर से बात')
  ) {
    return {
      handled: true,
      reply: lang === 'hi' || t.includes('डॉक्टर') ? 'AI डॉक्टर स्क्रीन खोल रहा हूं।' : 'Opening AI Doctor consultation.',
      actions: [{ name: 'navigate_to', args: { page: 'ai-doctor' }, requiresConfirmation: false }],
    };
  }

  // Medical Scanner
  if (
    t.includes('medical scanner') ||
    t.includes('open scanner') ||
    t.includes('scanner') ||
    (t.includes('scan') && /(report|medicine|prescription|tablet|strip|lab)/.test(t)) ||
    t.includes('स्कैनर') ||
    t.includes('पर्चा स्कैन') ||
    t.includes('दवा स्कैन')
  ) {
    return {
      handled: true,
      reply: lang === 'hi' || t.includes('स्कैनर') ? 'AI मेडिकल स्कैनर खोल रहा हूं।' : 'Opening AI Medical Scanner.',
      actions: [{ name: 'navigate_to', args: { page: 'scanner' }, requiresConfirmation: false }],
    };
  }

  // Skin Analyzer
  if (
    t.includes('skin analyzer') ||
    t.includes('skin scan') ||
    t.includes('skin check') ||
    t.includes('analyze skin') ||
    t.includes('स्किन एनालाइज़र') ||
    t.includes('त्वचा जांच')
  ) {
    return {
      handled: true,
      reply: lang === 'hi' || t.includes('स्किन') ? 'AI स्किन एनालाइज़र खोल रहा हूं।' : 'Opening AI Skin Analyzer.',
      actions: [{ name: 'navigate_to', args: { page: 'skin-analyzer' }, requiresConfirmation: false }],
    };
  }

  // Doctor Finder
  if (
    t.includes('find doctor') ||
    t.includes('find a doctor') ||
    t.includes('doctor finder') ||
    t.includes('open doctors') ||
    t.includes('nearby doctor') ||
    t.includes('डॉक्टर खोज') ||
    t.includes('डॉक्टर लिस्ट')
  ) {
    return {
      handled: true,
      reply: lang === 'hi' || t.includes('डॉक्टर') ? 'डॉक्टर खोज पेज खोल रहा हूं।' : 'Opening Doctor Finder.',
      actions: [{ name: 'search_doctors', args: { specialty: 'ALL', query: '' }, requiresConfirmation: false }],
    };
  }

  // Diagnostics / Lab tests
  if (
    t.includes('diagnostic') ||
    t.includes('lab test') ||
    t.includes('blood test') ||
    t.includes('pathology') ||
    t.includes('डायग्नोस्टिक') ||
    t.includes('लैब टेस्ट') ||
    t.includes('जांच केंद्र')
  ) {
    return {
      handled: true,
      reply: lang === 'hi' || t.includes('जांच') ? 'डायग्नोस्टिक टेस्ट खोज पेज खोल रहा हूं।' : 'Opening Diagnostic Test Finder.',
      actions: [{ name: 'search_diagnostics', args: { query: '' }, requiresConfirmation: false }],
    };
  }

  // Family protection / emergency contacts
  if (
    t.includes('family protection') ||
    t.includes('open family') ||
    t.includes('my family') ||
    t.includes('emergency contact') ||
    t.includes('परिवार') ||
    t.includes('इमरजेंसी संपर्क')
  ) {
    return {
      handled: true,
      reply: lang === 'hi' || t.includes('परिवार') ? 'फैमिली प्रोटेक्शन पेज खोल रहा हूं।' : 'Opening Family Protection.',
      actions: [{ name: 'manage_contacts', args: { page: 'family' }, requiresConfirmation: false }],
    };
  }

  // Interactive Map
  if (
    t.includes('open map') ||
    t.includes('healthcare map') ||
    t.includes('show map') ||
    t.includes('nearby map') ||
    t.includes('मैप खोलो') ||
    t.includes('नक्शा')
  ) {
    return {
      handled: true,
      reply: lang === 'hi' || t.includes('मैप') ? 'इंटरएक्टिव हेल्थकेयर मैप खोल रहा हूं।' : 'Opening Interactive Healthcare Map.',
      actions: [{ name: 'navigate_to', args: { page: 'map' }, requiresConfirmation: false }],
    };
  }

  // History / Notifications
  if (
    t.includes('history') ||
    t.includes('notifications') ||
    t.includes('my alerts') ||
    t.includes('इतिहास') ||
    t.includes('सूचनाएं')
  ) {
    return {
      handled: true,
      reply: lang === 'hi' || t.includes('इतिहास') ? 'इमरजेंसी इतिहास और सूचनाएं खोल रहा हूं।' : 'Opening Emergency History and Notifications.',
      actions: [{ name: 'navigate_to', args: { page: 'history' }, requiresConfirmation: false }],
    };
  }

  // Profile
  if (
    t.includes('open profile') ||
    t.includes('my profile') ||
    t.includes('meri profile') ||
    t.includes('hamar profile') ||
    t === 'profile' ||
    t.includes('प्रोफाइल')
  ) {
    return {
      handled: true,
      reply: lang === 'hi' || lang === 'bho' || lang === 'mai' ? 'आपकी प्रोफाइल खोल रहा हूं।' : 'Opening your profile.',
      actions: [{ name: 'navigate_to', args: { page: 'profile' }, requiresConfirmation: false }],
    };
  }

  // Settings
  if (
    t.includes('open settings') ||
    t === 'settings' ||
    t.includes('सेटिंग्स') ||
    t.includes('accessibility settings')
  ) {
    return {
      handled: true,
      reply: lang === 'hi' || t.includes('सेटिंग्स') ? 'सेटिंग्स और एक्सेसिबिलिटी पेज खोल रहा हूं।' : 'Opening Settings and Accessibility.',
      actions: [{ name: 'navigate_to', args: { page: 'settings' }, requiresConfirmation: false }],
    };
  }

  // Sign in / Demo Login
  if (t.includes('sign in') || t.includes('log in') || t.includes('login') || t.includes('लॉगिन') || t.includes('साइन इन')) {
    return {
      handled: true,
      reply: lang === 'hi' || t.includes('लॉगिन') ? 'साइन इन पेज खोल रहा हूं।' : 'Opening the sign in screen.',
      actions: [{ name: 'navigate_to', args: { page: 'auth' }, requiresConfirmation: false }],
    };
  }

  // Hospitals quick fallback (avoid hijacking clinical questions like "should I go to hospital for...")
  const isHospitalCommand =
    (t.includes('hospital') || t.includes('aspatal') || t.includes('अस्पताल')) &&
    !/\b(should i|do i need|when to|why|chest pain|breath)\b/.test(t);
  if (isHospitalCommand) {
    if (
      t.includes('number') ||
      t.includes('phone') ||
      t.includes('नंबर') ||
      t.includes('कॉल')
    ) {
      return {
        handled: true,
        reply: '',
        actions: [{ name: 'select_result', args: { index: 1, field: 'phone', category: 'hospital' }, requiresConfirmation: false }],
      };
    }
    const icuOnly = t.includes('icu') || t.includes('आईसीयू');
    return {
      handled: true,
      reply:
        lang === 'hi' || t.includes('अस्पताल')
          ? 'आपके लिए पास के अस्पताल खोज रहा हूं।'
          : 'Opening Hospital Finder for nearby results.',
      actions: [{ name: 'search_hospitals', args: { query: icuOnly ? 'ICU' : '', icuOnly }, requiresConfirmation: false }],
    };
  }

  // Blood report reading
  if (
    t.includes('blood report') ||
    t.includes('ब्लड रिपोर्ट') ||
    t.includes('meri report') ||
    t.includes('मेरी रिपोर्ट') ||
    t.includes('read report') ||
    t.includes('read my report')
  ) {
    return {
      handled: true,
      reply: '',
      actions: [{ name: 'read_health_document', args: { query: 'blood report' }, requiresConfirmation: false }],
    };
  }

  // Health Locker navigation
  if (
    t.includes('health locker') ||
    t.includes('हेल्थ लॉकर') ||
    t.includes('my documents') ||
    t.includes('saved reports') ||
    t.includes('medical records')
  ) {
    return {
      handled: true,
      reply: lang === 'hi' || t.includes('हेल्थ') ? 'डिजिटल हेल्थ लॉकर खोल रहा हूं।' : 'Opening Digital Health Locker.',
      actions: [{ name: 'navigate_to', args: { page: 'health-locker' }, requiresConfirmation: false }],
    };
  }

  // Numbered result query (never hijack "first aid" or general questions containing "first")
  const isFirstResultQuery =
    !t.includes('first aid') &&
    ((t.includes('first') && /\b(result|option|listing|number|phone|hospital|doctor|blood|bank|one)\b/.test(t)) ||
      ((t.includes('पहला') || t.includes('पहले') || t.includes('pehla')) &&
        /(अस्पताल|डॉक्टर|नंबर|ब्लड|रिजल्ट|ऑप्शन|number|hospital|doctor|bank|option|result|batao)/.test(t)));
  if (isFirstResultQuery) {
    return {
      handled: true,
      reply: '',
      actions: [
        {
          name: 'select_result',
          args: { index: 1, field: t.includes('number') || t.includes('नंबर') || t.includes('phone') ? 'phone' : 'summary' },
          requiresConfirmation: false,
        },
      ],
    };
  }

  return { handled: false, actions: [] };
}
