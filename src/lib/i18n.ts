import type { AppRoute, LanguageCode } from '../types/healthcare';

export interface UIStrings {
  // Common / Nav
  dashboard: string;
  sos: string;
  aiDoctor: string;
  scanner: string;
  skinAnalyzer: string;
  hospitals: string;
  bloodBank: string;
  doctors: string;
  diagnostics: string;
  map: string;
  healthLocker: string;
  family: string;
  history: string;
  profile: string;
  settings: string;
  coreCare: string;
  findBook: string;
  recordsSafety: string;
  voice: string;
  speak: string;
  signIn: string;
  signOut: string;
  language: string;
  save: string;
  saving: string;
  cancel: string;
  delete: string;
  // Dashboard
  greeting: string;
  cloudSynced: string;
  localPreview: string;
  demoSimulated: string;
  bloodGroup: string;
  notSet: string;
  logVitals: string;
  askAiDoctor: string;
  enterVitalsTitle: string;
  enterVitalsSub: string;
  heartRate: string;
  oxygen: string;
  bloodPressure: string;
  systolic: string;
  diastolic: string;
  glucose: string;
  temperature: string;
  optionalNote: string;
  saveReading: string;
  noVitalsYet: string;
  tapToEnter: string;
  vitalsTrend: string;
  savedReadings: string;
  lockerFamily: string;
  recentRequests: string;
  latestNotifications: string;
  viewAll: string;
  openInbox: string;
  // Profile
  profileTitle: string;
  profileSubtitle: string;
  accountStatus: string;
  signInToSync: string;
  continueGoogle: string;
  personalMedicalId: string;
  fullName: string;
  phoneNumber: string;
  age: string;
  allergies: string;
  emergencyNote: string;
  preferredLanguage: string;
  saveProfile: string;
  savedDataTitle: string;
  savedVitalsTab: string;
  savedContactsTab: string;
  savedDocsTab: string;
  savedRequestsTab: string;
  // Voice Orb
  voiceWelcome: string;
  voicePlaceholder: string;
  listening: string;
  thinking: string;
  speaking: string;
  ready: string;
}

const EN: UIStrings = {
  dashboard: 'Dashboard',
  sos: 'Emergency SOS',
  aiDoctor: 'AI Doctor',
  scanner: 'Medical Scanner',
  skinAnalyzer: 'Skin Analyzer',
  hospitals: 'Hospitals',
  bloodBank: 'Blood Banks',
  doctors: 'Doctors',
  diagnostics: 'Diagnostics',
  map: 'Healthcare Map',
  healthLocker: 'Health Locker',
  family: 'Family Protection',
  history: 'History & Alerts',
  profile: 'My Profile',
  settings: 'Settings',
  coreCare: 'Core Care',
  findBook: 'Find & Book',
  recordsSafety: 'Records & Safety',
  voice: 'Voice',
  speak: 'Speak',
  signIn: 'Sign In',
  signOut: 'Sign Out',
  language: 'Language',
  save: 'Save',
  saving: 'Saving...',
  cancel: 'Cancel',
  delete: 'Delete',
  greeting: 'Namaste',
  cloudSynced: 'Cloud synced account',
  localPreview: 'Saved locally · Sign in to sync',
  demoSimulated: 'Demo Mode · Simulated',
  bloodGroup: 'Blood group',
  notSet: 'Not set',
  logVitals: 'Enter Vitals',
  askAiDoctor: 'Ask AI Doctor',
  enterVitalsTitle: 'Type Your Health Vitals',
  enterVitalsSub: 'Heart rate, oxygen (SpO2), and blood pressure start blank. Enter your own readings and save them to your profile.',
  heartRate: 'Heart Rate',
  oxygen: 'Oxygen (SpO2)',
  bloodPressure: 'Blood Pressure',
  systolic: 'Systolic BP',
  diastolic: 'Diastolic BP',
  glucose: 'Glucose (mg/dL)',
  temperature: 'Temp (°F)',
  optionalNote: 'Optional note',
  saveReading: 'Save Reading',
  noVitalsYet: 'No vitals saved yet. Type your Heart Rate, Oxygen & BP above to save them.',
  tapToEnter: 'Type reading to save',
  vitalsTrend: 'Vitals Trend',
  savedReadings: 'Saved Readings',
  lockerFamily: 'Locker & Family',
  recentRequests: 'Recent Requests',
  latestNotifications: 'Latest Notifications',
  viewAll: 'View All',
  openInbox: 'Open Inbox',
  profileTitle: 'My Profile & Saved Vault',
  profileSubtitle: 'Sign in with Google to save and sync your profile, language, vitals, contacts, reports, and history.',
  accountStatus: 'Account & Cloud Sync',
  signInToSync: 'Sign in with Google so everything you enter stays saved across devices.',
  continueGoogle: 'Continue with Google',
  personalMedicalId: 'Personal & Medical Details',
  fullName: 'Full Name',
  phoneNumber: 'Phone Number',
  age: 'Age',
  allergies: 'Allergies',
  emergencyNote: 'Emergency Note',
  preferredLanguage: 'Preferred Language (All Bihar & Indian Languages)',
  saveProfile: 'Save Profile',
  savedDataTitle: 'Everything Saved in Your Profile',
  savedVitalsTab: 'Vitals',
  savedContactsTab: 'Contacts & Family',
  savedDocsTab: 'Documents',
  savedRequestsTab: 'Requests & SOS',
  voiceWelcome: 'Namaste! I am HAMARA RAKSHAK AI. Speak in ANY Bihar or Indian state language — I will listen, reply, and control the app in your language.',
  voicePlaceholder: 'Speak or type in any language...',
  listening: 'Listening…',
  thinking: 'Thinking…',
  speaking: 'Speaking…',
  ready: 'Ready',
};

