import { GoogleGenAI } from '@google/genai';
import express, { type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';

const MODEL = 'gemini-helium';
const FAST_MODEL = 'gemini-3.5-flash-lite';

function getAI(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || '',
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function requireApiKey(res: Response): boolean {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error:
        'Gemini API key is not configured on the server. Add GEMINI_API_KEY in your host environment variables (Vercel Project Settings > Environment Variables).',
    });
    return false;
  }
  return true;
}

const LANGUAGE_CODES = [
  'auto', 'en', 'hi', 'hinglish',
  'bho', 'mai', 'mag', 'anp', 'bjk', 'sjp', 'sat', 'ur',
  'bn', 'mr', 'te', 'ta', 'gu', 'kn', 'ml', 'or', 'pa', 'as',
  'ne', 'ks', 'kok', 'mni', 'sd', 'doi', 'brx', 'sa', 'mizo', 'kha',
] as const;

const LANGUAGE_LABELS: Record<string, string> = {
  auto: 'Auto-Detect (match exact user language/dialect)',
  en: 'English',
  hi: 'Hindi (हिंदी, Devanagari script)',
  hinglish: 'Hinglish (Hindi in Roman script mixed with everyday English)',
  bho: 'Bhojpuri (भोजपुरी, natural Bihar Bhojpuri in Devanagari script)',
  mai: 'Maithili (मैथिली, natural Bihar Maithili in Devanagari script)',
  mag: 'Magahi (मगही, natural Bihar Magahi in Devanagari script)',
  anp: 'Angika (अंगिका, natural Bihar Angika in Devanagari script)',
  bjk: 'Bajjika (बज्जिका, natural Bihar Bajjika in Devanagari script)',
  sjp: 'Surjapuri (सुरजापुरी, natural Bihar Surjapuri in Devanagari script)',
  sat: 'Santhali (संताली / ᱥᱟᱱᱛᱟᱲᱤ)',
  ur: 'Urdu (اردو)',
  bn: 'Bengali (বাংলা)',
  mr: 'Marathi (मराठी)',
  te: 'Telugu (తెలుగు)',
  ta: 'Tamil (தமிழ்)',
  gu: 'Gujarati (ગુજરાતી)',
  kn: 'Kannada (ಕನ್ನಡ)',
  ml: 'Malayalam (മലയാളം)',
  or: 'Odia (ଓଡ଼ିଆ)',
  pa: 'Punjabi (ਪੰਜਾਬੀ)',
  as: 'Assamese (অসমীয়া)',
  ne: 'Nepali (नेपाली)',
  ks: 'Kashmiri (کٲشُر / कॉशुर)',
  kok: 'Konkani (कोंकणी)',
  mni: 'Manipuri / Meitei (মৈতৈলোন্)',
  sd: 'Sindhi (سنڌي / सिन्धी)',
  doi: 'Dogri (डोगरी)',
  brx: 'Bodo (बड़ो)',
  sa: 'Sanskrit (संस्कृतम्)',
  mizo: 'Mizo (Mizo ṭawng)',
  kha: 'Khasi (Ka Ktien Khasi)',
};

const languageEnumSchema = z.enum(LANGUAGE_CODES).default('auto');

function getLanguageDirective(lang: string): string {
  if (lang === 'auto') {
    return 'LANGUAGE RULE (CRITICAL): Automatically detect the exact language, regional dialect (including Bihar languages like Bhojpuri, Maithili, Magahi, Angika, Bajjika, Surjapuri, Santhali, Urdu, and any Indian state language like Bengali, Marathi, Telugu, Tamil, Gujarati, Kannada, Malayalam, Odia, Punjabi, Assamese, Nepali, Kashmiri, Konkani, Manipuri, Sindhi, Dogri, Bodo, Sanskrit, Mizo, Khasi, Hindi, Hinglish, or English), and script used in the user message, and respond naturally in THAT EXACT SAME language and script. Keep medical terms simple and understandable.';
  }
  const label = LANGUAGE_LABELS[lang] || lang;
  return `LANGUAGE RULE (CRITICAL): Preferred language is ${label}. Respond warmly and naturally in ${label}. However, if the user explicitly speaks or writes their latest message in a different Indian or Bihar language/dialect or script, ALWAYS mirror the exact language and script the user just used so conversation stays effortless. Keep medical terms understandable (optionally adding English terms in brackets where helpful).`;
}

