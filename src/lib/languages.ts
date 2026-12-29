import type { LanguageCode } from '../types/healthcare';

export interface LanguageMeta {
  code: LanguageCode;
  name: string;
  nativeName: string;
  group: 'primary' | 'bihar' | 'india';
  region: string;
  sttLocale: string;
  ttsLocale: string;
  fallbackLocale?: string;
  aliases: string[];
}

export const LANGUAGE_LIST: LanguageMeta[] = [
  // Primary & Auto
  {
    code: 'auto',
    name: 'Auto-Detect',
    nativeName: 'ऑटो (Auto)',
    group: 'primary',
    region: 'Speaks back in your spoken language',
    sttLocale: 'hi-IN',
    ttsLocale: 'hi-IN',
    fallbackLocale: 'en-IN',
    aliases: ['auto', 'auto detect', 'automatic', 'khud samjho'],
  },
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    group: 'primary',
    region: 'Pan-India & Global',
    sttLocale: 'en-IN',
    ttsLocale: 'en-IN',
    fallbackLocale: 'en-US',
    aliases: ['english', 'angrezi', 'इंग्लिश', 'अंग्रेजी', 'अंग्रेज़ी'],
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिंदी',
    group: 'primary',
    region: 'Bihar, North & Central India',
    sttLocale: 'hi-IN',
    ttsLocale: 'hi-IN',
    fallbackLocale: 'en-IN',
    aliases: ['hindi', 'हिंदी', 'हिन्दी'],
  },
  {
    code: 'hinglish',
    name: 'Hinglish',
    nativeName: 'Hinglish',
    group: 'primary',
    region: 'Hindi + English mix',
    sttLocale: 'en-IN',
    ttsLocale: 'en-IN',
    fallbackLocale: 'hi-IN',
    aliases: ['hinglish', 'हिंग्लिश'],
  },

  // Bihar Regional & Scheduled Languages
  {
    code: 'bho',
    name: 'Bhojpuri',
    nativeName: 'भोजपुरी',
    group: 'bihar',
    region: 'Bihar (Bhojpur, Ara, Buxar, Saran, Siwan, Gopalganj, Champaran) & UP',
    sttLocale: 'hi-IN',
    ttsLocale: 'hi-IN',
    fallbackLocale: 'en-IN',
    aliases: ['bhojpuri', 'भोजपुरी', 'bhojpuriya'],
  },
  {
    code: 'mai',
    name: 'Maithili',
    nativeName: 'मैथिली',
    group: 'bihar',
    region: 'Bihar (Darbhanga, Madhubani, Saharsa, Sitamarhi, Purnia) & Jharkhand',
    sttLocale: 'hi-IN',
    ttsLocale: 'hi-IN',
    fallbackLocale: 'en-IN',
    aliases: ['maithili', 'मैथिली', 'mithila'],
  },
  {
    code: 'mag',
    name: 'Magahi',
    nativeName: 'मगही',
    group: 'bihar',
    region: 'Bihar (Patna, Gaya, Nalanda, Jehanabad, Aurangabad, Nawada)',
    sttLocale: 'hi-IN',
    ttsLocale: 'hi-IN',
    fallbackLocale: 'en-IN',
    aliases: ['magahi', 'magadhi', 'मगही', 'मगधी'],
  },
  {
    code: 'anp',
    name: 'Angika',
    nativeName: 'अंगिका',
    group: 'bihar',
    region: 'Bihar (Bhagalpur, Munger, Banka, Jamui, Lakhisarai)',
    sttLocale: 'hi-IN',
    ttsLocale: 'hi-IN',
    fallbackLocale: 'en-IN',
    aliases: ['angika', 'अंगिका'],
  },
  {
    code: 'bjk',
    name: 'Bajjika',
    nativeName: 'बज्जिका',
    group: 'bihar',
    region: 'Bihar (Muzaffarpur, Vaishali, Samastipur, Sheohar, Sitamarhi)',
    sttLocale: 'hi-IN',
    ttsLocale: 'hi-IN',
    fallbackLocale: 'en-IN',
    aliases: ['bajjika', 'बज्जिका'],
  },
  {
    code: 'sjp',
    name: 'Surjapuri',
    nativeName: 'सुरजापुरी',
    group: 'bihar',
    region: 'Bihar (Kishanganj, Katihar, Araria, Purnia)',
    sttLocale: 'hi-IN',
    ttsLocale: 'hi-IN',
    fallbackLocale: 'bn-IN',
    aliases: ['surjapuri', 'सुरजापुरी'],
  },
  {
    code: 'sat',
    name: 'Santhali',
    nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ (संताली)',
    group: 'bihar',
    region: 'Bihar, Jharkhand, Odisha, West Bengal',
    sttLocale: 'hi-IN',
    ttsLocale: 'hi-IN',
    fallbackLocale: 'bn-IN',
    aliases: ['santhali', 'santali', 'संताली', 'संथाली', 'ᱥᱟᱱᱛᱟᱲᱤ'],
  },
  {
    code: 'ur',
    name: 'Urdu',
    nativeName: 'اردو',
    group: 'bihar',
    region: 'Bihar, UP, Telangana, J&K & Pan-India',
    sttLocale: 'ur-IN',
    ttsLocale: 'ur-IN',
    fallbackLocale: 'hi-IN',
    aliases: ['urdu', 'उर्दू', 'اردو'],
  },

  // All Major Indian State & Scheduled Languages
  {
    code: 'bn',
    name: 'Bengali',
    nativeName: 'বাংলা',
    group: 'india',
    region: 'West Bengal, Tripura & Assam',
    sttLocale: 'bn-IN',
    ttsLocale: 'bn-IN',
    fallbackLocale: 'hi-IN',
    aliases: ['bengali', 'bangla', 'बांग्ला', 'बंगाली', 'বাংলা'],
  },
  {
    code: 'mr',
    name: 'Marathi',
    nativeName: 'मराठी',
    group: 'india',
    region: 'Maharashtra',
    sttLocale: 'mr-IN',
    ttsLocale: 'mr-IN',
    fallbackLocale: 'hi-IN',
    aliases: ['marathi', 'मराठी'],
  },
  {
    code: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    group: 'india',
    region: 'Andhra Pradesh & Telangana',
    sttLocale: 'te-IN',
    ttsLocale: 'te-IN',
    fallbackLocale: 'en-IN',
    aliases: ['telugu', 'तेलुगु', 'तेलुगू', 'తెలుగు'],
  },
  {
    code: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    group: 'india',
    region: 'Tamil Nadu & Puducherry',
    sttLocale: 'ta-IN',
    ttsLocale: 'ta-IN',
    fallbackLocale: 'en-IN',
    aliases: ['tamil', 'तमिल', 'தமிழ்'],
  },
  {
    code: 'gu',
    name: 'Gujarati',
    nativeName: 'ગુજરાતી',
    group: 'india',
    region: 'Gujarat',
    sttLocale: 'gu-IN',
    ttsLocale: 'gu-IN',
    fallbackLocale: 'hi-IN',
    aliases: ['gujarati', 'गुजराती', 'ગુજરાતી'],
  },
  {
    code: 'kn',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    group: 'india',
    region: 'Karnataka',
    sttLocale: 'kn-IN',
    ttsLocale: 'kn-IN',
    fallbackLocale: 'en-IN',
    aliases: ['kannada', 'कन्नड़', 'ಕನ್ನಡ'],
  },
  {
    code: 'ml',
    name: 'Malayalam',
    nativeName: 'മലയാളം',
    group: 'india',
    region: 'Kerala & Lakshadweep',
    sttLocale: 'ml-IN',
    ttsLocale: 'ml-IN',
    fallbackLocale: 'en-IN',
    aliases: ['malayalam', 'मलयालम', 'മലയാളം'],
  },
  {
    code: 'or',
    name: 'Odia',
    nativeName: 'ଓଡ଼ିଆ',
    group: 'india',
    region: 'Odisha',
    sttLocale: 'or-IN',
    ttsLocale: 'or-IN',
    fallbackLocale: 'hi-IN',
    aliases: ['odia', 'oriya', 'ओडिया', 'उड़िया', 'ଓଡ଼ିଆ'],
  },
  {
    code: 'pa',
    name: 'Punjabi',
    nativeName: 'ਪੰਜਾਬੀ',
    group: 'india',
    region: 'Punjab & Chandigarh',
    sttLocale: 'pa-IN',
    ttsLocale: 'pa-IN',
    fallbackLocale: 'hi-IN',
    aliases: ['punjabi', 'पंजाबी', 'ਪੰਜਾਬੀ'],
  },
  {
    code: 'as',
    name: 'Assamese',
    nativeName: 'অসমীয়া',
    group: 'india',
    region: 'Assam',
    sttLocale: 'as-IN',
    ttsLocale: 'as-IN',
    fallbackLocale: 'bn-IN',
    aliases: ['assamese', 'axomiya', 'असमिया', 'অসমীয়া'],
  },
  {
    code: 'ne',
    name: 'Nepali',
    nativeName: 'नेपाली',
    group: 'india',
    region: 'Sikkim & Darjeeling',
    sttLocale: 'ne-NP',
    ttsLocale: 'ne-NP',
    fallbackLocale: 'hi-IN',
    aliases: ['nepali', 'नेपाली'],
  },
  {
    code: 'ks',
    name: 'Kashmiri',
    nativeName: 'کٲشُر / कॉशुर',
    group: 'india',
    region: 'Jammu & Kashmir',
    sttLocale: 'hi-IN',
    ttsLocale: 'ur-IN',
    fallbackLocale: 'hi-IN',
    aliases: ['kashmiri', 'कश्मीरी', 'کٲشُر', 'कॉशुर'],
  },
  {
    code: 'kok',
    name: 'Konkani',
    nativeName: 'कोंकणी',
    group: 'india',
    region: 'Goa & Coastal Karnataka/Maharashtra',
    sttLocale: 'mr-IN',
    ttsLocale: 'mr-IN',
    fallbackLocale: 'hi-IN',
    aliases: ['konkani', 'कोंकणी'],
  },
  {
    code: 'mni',
    name: 'Manipuri',
    nativeName: 'মৈতৈলোন্ / ꯃꯩꯇꯩꯂꯣꯟ',
    group: 'india',
    region: 'Manipur',
    sttLocale: 'bn-IN',
    ttsLocale: 'bn-IN',
    fallbackLocale: 'en-IN',
    aliases: ['manipuri', 'meitei', 'मणिपुरी', 'মৈতৈলোন্'],
  },
  {
    code: 'sd',
    name: 'Sindhi',
    nativeName: 'سنڌي / सिन्धी',
    group: 'india',
    region: 'Gujarat, Maharashtra, Rajasthan',
    sttLocale: 'hi-IN',
    ttsLocale: 'hi-IN',
    fallbackLocale: 'ur-IN',
    aliases: ['sindhi', 'सिंधी', 'सिन्धी', 'سنڌي'],
  },
  {
    code: 'doi',
    name: 'Dogri',
    nativeName: 'डोगरी',
    group: 'india',
    region: 'Jammu & Himachal Pradesh',
    sttLocale: 'hi-IN',
    ttsLocale: 'hi-IN',
    fallbackLocale: 'pa-IN',
    aliases: ['dogri', 'डोगरी'],
  },
  {
    code: 'brx',
    name: 'Bodo',
    nativeName: 'बड़ो',
    group: 'india',
    region: 'Assam (Bodoland)',
    sttLocale: 'hi-IN',
    ttsLocale: 'hi-IN',
    fallbackLocale: 'as-IN',
    aliases: ['bodo', 'बड़ो', 'बोडो'],
  },
  {
    code: 'sa',
    name: 'Sanskrit',
    nativeName: 'संस्कृतम्',
    group: 'india',
    region: 'Classical & Uttarakhand',
    sttLocale: 'hi-IN',
    ttsLocale: 'hi-IN',
    fallbackLocale: 'en-IN',
    aliases: ['sanskrit', 'संस्कृत', 'संस्कृतम्'],
  },
  {
    code: 'mizo',
    name: 'Mizo',
    nativeName: 'Mizo ṭawng',
    group: 'india',
    region: 'Mizoram',
    sttLocale: 'en-IN',
    ttsLocale: 'en-IN',
    fallbackLocale: 'en-US',
    aliases: ['mizo', 'lushai'],
  },
  {
    code: 'kha',
    name: 'Khasi',
    nativeName: 'Ka Ktien Khasi',
    group: 'india',
    region: 'Meghalaya',
    sttLocale: 'en-IN',
    ttsLocale: 'en-IN',
    fallbackLocale: 'en-US',
    aliases: ['khasi', 'खासी'],
  },
];