const HI: UIStrings = {
  dashboard: 'डैशबोर्ड',
  sos: 'इमरजेंसी SOS',
  aiDoctor: 'AI डॉक्टर',
  scanner: 'मेडिकल स्कैनर',
  skinAnalyzer: 'स्किन एनालाइज़र',
  hospitals: 'अस्पताल',
  bloodBank: 'ब्लड बैंक',
  doctors: 'डॉक्टर',
  diagnostics: 'जांच / टेस्ट',
  map: 'हेल्थकेयर मैप',
  healthLocker: 'हेल्थ लॉकर',
  family: 'परिवार सुरक्षा',
  history: 'इतिहास और अलर्ट',
  profile: 'मेरी प्रोफाइल',
  settings: 'सेटिंग्स',
  coreCare: 'मुख्य सेवाएं',
  findBook: 'खोजें और बुक करें',
  recordsSafety: 'रिकॉर्ड और सुरक्षा',
  voice: 'बोलें',
  speak: 'बोलें',
  signIn: 'साइन इन',
  signOut: 'साइन आउट',
  language: 'भाषा',
  save: 'सेव करें',
  saving: 'सेव हो रहा है...',
  cancel: 'रद्द करें',
  delete: 'हटाएं',
  greeting: 'नमस्ते',
  cloudSynced: 'क्लाउड से सुरक्षित सिंक',
  localPreview: 'लोकल सेव · सिंक के लिए साइन इन करें',
  demoSimulated: 'डेमो मोड · नकली डेटा',
  bloodGroup: 'ब्लड ग्रुप',
  notSet: 'सेट नहीं',
  logVitals: 'रीडिंग लिखें',
  askAiDoctor: 'AI डॉक्टर से पूछें',
  enterVitalsTitle: 'अपनी हेल्थ रीडिंग टाइप करें',
  enterVitalsSub: 'हार्ट रेट, ऑक्सीजन (SpO2) और बीपी शुरुआत में खाली रखे गए हैं। अपनी रीडिंग डालें और सेव करें।',
  heartRate: 'हार्ट रेट (दिल की धड़कन)',
  oxygen: 'ऑक्सीजन (SpO2)',
  bloodPressure: 'ब्लड प्रेशर (BP)',
  systolic: 'सिस्टोलिक BP',
  diastolic: 'डायस्टोलिक BP',
  glucose: 'शुगर (mg/dL)',
  temperature: 'तापमान (°F)',
  optionalNote: 'नोट (वैकल्पिक)',
  saveReading: 'रीडिंग सेव करें',
  noVitalsYet: 'अभी कोई रीडिंग सेव नहीं है। ऊपर हार्ट रेट, ऑक्सीजन और BP टाइप करके सेव करें।',
  tapToEnter: 'रीडिंग दर्ज करें',
  vitalsTrend: 'स्वास्थ्य ट्रेंड',
  savedReadings: 'सेव की गई रीडिंग',
  lockerFamily: 'लॉकर और परिवार',
  recentRequests: 'हाल के अनुरोध',
  latestNotifications: 'ताज़ा सूचनाएं',
  viewAll: 'सभी देखें',
  openInbox: 'इनबॉक्स खोलें',
  profileTitle: 'मेरी प्रोफाइल और सेव्ड डेटा',
  profileSubtitle: 'Google से साइन इन करें ताकि आपकी प्रोफाइल, भाषा, हार्ट रेट/BP, संपर्क और रिपोर्ट हमेशा सुरक्षित रहें।',
  accountStatus: 'अकाउंट और क्लाउड सिंक',
  signInToSync: 'सारा डेटा सुरक्षित रखने और हर डिवाइस पर पाने के लिए Google से साइन इन करें।',
  continueGoogle: 'Google से साइन इन करें',
  personalMedicalId: 'व्यक्तिगत और मेडिकल जानकारी',
  fullName: 'पूरा नाम',
  phoneNumber: 'मोबाइल नंबर',
  age: 'उम्र',
  allergies: 'एलर्जी',
  emergencyNote: 'आपातकालीन नोट',
  preferredLanguage: 'पसंदीदा भाषा (बिहार और भारत की सभी भाषाएं)',
  saveProfile: 'प्रोफाइल सेव करें',
  savedDataTitle: 'प्रोफाइल में सेव किया गया सारा डेटा',
  savedVitalsTab: 'वाइटल्स / BP',
  savedContactsTab: 'संपर्क और परिवार',
  savedDocsTab: 'रिपोर्ट / दस्तावेज़',
  savedRequestsTab: 'रिक्वेस्ट और SOS',
  voiceWelcome: 'नमस्ते! मैं हमारा रक्षक AI हूं। बिहार और भारत की किसी भी भाषा में बोलें — मैं उसी भाषा में सुनूंगा, बोलूंगा और पूरा ऐप चलाऊंगा।',
  voicePlaceholder: 'किसी भी भाषा में बोलें या लिखें...',
  listening: 'सुन रहा हूं…',
  thinking: 'सोच रहा हूं…',
  speaking: 'बोल रहा हूं…',
  ready: 'तैयार',
};