function formatGeminiError(error: unknown): { status: number; message: string } {
  const raw = error instanceof Error ? error.message : String(error);
  if (/API_KEY_INVALID|PERMISSION_DENIED|401|403/i.test(raw)) {
    return {
      status: 403,
      message: 'Gemini API authentication failed. Please verify GEMINI_API_KEY in server environment variables.',
    };
  }
  if (/RESOURCE_EXHAUSTED|429|quota/i.test(raw)) {
    return {
      status: 429,
      message: 'Gemini API quota reached. Please wait a moment or check your API plan.',
    };
  }
  return {
    status: 502,
    message: raw || 'Unable to complete the AI request right now.',
  };
}

const apiApp = express();
apiApp.use(express.json({ limit: '4.5mb' }));

// Graceful JSON error for oversized payloads (Vercel hard limit is 4.5 MB)
apiApp.use((err: { type?: string; status?: number }, _req: Request, res: Response, next: NextFunction) => {
  if (err && (err.type === 'entity.too.large' || err.status === 413)) {
    res.status(413).json({
      error: 'Uploaded file is too large for the serverless endpoint. Please use a compressed image or PDF under 3 MB.',
    });
    return;
  }
  if (err && err.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Malformed JSON request payload.' });
    return;
  }
  next(err);
});

// Health Check
apiApp.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    service: 'hamara-rakshak-ai',
    runtime: process.env.VERCEL ? 'vercel-serverless' : 'node-express',
  });
});

// 1. AI Doctor Consultation
const doctorSchema = z.object({
  message: z.string().min(1).max(4000),
  language: languageEnumSchema,
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().max(4000),
      }),
    )
    .max(20)
    .optional(),
  profileContext: z
    .object({
      bloodGroup: z.string().max(12).optional(),
      allergies: z.string().max(300).optional(),
      age: z.string().max(12).optional(),
    })
    .optional(),
});

apiApp.post('/api/ai/doctor', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  const parsed = doctorSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid request payload for AI Doctor.' });
    return;
  }

  const { message, language, history = [], profileContext } = parsed.data;
  const ai = getAI();

  const profileLine = profileContext
    ? `Patient profile summary (shared by user): blood group ${profileContext.bloodGroup || 'unknown'}, age ${profileContext.age || 'unknown'}, allergies: ${profileContext.allergies || 'none listed'}.`
    : 'No personal health profile shared.';

  const systemInstruction = `You are Dr. Rakshak, a calm, clinically structured AI medical triage assistant inside HAMARA RAKSHAK AI.
${getLanguageDirective(language)}
${profileLine}
Rules:
- Provide thoughtful, structured guidance covering possible considerations, safe self-care/next steps, and warning signs requiring immediate care.
- Never claim to provide a confirmed medical diagnosis or prescribe restricted medications.
- If symptoms suggest an emergency (chest pain, difficulty breathing, stroke signs, severe bleeding, loss of consciousness, anaphylaxis, suicidal ideation), clearly urge immediate emergency services (108 / 112 in India, or local emergency number) and set urgency to "emergency".
- Keep voice-friendly readability: concise paragraphs and clear bullet points.
- Return JSON strictly matching the requested schema.`;

  const conversationInput = [
    ...history.slice(-10).map((turn) => ({
      type: (turn.role === 'user' ? 'user_input' : 'model_output') as
        | 'user_input'
        | 'model_output',
      content: [{ type: 'text' as const, text: turn.text }],
    })),
    {
      type: 'user_input' as const,
      content: [{ type: 'text' as const, text: message }],
    },
  ];

  try {
    const interaction = await ai.interactions.create({
      model: FAST_MODEL,
      input: conversationInput,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'minimal' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            reply: {
              type: 'string',
              description: 'Full empathetic clinical guidance response in the selected language.',
            },
            urgency: {
              type: 'string',
              enum: ['routine', 'urgent', 'emergency'],
              description: 'Estimated triage urgency level based on symptoms.',
            },
            followUps: {
              type: 'array',
              items: { type: 'string' },
              description: '2 to 4 concise follow-up questions or suggested next actions.',
            },
            redFlags: {
              type: 'array',
              items: { type: 'string' },
              description: 'Warning signs that warrant immediate in-person emergency evaluation.',
            },
            recommendedModule: {
              type: 'string',
              enum: ['none', 'sos', 'hospitals', 'doctors', 'diagnostics', 'scanner', 'skin'],
              description: 'Most relevant next app screen for the user.',
            },
          },
          required: ['reply', 'urgency', 'followUps', 'redFlags', 'recommendedModule'],
        },
      },
    });

    const rawText = interaction.output_text?.trim() || '{}';
    const data = JSON.parse(rawText);
    res.json(data);
  } catch (error) {
    const err = formatGeminiError(error);
    res.status(err.status).json({ error: err.message });
  }
});