export const ALL_LANGUAGE_CODES: LanguageCode[] = LANGUAGE_LIST.map((l) => l.code);

export const LANGUAGE_MAP: Record<LanguageCode, LanguageMeta> = Object.fromEntries(
  LANGUAGE_LIST.map((l) => [l.code, l]),
) as Record<LanguageCode, LanguageMeta>;

export function getLanguageMeta(code: LanguageCode | string): LanguageMeta {
  return LANGUAGE_MAP[code as LanguageCode] || LANGUAGE_MAP.en;
}

export function isValidLanguageCode(val: string): val is LanguageCode {
  return Object.prototype.hasOwnProperty.call(LANGUAGE_MAP, val);
}

/**
 * Lightweight Unicode-script + regional-phrase detector so users who speak or type
 * in any Bihar / Indian state language get an immediate reply in that same language.
 */
export function detectLanguageFromText(text: string, current: LanguageCode): LanguageCode {
  const s = text.trim();
  if (!s) return current;
  const lower = s.toLowerCase();

  // Distinct Indic scripts
  if (/[\u0980-\u09FF]/.test(s)) return 'bn'; // Bengali / Assamese
  if (/[\u0A00-\u0A7F]/.test(s)) return 'pa'; // Gurmukhi (Punjabi)
  if (/[\u0A80-\u0AFF]/.test(s)) return 'gu'; // Gujarati
  if (/[\u0B00-\u0B7F]/.test(s)) return 'or'; // Odia
  if (/[\u0B80-\u0BFF]/.test(s)) return 'ta'; // Tamil
  if (/[\u0C00-\u0C7F]/.test(s)) return 'te'; // Telugu
  if (/[\u0C80-\u0CFF]/.test(s)) return 'kn'; // Kannada
  if (/[\u0D00-\u0D7F]/.test(s)) return 'ml'; // Malayalam
  if (/[\u0600-\u06FF]/.test(s)) return 'ur'; // Urdu / Kashmiri / Sindhi Arabic
  if (/[\u1C50-\u1C7F]/.test(s)) return 'sat'; // Ol Chiki (Santhali)
  if (/[\uABC0-\uABFF]/.test(s)) return 'mni'; // Meitei Mayek (Manipuri)

  // Devanagari — distinguish Bihar dialects before defaulting to Hindi
  if (/[\u0900-\u097F]/.test(s)) {
    if (/(बा|बानी|हई|रउआ|तोहरा|हमरा|का हाल|कइसे|जाई|खोलीं|देखीं|बताईं|चाहीं)/.test(s)) return 'bho';
    if (/(अछि|छी|छै|अहाँ|हमर|केना|की हाल|कोना|खोलू|कहू|चाही)/.test(s)) return 'mai';
    if (/(हई|हय|हल|तोहर|हमर|कहऽ|जायब|खोलऽ|का हव)/.test(s)) return 'mag';
    if (current === 'bho' || current === 'mai' || current === 'mag' || current === 'anp' || current === 'bjk' || current === 'sjp' || current === 'ne' || current === 'mr' || current === 'kok' || current === 'sa' || current === 'doi' || current === 'brx') {
      return current;
    }
    return 'hi';
  }

  // Roman-script Bihar dialect & Hinglish detection
  if (/\b(rauwa|hamra|tohra|ka haal|kaise ba|bani|kholi|dekhi|batai|chahi|bhojpuri)\b/.test(lower)) return 'bho';
  if (/\b(ahan|achi|chhi|ki haal|kona|kholu|kahu|maithili)\b/.test(lower)) return 'mai';
  if (/\b(magahi|tohar|hamar|ka haw)\b/.test(lower)) return 'mag';
  if (/\b(kholo|dikhao|batao|karo|meri|mera|mera|mujhe|nahi|chahiye|paas|aspatal|bukhar|dard|madad|bachao|kaise|kyun|kya|haan|accha|theek|hai|hoon|mein)\b/.test(lower)) {
    if (current === 'auto' || current === 'en') return 'hinglish';
  }

  return current === 'auto' ? 'en' : current;
}

export function isDevanagariOrBihar(code: LanguageCode): boolean {
  return ['hi', 'bho', 'mai', 'mag', 'anp', 'bjk', 'sjp', 'ne', 'mr', 'kok', 'doi', 'brx', 'sa'].includes(code);
}