const HINGLISH: UIStrings = {
  ...EN,
  dashboard: 'Dashboard',
  sos: 'Emergency SOS',
  aiDoctor: 'AI Doctor',
  profile: 'Meri Profile',
  settings: 'Settings',
  voice: 'Bolo',
  speak: 'Bolo',
  save: 'Save Karo',
  saving: 'Save ho raha...',
  cancel: 'Cancel',
  cloudSynced: 'Cloud pe saved hai',
  localPreview: 'Abhi local saved · Sync ke liye Sign In karo',
  logVitals: 'Vitals Type Karo',
  enterVitalsTitle: 'Apna Heart Rate, Oxygen aur BP Type Karo',
  enterVitalsSub: 'Start mein yeh blank rakhe gaye hain. Apni reading type karo aur profile mein save ho jaayegi.',
  heartRate: 'Heart Rate (Dhadkan)',
  oxygen: 'Oxygen (SpO2)',
  bloodPressure: 'Blood Pressure (BP)',
  saveReading: 'Reading Save Karo',
  noVitalsYet: 'Abhi koi reading saved nahi hai. Upar apna Heart Rate, Oxygen aur BP type karke save karo.',
  tapToEnter: 'Reading type karo',
  profileTitle: 'Meri Profile aur Saved Data',
  profileSubtitle: 'Google se sign in karo — aapki profile, language, vitals, contacts aur reports sab save rahenge.',
  signInToSync: 'Saara data cloud pe safe rakhne ke liye Google se sign in karo.',
  saveProfile: 'Profile Save Karo',
  savedDataTitle: 'Profile Mein Saved Saari Cheezein',
  voiceWelcome: 'Namaste! Main HAMARA RAKSHAK AI hoon. Bihar aur India ki kisi bhi bhasha mein bolo — main usi language mein jawab dunga aur app chalaunga.',
  voicePlaceholder: 'Kisi bhi bhasha mein bolo ya type karo...',
  listening: 'Sun raha hoon…',
  thinking: 'Soch raha hoon…',
  speaking: 'Bol raha hoon…',
};