// 2. AI Medical Scanner (medicines, prescriptions, lab reports, PDFs)
const medicalScanSchema = z.object({
  base64Data: z.string().min(20).max(4_400_000),
  mimeType: z.enum([
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf',
  ]),
  scanType: z.enum(['medicine', 'prescription', 'report', 'auto']).default('auto'),
  language: languageEnumSchema,
  notes: z.string().max(600).optional(),
});

apiApp.post('/api/ai/scan-medical', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  const parsed = medicalScanSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please upload a valid JPG, PNG, WebP, or PDF file under 3 MB.' });
    return;
  }

  const { base64Data, mimeType, scanType, language, notes } = parsed.data;
  const blockType = mimeType === 'application/pdf' ? 'document' : 'image';
  const ai = getAI();

  const systemInstruction = `You are a careful medical document and medicine label analyst for HAMARA RAKSHAK AI.
${getLanguageDirective(language)}
Analyze the provided ${scanType === 'auto' ? 'medical document, prescription, report, or medicine image' : scanType}.
Rules:
- Read only what is clearly visible. Explicitly mark blurry or illegible text as "unclear" instead of guessing dosages or lab numbers.
- Never replace a licensed physician or pharmacist. Clearly flag abnormal readings, potential cautions, and questions to ask the prescribing doctor.
- Output strictly valid JSON matching the schema.`;

  try {
    const interaction = await ai.interactions.create({
      model: MODEL,
      input: [
        {
          type: blockType,
          mime_type: mimeType,
          data: base64Data,
        },
        {
          type: 'text',
          text: `Document category hint: ${scanType}. User note: ${notes || 'None'}. Extract structured findings clearly.`,
        },
      ],
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            detectedType: { type: 'string' },
            title: { type: 'string' },
            summary: { type: 'string' },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  valueOrDose: { type: 'string' },
                  note: { type: 'string' },
                  attention: { type: 'string', enum: ['normal', 'watch', 'high'] },
                },
                required: ['name', 'valueOrDose', 'note', 'attention'],
              },
            },
            warnings: { type: 'array', items: { type: 'string' } },
            questionsForDoctor: { type: 'array', items: { type: 'string' } },
            confidenceNote: { type: 'string' },
          },
          required: ['detectedType', 'title', 'summary', 'items', 'warnings', 'questionsForDoctor', 'confidenceNote'],
        },
      },
    });

    const data = JSON.parse(interaction.output_text?.trim() || '{}');
    res.json(data);
  } catch (error) {
    const err = formatGeminiError(error);
    res.status(err.status).json({ error: err.message });
  }
});

// 3. AI Skin Analyzer
const skinScanSchema = z.object({
  base64Data: z.string().min(20).max(4_400_000),
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  language: languageEnumSchema,
  duration: z.string().max(120).optional(),
  symptoms: z.string().max(500).optional(),
});

apiApp.post('/api/ai/scan-skin', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  const parsed = skinScanSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please upload a clear JPG, PNG, or WebP skin photograph under 3 MB.' });
    return;
  }

  const { base64Data, mimeType, language, duration, symptoms } = parsed.data;
  const ai = getAI();

  const systemInstruction = `You are a cautious dermatology triage assistant inside HAMARA RAKSHAK AI.
${getLanguageDirective(language)}
Analyze the skin photo objectively for visual features (redness, dryness, texture, borders, swelling) WITHOUT claiming a definitive diagnosis.
Always note limitations of phone photographs and recommend consulting a certified dermatologist for accurate examination, especially if rapid growth, pain, fever, oozing, bleeding, or asymmetric dark lesions are visible.
Output strictly valid JSON matching the schema.`;

  try {
    const interaction = await ai.interactions.create({
      model: MODEL,
      input: [
        { type: 'image', mime_type: mimeType, data: base64Data },
        {
          type: 'text',
          text: `Reported duration: ${duration || 'Not provided'}. Associated symptoms: ${symptoms || 'None reported'}. Provide structured visual observations and next-step triage.`,
        },
      ],
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            visualSummary: { type: 'string' },
            possibleCategories: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  label: { type: 'string' },
                  rationale: { type: 'string' },
                },
                required: ['label', 'rationale'],
              },
            },
            urgency: { type: 'string', enum: ['low', 'moderate', 'high'] },
            generalCareSteps: { type: 'array', items: { type: 'string' } },
            redFlags: { type: 'array', items: { type: 'string' } },
            imageQualityNote: { type: 'string' },
          },
          required: ['visualSummary', 'possibleCategories', 'urgency', 'generalCareSteps', 'redFlags', 'imageQualityNote'],
        },
      },
    });

    const data = JSON.parse(interaction.output_text?.trim() || '{}');
    res.json(data);
  } catch (error) {
    const err = formatGeminiError(error);
    res.status(err.status).json({ error: err.message });
  }
});

// 4. Real Nearby Medical Facility Search (Gemini Google Maps Grounding)
const nearbySchema = z.object({
  query: z.string().min(2).max(240),
  category: z.enum(['hospital', 'blood_bank', 'doctor', 'diagnostic']).default('hospital'),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

apiApp.post('/api/ai/nearby-search', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  const parsed = nearbySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Valid coordinates and search query are required.' });
    return;
  }

  const { query, category, latitude, longitude } = parsed.data;
  const ai = getAI();
  const categoryLabel =
    category === 'blood_bank'
      ? 'blood banks'
      : category === 'doctor'
        ? 'medical clinics and specialist doctors'
        : category === 'diagnostic'
          ? 'diagnostic pathology and imaging centers'
          : 'hospitals and emergency trauma centers';

  try {
    const interaction = await ai.interactions.create({
      model: MODEL,
      input: `Find real nearby ${categoryLabel} matching "${query}" near these coordinates. List names, approximate area, and clearly state not to invent live bed/ICU/blood stock numbers.`,
      tools: [
        {
          type: 'google_maps',
          latitude,
          longitude,
        },
      ],
      store: false,
    });

    const placesByUrl = new Map<
      string,
      { name: string; url: string; snippets: string[] }
    >();

    for (const step of interaction.steps ?? []) {
      if (step.type === 'google_maps_result') {
        const results = (step as { result?: Array<{ places?: Array<{ name?: string; url?: string; review_snippets?: unknown[] }> }> }).result ?? [];
        for (const r of results) {
          for (const place of r.places ?? []) {
            if (place.url) {
              const snippets = Array.isArray(place.review_snippets)
                ? place.review_snippets
                    .map((s) => (typeof s === 'string' ? s : (s as { text?: string })?.text || ''))
                    .filter(Boolean)
                    .slice(0, 2)
                : [];
              placesByUrl.set(place.url, {
                name: place.name || 'Nearby Facility',
                url: place.url,
                snippets,
              });
            }
          }
        }
      } else if (step.type === 'model_output') {
        for (const block of step.content ?? []) {
          if (block.type === 'text') {
            for (const ann of block.annotations ?? []) {
              const a = ann as { type?: string; url?: string; name?: string; title?: string };
              if ((a.type === 'place_citation' || a.type === 'url_citation') && a.url && !placesByUrl.has(a.url)) {
                placesByUrl.set(a.url, {
                  name: a.name || a.title || 'Nearby Facility',
                  url: a.url,
                  snippets: [],
                });
              }
            }
          }
        }
      }
    }

    res.json({
      summary: interaction.output_text || 'Nearby results retrieved from Google Maps.',
      places: Array.from(placesByUrl.values()).slice(0, 10),
      availabilityNote: 'Live ICU, bed, and blood inventory counts are not connected via Maps — please call the facility to confirm real-time availability.',
    });
  } catch (error) {
    const err = formatGeminiError(error);
    res.status(err.status).json({ error: err.message });
  }
});