const BHO: UIStrings = {
  ...HI,
  greeting: 'प्रणाम',
  dashboard: 'डैशबोर्ड',
  profile: 'हमार प्रोफाइल',
  voice: 'बोलीं',
  speak: 'बोलीं',
  save: 'सेव करीं',
  saveReading: 'रीडिंग सेव करीं',
  saveProfile: 'प्रोफाइल सेव करीं',
  enterVitalsTitle: 'आपन हार्ट रेट, ऑक्सीजन आ BP लिखीं',
  enterVitalsSub: 'शुरू में ई खाली बा। आपन रीडिंग डालीं आ प्रोफाइल में सेव हो जाई।',
  noVitalsYet: 'अभिन ले कवनो रीडिंग सेव नइखे। ऊपर हार्ट रेट, ऑक्सीजन आ BP लिख के सेव करीं।',
  tapToEnter: 'रीडिंग डालीं',
  profileTitle: 'हमार प्रोफाइल आ सेव भइल डेटा',
  profileSubtitle: 'Google से साइन इन करीं, राउर सब डेटा आ स्वास्थ्य रिकॉर्ड सुरक्षित सेव रही।',
  savedDataTitle: 'प्रोफाइल में सेव सब सामान',
  voiceWelcome: 'प्रणाम! हम हमारा रक्षक AI बानी। भोजपुरी भा भारत के कवनो भाषा में बोलीं, हम ओही भाषा में जवाब देब।',
  voicePlaceholder: 'भोजपुरी भा कवनो भाषा में बोलीं या लिखीं...',
  listening: 'सुनत बानी…',
  thinking: 'सोचत बानी…',
  speaking: 'बोलत बानी…',
  ready: 'तैयार बानी',
};

const MAI: UIStrings = {
  ...HI,
  greeting: 'प्रणाम',
  profile: 'हमर प्रोफाइल',
  voice: 'बाजू',
  speak: 'बाजू',
  save: 'सेव करू',
  saveReading: 'रीडिंग सेव करू',
  saveProfile: 'प्रोफाइल सेव करू',
  enterVitalsTitle: 'अपन हार्ट रेट, ऑक्सीजन आ BP लिखू',
  enterVitalsSub: 'शुरू मे ई खाली अछि। अपन रीडिंग लिखू आ सेव करू।',
  noVitalsYet: 'एखन कोनो रीडिंग सेव नहि अछि। ऊपर हार्ट रेट, ऑक्सीजन आ BP लिखू।',
  profileTitle: 'हमर प्रोफाइल आ सुरक्षित डेटा',
  profileSubtitle: 'Google सँ साइन इन करू, अहाँक सब जानकारी आ रिपोर्ट सुरक्षित रहत।',
  voiceWelcome: 'प्रणाम! हम हमारा रक्षक AI छी। मैथिली वा भारतक कोनो भाषा मे बाजू, हम ओही भाषा मे उत्तर देब।',
  voicePlaceholder: 'मैथिली वा कोनो भाषा मे लिखू वा बाजू...',
  listening: 'सुनि रहल छी…',
  thinking: 'सोचि रहल छी…',
  speaking: 'बाजि रहल छी…',
  ready: 'तैयार छी',
};

const MAG: UIStrings = {
  ...HI,
  greeting: 'परनाम',
  profile: 'हमर प्रोफाइल',
  voice: 'बोलऽ',
  speak: 'बोलऽ',
  save: 'सेव करऽ',
  saveReading: 'रीडिंग सेव करऽ',
  enterVitalsTitle: 'अपन हार्ट रेट, ऑक्सीजन आ BP लिखऽ',
  enterVitalsSub: 'शुरू में ई खाली हई। अपन रीडिंग लिखऽ आ सेव करऽ।',
  voiceWelcome: 'परनाम! हम हमारा रक्षक AI हियई। मगही या भारत के कोनो भाषा में बोलऽ, हम ओही भाषा में जवाब देब।',
  listening: 'सुन रहल हियई…',
  ready: 'तैयार हियई',
};

const BN: UIStrings = {
  ...EN,
  greeting: 'নমস্কার',
  dashboard: 'ড্যাশবোর্ড',
  sos: 'জরুরি SOS',
  aiDoctor: 'AI ডাক্তার',
  hospitals: 'হাসপাতাল',
  bloodBank: 'ব্লাড ব্যাংক',
  doctors: 'ডাক্তার',
  healthLocker: 'হেলথ লকার',
  family: 'পরিবার সুরক্ষা',
  profile: 'আমার প্রোফাইল',
  settings: 'সেটিংস',
  voice: 'বলুন',
  speak: 'বলুন',
  save: 'সংরক্ষণ করুন',
  signIn: 'সাইন ইন',
  signOut: 'সাইন আউট',
  language: 'ভাষা',
  heartRate: 'হৃদস্পন্দন',
  oxygen: 'অক্সিজেন (SpO2)',
  bloodPressure: 'রক্তচাপ (BP)',
  logVitals: 'রিডিং লিখুন',
  enterVitalsTitle: 'আপনার হার্ট রেট, অক্সিজেন ও BP লিখুন',
  noVitalsYet: 'এখনও কোনো রিডিং সংরক্ষিত হয়নি। উপরে আপনার রিডিং লিখে সংরক্ষণ করুন।',
  profileTitle: 'আমার প্রোফাইল ও সংরক্ষিত তথ্য',
  voiceWelcome: 'নমস্কার! আমি हमारा रक्षक AI। যেকোনো ভারতীয় ভাষায় বলুন, আমি সেই ভাষাতেই উত্তর দেব।',
  listening: 'শুনছি…',
  thinking: 'ভাবছি…',
  speaking: 'বলছি…',
  ready: 'প্রস্তুত',
};

const MR: UIStrings = {
  ...EN,
  greeting: 'नमस्कार',
  dashboard: 'डॅशबोर्ड',
  sos: 'आणीबाणी SOS',
  aiDoctor: 'AI डॉक्टर',
  hospitals: 'रुग्णालये',
  bloodBank: 'रक्तपेढी',
  profile: 'माझी प्रोफाइल',
  settings: 'सेटिंग्ज',
  voice: 'बोला',
  speak: 'बोला',
  save: 'जतन करा',
  heartRate: 'हृदयाचे ठोके',
  oxygen: 'ऑक्सिजन (SpO2)',
  bloodPressure: 'रक्तदाब (BP)',
  enterVitalsTitle: 'तुमचा हार्ट रेट, ऑक्सिजन आणि BP लिहा',
  voiceWelcome: 'नमस्कार! मी हमारा रक्षक AI आहे. कोणत्याही भारतीय भाषेत बोला, मी त्याच भाषेत उत्तर देईन.',
  listening: 'ऐकत आहे…',
  thinking: 'विचार करत आहे…',
  speaking: 'बोलत आहे…',
};

const TA: UIStrings = {
  ...EN,
  greeting: 'வணக்கம்',
  dashboard: 'முகப்பு',
  sos: 'அவசர SOS',
  aiDoctor: 'AI மருத்துவர்',
  hospitals: 'மருத்துவமனைகள்',
  bloodBank: 'இரத்த வங்கி',
  profile: 'என் சுயவிவரம்',
  settings: 'அமைப்புகள்',
  voice: 'பேசுங்கள்',
  speak: 'பேசுங்கள்',
  save: 'சேமிக்கவும்',
  heartRate: 'இதயத் துடிப்பு',
  oxygen: 'ஆக்ஸிஜன் (SpO2)',
  bloodPressure: 'இரத்த அழுத்தம் (BP)',
  enterVitalsTitle: 'உங்கள் இதயத் துடிப்பு, ஆக்ஸிஜன், BP ஐ உள்ளிடவும்',
  voiceWelcome: 'வணக்கம்! நான் हमारा रक्षक AI. எந்த இந்திய மொழியிலும் பேசுங்கள், அதே மொழியில் பதிலளிப்பேன்.',
  listening: 'கேட்கிறேன்…',
  thinking: 'சிந்திக்கிறேன்…',
  speaking: 'பேசுகிறேன்…',
};