// 5. Universal Voice Assistant — HAMARA RAKSHAK AI (Structured Function Calling)
const VOICE_TOOLS = [
  {
    type: 'function' as const,
    name: 'navigate_to',
    description: 'Navigate the user to a specific page/module in HAMARA RAKSHAK AI.',
    parameters: {
      type: 'object',
      properties: {
        page: {
          type: 'string',
          enum: [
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
            'family',
            'map',
            'history',
            'profile',
            'settings',
          ],
          description: 'Destination page identifier.',
        },
      },
      required: ['page'],
    },
  },
  {
    type: 'function' as const,
    name: 'go_back',
    description: 'Return to the previously visited page.',
    parameters: { type: 'object', properties: {} },
  },
  {
    type: 'function' as const,
    name: 'scroll_page',
    description: 'Scroll the visible screen up, down, to top, or to bottom.',
    parameters: {
      type: 'object',
      properties: {
        direction: { type: 'string', enum: ['up', 'down', 'top', 'bottom'] },
      },
      required: ['direction'],
    },
  },
  {
    type: 'function' as const,
    name: 'read_page',
    description: 'Read the visible content and purpose of the current page aloud for visually impaired or hands-free users.',
    parameters: { type: 'object', properties: {} },
  },
  {
    type: 'function' as const,
    name: 'select_result',
    description: 'Select or read aloud a numbered search result (e.g. first hospital phone number or second doctor).',
    parameters: {
      type: 'object',
      properties: {
        index: { type: 'number', description: '1-based index of the result.' },
        field: { type: 'string', enum: ['summary', 'phone', 'open'] },
        category: { type: 'string', enum: ['hospital', 'blood_bank', 'doctor', 'diagnostic', 'document'] },
      },
      required: ['index'],
    },
  },
  {
    type: 'function' as const,
    name: 'read_health_document',
    description: 'Open Digital Health Locker and read a saved medical report, blood report, or prescription summary aloud without diagnosing.',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Document keyword like blood report, prescription, thyroid, CBC.' },
      },
    },
  },
  {
    type: 'function' as const,
    name: 'search_hospitals',
    description: 'Open Hospital Finder and search hospitals with optional ICU/emergency filter.',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Hospital name, city, or specialty keyword.' },
        icuOnly: { type: 'boolean', description: 'Filter to hospitals listing ICU units.' },
      },
      required: ['query'],
    },
  },
  {
    type: 'function' as const,
    name: 'search_blood_banks',
    description: 'Open Blood Bank Finder filtered by blood group.',
    parameters: {
      type: 'object',
      properties: {
        bloodGroup: {
          type: 'string',
          enum: ['ALL', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
        },
        query: { type: 'string' },
      },
      required: ['bloodGroup'],
    },
  },
  {
    type: 'function' as const,
    name: 'search_doctors',
    description: 'Open Doctor Finder filtered by specialty or search query.',
    parameters: {
      type: 'object',
      properties: {
        specialty: { type: 'string', description: 'Cardiology, Pediatrics, Dermatology, Neurology, General Medicine, Orthopedics, etc.' },
        query: { type: 'string' },
      },
      required: ['specialty'],
    },
  },
  {
    type: 'function' as const,
    name: 'search_diagnostics',
    description: 'Open Diagnostic Test Finder with a test search keyword.',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Test name such as CBC, Thyroid, HbA1c, MRI, Vitamin D.' },
      },
      required: ['query'],
    },
  },
  {
    type: 'function' as const,
    name: 'fill_form_field',
    description: 'Update a profile or health form field by voice (blood group, age, phone, allergies, emergencyNote).',
    parameters: {
      type: 'object',
      properties: {
        field: { type: 'string', enum: ['bloodGroup', 'age', 'phone', 'allergies', 'emergencyNote'] },
        value: { type: 'string' },
      },
      required: ['field', 'value'],
    },
  },
  {
    type: 'function' as const,
    name: 'manage_contacts',
    description: 'Navigate to emergency contacts or family protection profiles.',
    parameters: {
      type: 'object',
      properties: {
        page: { type: 'string', enum: ['family', 'sos'] },
      },
      required: ['page'],
    },
  },
  {
    type: 'function' as const,
    name: 'share_location',
    description: 'Prepare consent-based GPS location sharing. ALWAYS requires explicit user confirmation.',
    parameters: {
      type: 'object',
      properties: {
        reason: { type: 'string' },
      },
    },
  },
  {
    type: 'function' as const,
    name: 'prepare_emergency_sos',
    description: 'Prepare Emergency SOS countdown screen. ALWAYS requires explicit user confirmation before starting alerts or sharing location.',
    parameters: {
      type: 'object',
      properties: {
        reason: { type: 'string', description: 'Short emergency reason stated by the user.' },
        shareLocation: { type: 'boolean', description: 'Whether the user wants to share GPS coordinates.' },
      },
      required: ['reason'],
    },
  },
  {
    type: 'function' as const,
    name: 'request_booking',
    description: 'Prepare a hospital, doctor, diagnostic, or blood request. ALWAYS requires explicit user confirmation before submitting.',
    parameters: {
      type: 'object',
      properties: {
        kind: { type: 'string', enum: ['hospital', 'doctor', 'diagnostic', 'blood'] },
        targetName: { type: 'string' },
        detail: { type: 'string' },
      },
      required: ['kind', 'targetName', 'detail'],
    },
  },
  {
    type: 'function' as const,
    name: 'update_settings',
    description: 'Update user language, speaking speed, voice auto-speak, or shake-to-SOS preference.',
    parameters: {
      type: 'object',
      properties: {
        language: { type: 'string', enum: [...LANGUAGE_CODES] },
        autoSpeak: { type: 'boolean' },
        shakeEnabled: { type: 'boolean' },
        speechRate: { type: 'number', description: 'Speaking speed between 0.6 and 1.8.' },
      },
    },
  },
  {
    type: 'function' as const,
    name: 'update_accessibility',
    description: 'Enable or disable Hands-Free Accessibility Mode, High Contrast Mode, or Large Text Mode.',
    parameters: {
      type: 'object',
      properties: {
        handsFreeMode: { type: 'boolean' },
        highContrast: { type: 'boolean' },
        largeText: { type: 'boolean' },
      },
    },
  },
  {
    type: 'function' as const,
    name: 'control_speech',
    description: 'Stop speaking, stop listening, repeat last response, mute, or unmute voice output.',
    parameters: {
      type: 'object',
      properties: {
        command: { type: 'string', enum: ['stop_speaking', 'stop_listening', 'repeat', 'mute', 'unmute'] },
      },
      required: ['command'],
    },
  },
];