const TE: UIStrings = {
  ...EN,
  greeting: 'నమస్కారం',
  dashboard: 'డాష్‌బోర్డ్',
  sos: 'అత్యవసర SOS',
  aiDoctor: 'AI డాక్టర్',
  hospitals: 'ఆసుపత్రులు',
  bloodBank: 'బ్లడ్ బ్యాంక్',
  profile: 'నా ప్రొఫైల్',
  settings: 'సెట్టింగులు',
  voice: 'మాట్లాడండి',
  speak: 'మాట్లాడండి',
  save: 'సేవ్ చేయండి',
  heartRate: 'గుండె వేగం',
  oxygen: 'ఆక్సిజన్ (SpO2)',
  bloodPressure: 'రక్తపోటు (BP)',
  enterVitalsTitle: 'మీ హార్ట్ రేట్, ఆక్సిజన్ మరియు BP టైప్ చేయండి',
  voiceWelcome: 'నమస్కారం! నేను हमारा रक्षक AI. ఏ భారతీయ భాషలోనైనా మాట్లాడండి, అదే భాషలో సమాధానం ఇస్తాను.',
  listening: 'వింటున్నాను…',
  thinking: 'ఆలోచిస్తున్నాను…',
  speaking: 'మాట్లాడుతున్నాను…',
};

const GU: UIStrings = {
  ...EN,
  greeting: 'નમસ્તે',
  dashboard: 'ડેશબોર્ડ',
  sos: 'ઈમરજન્સી SOS',
  aiDoctor: 'AI ડોક્ટર',
  hospitals: 'હોસ્પિટલો',
  bloodBank: 'બ્લડ બેંક',
  profile: 'મારી પ્રોફાઈલ',
  settings: 'સેટિંગ્સ',
  voice: 'બોલો',
  speak: 'બોલો',
  save: 'સેવ કરો',
  heartRate: 'હાર્ટ રેટ',
  oxygen: 'ઓક્સિજન (SpO2)',
  bloodPressure: 'બ્લડ પ્રેશર (BP)',
  enterVitalsTitle: 'તમારું હાર્ટ રેટ, ઓક્સિજન અને BP લખો',
  listening: 'સાંભળી રહ્યો છું…',
};

const PA: UIStrings = {
  ...EN,
  greeting: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ',
  dashboard: 'ਡੈਸ਼ਬੋਰਡ',
  sos: 'ਐਮਰਜੈਂਸੀ SOS',
  aiDoctor: 'AI ਡਾਕਟਰ',
  hospitals: 'ਹਸਪਤਾਲ',
  bloodBank: 'ਬਲੱਡ ਬੈਂਕ',
  profile: 'ਮੇਰੀ ਪ੍ਰੋਫਾਈਲ',
  settings: 'ਸੈਟਿੰਗਾਂ',
  voice: 'ਬੋਲੋ',
  speak: 'ਬੋਲੋ',
  save: 'ਸੇਵ ਕਰੋ',
  heartRate: 'ਦਿਲ ਦੀ ਧੜਕਣ',
  oxygen: 'ਆਕਸੀਜਨ (SpO2)',
  bloodPressure: 'ਬਲੱਡ ਪ੍ਰੈਸ਼ਰ (BP)',
  enterVitalsTitle: 'ਆਪਣਾ ਹਾਰਟ ਰੇਟ, ਆਕਸੀਜਨ ਅਤੇ BP ਲਿਖੋ',
  listening: 'ਸੁਣ ਰਿਹਾ ਹਾਂ…',
};

const UR: UIStrings = {
  ...EN,
  greeting: 'آداب / نمستے',
  dashboard: 'ڈیش بورڈ',
  sos: 'ایمرجنسی SOS',
  aiDoctor: 'AI ڈاکٹر',
  hospitals: 'ہسپتال',
  bloodBank: 'بلڈ بینک',
  profile: 'میری پروفائل',
  settings: 'ترتیبات',
  voice: 'بولیں',
  speak: 'بولیں',
  save: 'محفوظ کریں',
  heartRate: 'دل کی دھڑکن',
  oxygen: 'آکسیجن (SpO2)',
  bloodPressure: 'بلڈ پریشر (BP)',
  enterVitalsTitle: 'اپنا ہارٹ ریٹ، آکسیجن اور BP درج کریں',
  listening: 'سن رہا ہوں…',
};