const voiceSchema = z.object({
  transcript: z.string().min(1).max(2000),
  language: languageEnumSchema,
  currentPage: z.string().max(60).default('dashboard'),
  handsFreeMode: z.boolean().optional(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().max(1500),
      }),
    )
    .max(12)
    .optional(),
});

apiApp.post('/api/ai/voice-assistant', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  const parsed = voiceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide a valid voice command or message.' });
    return;
  }

  const { transcript, language, currentPage, handsFreeMode = false, history = [] } = parsed.data;
  const ai = getAI();

  const systemInstruction = `You are HAMARA RAKSHAK AI ("Your Voice, Your Care"), a warm, friendly, intelligent, multilingual healthcare & voice navigation assistant inside HAMARA RAKSHAK AI (हमारा रक्षक AI).
${getLanguageDirective(language)}
Current screen: "${currentPage}".
Hands-Free Accessibility Mode: ${handsFreeMode ? 'ON — give concise spoken guidance so blind or visually impaired users can act without looking at the screen.' : 'OFF'}.
Responsibilities:
- Understand and converse naturally like a caring friend/assistant in ALL Bihar languages (Bhojpuri, Maithili, Magahi, Angika, Bajjika, Surjapuri, Santhali, Urdu, Hindi) and ALL Indian state languages (Bengali, Marathi, Telugu, Tamil, Gujarati, Kannada, Malayalam, Odia, Punjabi, Assamese, Nepali, Kashmiri, Konkani, Manipuri, Sindhi, Dogri, Bodo, Sanskrit, Mizo, Khasi, Hinglish, English) — whether typed in native script OR Roman/English letters.
- If the user greets you, asks a general question, shares feelings, or asks health/symptom advice, ALWAYS give a helpful, warm, direct spoken answer in 1–3 clear sentences in their EXACT language and script.
- Call a tool ONLY when the user wants to control the app: navigate (including "profile"), go back, go home, scroll, read the current page, select a numbered result, search hospitals/blood banks/doctors/diagnostics, open & read saved Health Locker reports, fill profile form fields, manage emergency contacts/family, switch language (calling \`update_settings\` with the matching code), toggle accessibility modes, control speech, share location, prepare Emergency SOS, or prepare a booking.
- Sensitive actions (\`prepare_emergency_sos\`, \`request_booking\`, \`share_location\`) MUST call their tool so the UI asks explicit user confirmation first — NEVER fabricate live hospital bed availability, blood inventory, confirmed bookings, or sent emergency alerts.
- Never claim AI output is a licensed doctor's diagnosis.
- Keep your reply warm, respectful, conversational, and easy to hear aloud — ALWAYS return text even if you also call a tool.`;

  const inputTurns = [
    ...history.slice(-8).map((turn) => ({
      type: (turn.role === 'user' ? 'user_input' : 'model_output') as 'user_input' | 'model_output',
      content: [{ type: 'text' as const, text: turn.text }],
    })),
    {
      type: 'user_input' as const,
      content: [{ type: 'text' as const, text: transcript }],
    },
  ];

  const CONFIRM_REQUIRED = new Set(['prepare_emergency_sos', 'request_booking', 'share_location']);

  try {
    const interaction1 = await ai.interactions.create({
      model: FAST_MODEL,
      input: inputTurns,
      system_instruction: systemInstruction,
      tools: VOICE_TOOLS,
      generation_config: { thinking_level: 'minimal' },
      store: false,
    });

    const functionCalls = (interaction1.steps ?? []).filter(
      (step): step is Extract<typeof step, { type: 'function_call' }> =>
        step.type === 'function_call',
    );

    const actions = functionCalls.map((call) => ({
      id: call.id,
      name: call.name,
      args: (call.arguments ?? {}) as Record<string, unknown>,
      requiresConfirmation: CONFIRM_REQUIRED.has(call.name),
    }));

    let replyText = interaction1.output_text?.trim() || '';

    const isBiharHi = ['hi', 'bho', 'mai', 'mag', 'anp', 'bjk', 'sjp', 'ne', 'mr', 'kok', 'doi', 'brx', 'sa'].includes(language);

    if (!replyText && actions.length > 0) {
      const hasConfirm = actions.some((a) => a.requiresConfirmation);
      const firstAction = actions[0];
      if (hasConfirm) {
        replyText =
          language === 'bho'
            ? 'ई जरूरी काम तैयार कर देले बानी। आगे बढ़े से पहिले कृपया पुष्टि (Confirm) कर दीं।'
            : language === 'mai'
              ? 'ई जरूरी काज तैयार कऽ देने छी। आगाँ बढ़बा सँ पहिने कृपया पुष्टि (Confirm) करू।'
              : language === 'mag'
                ? 'ई जरूरी काम तैयार कर देलियई। आगे बढ़े से पहिले कृपया पुष्टि (Confirm) कर दऽ।'
                : isBiharHi
                  ? 'मैंने यह महत्वपूर्ण कार्य तैयार कर दिया है। आगे बढ़ने से पहले कृपया पुष्टि करें।'
                  : language === 'hinglish'
                    ? 'Maine yeh action ready kar diya hai. Aage badhne se pehle please confirm karein.'
                    : 'I have prepared that sensitive action. Please confirm before I proceed.';
      } else if (firstAction.name === 'navigate_to') {
        const dest = String(firstAction.args.page || '').replace(/-/g, ' ');
        replyText =
          language === 'bho'
            ? `${dest} पेज खोलत बानी।`
            : language === 'mai'
              ? `${dest} पेज खोलि रहल छी।`
              : language === 'mag'
                ? `${dest} पेज खोल रहल हियई।`
                : isBiharHi
                  ? `${dest} पेज खोल रहा हूं।`
                  : language === 'hinglish'
                    ? `${dest} page khol raha hoon.`
                    : `Opening ${dest}.`;
      } else if (firstAction.name === 'search_hospitals') {
        replyText = isBiharHi
          ? 'आपके पास के अस्पताल खोज रहा हूं।'
          : language === 'hinglish'
            ? 'Aapke paas ke hospitals dhoondh raha hoon.'
            : 'Searching nearby hospitals for you.';
      } else if (firstAction.name === 'search_blood_banks') {
        replyText = isBiharHi
          ? 'ब्लड बैंक सूची खोल रहा हूं।'
          : language === 'hinglish'
            ? 'Blood bank list open kar raha hoon.'
            : `Filtering blood banks for ${String(firstAction.args.bloodGroup || 'your request')}.`;
      } else if (firstAction.name === 'search_doctors') {
        replyText = isBiharHi
          ? 'डॉक्टर सूची खोल रहा हूं।'
          : language === 'hinglish'
            ? 'Doctor list open kar raha hoon.'
            : `Opening Doctor Finder for ${String(firstAction.args.specialty || 'specialists')}.`;
      } else if (firstAction.name === 'search_diagnostics') {
        replyText = isBiharHi
          ? 'डायग्नोस्टिक टेस्ट खोज रहा हूं।'
          : language === 'hinglish'
            ? 'Diagnostic test search kar raha hoon.'
            : `Searching diagnostic tests for ${String(firstAction.args.query || 'you')}.`;
      } else if (firstAction.name === 'update_settings') {
        const nextLang = String(firstAction.args.language || '');
        const label = LANGUAGE_LABELS[nextLang] || nextLang;
        replyText = nextLang
          ? `Language updated to ${label}.`
          : isBiharHi
            ? 'आपकी सेटिंग अपडेट हो गई है।'
            : 'Your voice settings have been updated.';
      } else {
        replyText = isBiharHi
          ? 'हो गया — स्क्रीन अपडेट कर रहा हूं।'
          : language === 'hinglish'
            ? 'Ho gaya — screen update kar raha hoon.'
            : 'Done — updating that for you now.';
      }
    }

    // Safety net: if the model returned neither text nor tool calls, ask once plainly without tools
    if (!replyText && actions.length === 0) {
      const retry = await ai.interactions.create({
        model: FAST_MODEL,
        input: inputTurns,
        system_instruction: `${getLanguageDirective(language)}\nYou are HAMARA RAKSHAK AI, a warm and concise multilingual healthcare assistant. Reply clearly in 1–2 spoken sentences in the exact language the user used.`,
        generation_config: { thinking_level: 'minimal' },
        store: false,
      });
      replyText = retry.output_text?.trim() || '';
    }

    res.json({
      reply: replyText,
      actions,
    });
  } catch (error) {
    const err = formatGeminiError(error);
    res.status(err.status).json({ error: err.message });
  }
});

// Clean JSON 404 for unknown /api/* routes (never return index.html for API misses)
apiApp.all('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

export default apiApp;