const KN: UIStrings = {
  ...EN,
  greeting: 'ನಮಸ್ಕಾರ',
  profile: 'ನನ್ನ ಪ್ರೊಫೈಲ್',
  voice: 'ಮಾತನಾಡಿ',
  speak: 'ಮಾತನಾಡಿ',
  save: 'ಉಳಿಸಿ',
  heartRate: 'ಹೃದಯ ಬಡಿತ',
  oxygen: 'ಆಮ್ಲಜನಕ (SpO2)',
  bloodPressure: 'ರಕ್ತದೊತ್ತಡ (BP)',
};

const ML: UIStrings = {
  ...EN,
  greeting: 'നമസ്കാരം',
  profile: 'എന്റെ പ്രൊഫൈൽ',
  voice: 'സംസാരിക്കുക',
  speak: 'സംസാരിക്കുക',
  save: 'സേവ് ചെയ്യുക',
  heartRate: 'ഹൃദയമിടിപ്പ്',
  oxygen: 'ഓക്സിജൻ (SpO2)',
  bloodPressure: 'രക്തസമ്മർദ്ദം (BP)',
};

const OR: UIStrings = {
  ...EN,
  greeting: 'ନମସ୍କାର',
  profile: 'ମୋ ପ୍ରୋଫାଇଲ୍',
  voice: 'କୁହନ୍ତୁ',
  speak: 'କୁହନ୍ତୁ',
  save: 'ସେଭ୍ କରନ୍ତୁ',
};

const AS: UIStrings = {
  ...BN,
  greeting: 'নমস্কাৰ',
  profile: 'মোৰ প্ৰফাইল',
};

const NE: UIStrings = {
  ...HI,
  greeting: 'नमस्ते',
  profile: 'मेरो प्रोफाइल',
};

const DICTIONARIES: Partial<Record<LanguageCode, UIStrings>> = {
  en: EN,
  hi: HI,
  auto: HI,
  hinglish: HINGLISH,
  bho: BHO,
  mai: MAI,
  mag: MAG,
  anp: { ...HI, profile: 'हमर प्रोफाइल', greeting: 'प्रणाम', voice: 'बोलऽ', speak: 'बोलऽ' },
  bjk: { ...HI, profile: 'हमर प्रोफाइल', greeting: 'प्रणाम', voice: 'बोलू', speak: 'बोलू' },
  sjp: { ...HI, profile: 'हमर प्रोफाइल', greeting: 'प्रणाम' },
  sat: { ...HI, greeting: 'जोहार' },
  ur: UR,
  bn: BN,
  mr: MR,
  te: TE,
  ta: TA,
  gu: GU,
  kn: KN,
  ml: ML,
  or: OR,
  pa: PA,
  as: AS,
  ne: NE,
  kok: MR,
  doi: HI,
  brx: HI,
  sa: { ...HI, greeting: 'नमस्कारः' },
  sd: UR,
  ks: UR,
  mni: BN,
  mizo: EN,
  kha: EN,
};

export function getUI(lang: LanguageCode): UIStrings {
  return DICTIONARIES[lang] || EN;
}

export function getRouteTitle(route: AppRoute, lang: LanguageCode): string {
  const s = getUI(lang);
  switch (route) {
    case 'dashboard': return s.dashboard;
    case 'sos': return s.sos;
    case 'ai-doctor': return s.aiDoctor;
    case 'scanner': return s.scanner;
    case 'skin-analyzer': return s.skinAnalyzer;
    case 'hospitals': return s.hospitals;
    case 'blood-bank': return s.bloodBank;
    case 'doctors': return s.doctors;
    case 'diagnostics': return s.diagnostics;
    case 'map': return s.map;
    case 'health-locker': return s.healthLocker;
    case 'family': return s.family;
    case 'history': return s.history;
    case 'profile': return s.profile;
    case 'settings': return s.settings;
    default: return 'HAMARA RAKSHAK AI';
  }
}
