# HAMARA RAKSHAK AI (हमारा रक्षक AI)

**HAMARA RAKSHAK AI** is an AI-powered, multilingual, voice-first emergency and healthcare web platform (PWA) built with React 19, TypeScript, Express, Firebase, and Gemini. It combines a **1-minute Emergency SOS siren with 5-contact high-alert dispatch**, a **32-language AI Doctor (`Dr. Rakshak`) and hands-free voice navigator**, **medical document & skin scanning**, **live GPS hospital/blood-bank discovery**, **manual health vitals tracking**, **Digital Health Locker**, and **Family Protection**.

> **Important Medical Notice:** `Dr. Rakshak`, the Medical Scanner, and the Skin Analyzer provide informational triage guidance only and do not replace professional medical diagnosis or emergency services. In life-threatening situations, call **108** (Ambulance) or **112** (Emergency) immediately.

---

## Table of Contents

- [Core Features](#core-features)
- [Application Flowcharts](#application-flowcharts)
  - [1. User Journey & Platform Flow](#1-user-journey--platform-flow)
  - [2. 1-Minute Emergency SOS Siren & Dispatch Flow](#2-1-minute-emergency-sos-siren--dispatch-flow)
  - [3. System Architecture & Multilingual Voice Pipeline](#3-system-architecture--multilingual-voice-pipeline)
- [32 Supported Languages](#32-supported-languages)
- [Pages & Modules](#pages--modules)
- [API Endpoints](#api-endpoints)
- [Firestore Data Model & Security](#firestore-data-model--security)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [Local Development](#local-development)
- [Deployment (Node.js & Vercel)](#deployment-nodejs--vercel)
- [Honest Capability Matrix](#honest-capability-matrix)

---

## Core Features

- **Minimalist 6-Second Animated Landing Splash:** Pure brand entry (`HAMARA RAKSHAK AI`) with a 6-second animation before entering the platform.
- **1-Minute Emergency SOS Siren & 5-Number Setup:**
  - Prompts new/signed-in users to configure up to **5 emergency contacts** on entry (with Skip option and full 5-slot management on the SOS page). No fake sample contacts are seeded for real users.
  - Clicking **Start SOS** (or shake / voice confirmation) activates a continuous **60-second loud Web Audio API siren** (`sawtooth` + `triangle` oscillators sweeping 780–1560 Hz) paired with Android tactile vibration (`navigator.vibrate`).
  - Includes a prominent **CANCEL & STOP SIREN** button throughout the countdown.
  - If not cancelled before `00:00`, the app logs the `SOSEvent`, posts an alert notification, triggers a pre-filled group `sms:` composer targeting all saved numbers with a **HIGH ALERT - DANGER** message (live Google Maps GPS link, coordinates, accuracy, timestamp, and full user profile details), and shows one-tap **Group SMS**, **WhatsApp**, **Share**, **Copy**, **Call**, and **108 / 112** actions.
- **Multilingual AI Doctor (`Dr. Rakshak`) & Voice Assistant:**
  - Understands and replies in **32 languages** with automatic language detection and strict mirroring (including Bihar regional languages like Bhojpuri, Maithili, Magahi, Angika, Bajjika, Surjapuri, Santhali, Urdu, plus Indian state languages, Hindi, Hinglish, and English).
  - Universal floating **Voice Orb** supports spoken and typed navigation commands, SOS triggering, hospital/blood searches, and conversational guidance.
  - **High-pitch TTS enabled by default (`1.38×`)** with user-configurable speech pitch slider (`0.9–1.7`), speech rate controls, regional voice fallback, and a **Test Voice** button in Settings.
- **Dashboard & Manual Health Vitals:**
  - Redesigned command dashboard featuring a rapid SOS/108/112 strip, vitals snapshot cards, interactive **Recharts** AreaChart (Heart Rate, SpO2, BP), and tabular reading ledger with delete.
  - Real users start with **empty vitals** so they can enter and persist their own Heart Rate, SpO2, Blood Pressure, Glucose, and Temperature measurements.
- **AI Medical Scanner & Skin Analyzer:** Upload or capture images/PDFs (up to **3 MB** on serverless routes) for structured medicine, prescription, lab report, and skin triage explanations.
- **Healthcare Discovery & Map:** Find nearby hospitals, blood banks, doctors, and diagnostic centers via Gemini Google Maps grounding (`POST /api/ai/nearby-search`) alongside bundled baseline directories.
- **Dedicated User Profile & Digital Health Locker:** Manage personal health identity (`displayName`, `phone`, `email`, `bloodGroup`, `age`, `allergies`, `emergencyNote`) synced with Firestore, plus document metadata storage in the Digital Health Locker.
- **Family Protection & Donor Registration:** Manage consent-based family member profiles and private blood donor availability.
- **Offline-Ready PWA:** Installable Progressive Web App with service worker caching, online/offline indicator, and route-based code splitting (keeping `LandingPage` and `EmergencySOSPage` eager for zero-delay critical access).

---

## Application Flowcharts

### 1. User Journey & Platform Flow

```mermaid
flowchart TD
    A[App Launch] --> B[6-Second Animated Landing Splash\nHAMARA RAKSHAK AI]
    B --> C{Authenticated or\nDemo Mode?}
    C -- No --> D[Auth Page\nGoogle Sign-In / Hackathon Demo]
    D --> E{Real User & No\nEmergency Contacts?}
    C -- Yes --> E
    E -- Yes --> F[5 Emergency Numbers Setup Modal\nSave up to 5 / Skip for now]
    E -- No --> G[Dashboard Command Center]
    F --> G

    G --> H[Emergency SOS\n1-Min Siren + Dispatch]
    G --> I[Dr. Rakshak\nMultilingual AI Doctor]
    G --> J[Medical Scanner\n& Skin Analyzer]
    G --> K[Find Care\nHospitals / Blood / Doctors / Labs / Map]
    G --> L[Digital Health Locker\n& Family Protection]
    G --> M[Profile & Settings\nLanguage / Voice Pitch / Alerts]
    G --> N[Universal Voice Orb\nSpeak or Type Anytime]
    N -->|Tool Calling / Navigation| G
    N -->|Confirmed Trigger| H
```

### 2. 1-Minute Emergency SOS Siren & Dispatch Flow

```mermaid
flowchart TD
    S0[User Triggers SOS\nManual Button / Shake / Voice Confirm] --> S1[Start 60s Countdown\n+ Refresh Live GPS Lock]
    S1 --> S2[Start Continuous Web Audio Siren\n780-1560 Hz + Device Vibration]
    S2 --> S3{User Taps\nCANCEL & STOP SIREN?}
    S3 -- Yes --> S4[Stop Siren & Vibration\nLog SOSEvent as 'cancelled'\nShow Safe Toast]
    S3 -- No, Timer Reaches 00:00 --> S5[Stop Siren & Play Alert Tone]
    S5 --> S6[Log SOSEvent as 'triggered'\nCreate 'sos' Notification in Firestore]
    S6 --> S7[Build HIGH ALERT - DANGER Payload\nGoogle Maps GPS + Coordinates + Accuracy\nTimestamp + Name / Phone / Blood / Age / Allergies]
    S7 --> S8[Auto-Trigger Pre-filled Group SMS Link\nsms:num1,...,num5?body=...]
    S8 --> S9[Show High-Alert Dispatch Panel\nOne-Tap Group SMS / WhatsApp / Share / Copy / 108 / 112]
```

### 3. System Architecture & Multilingual Voice Pipeline

```mermaid
flowchart LR
    subgraph Client ["Frontend (React 19 + Vite PWA)"]
        UI[Pages & Dashboard\nTailwind v4 + Recharts + Three.js]
        VO[Voice Orb & Speech Engine\nWeb Speech STT / TTS 1.38x Pitch]
        LD[Auto Language Detector\nUnicode Script + Dialect Hints]
        SR[Emergency Siren Engine\nWeb Audio API + Vibrate]
        FB_C[Firebase SDK\nGoogle Auth + Firestore]
        LS[localStorage Sandbox\nDemo State & Local Prefs]
    end

    subgraph Server ["Backend API (Express in server.ts & api/index.ts)"]
        API_D[POST /api/ai/doctor]
        API_V[POST /api/ai/voice-assistant]
        API_M[POST /api/ai/scan-medical]
        API_S[POST /api/ai/scan-skin]
        API_N[POST /api/ai/nearby-search]
        API_H[GET /api/health]
    end

    subgraph External ["Cloud & AI Services"]
        GF[Gemini 3.5 Flash-Lite\nminimal thinking]
        GH[Gemini Helium\nvision & maps grounding]
        FDB[(Cloud Firestore\nUID-Isolated Collections)]
        AUTH[Firebase Authentication]
    end

    VO --> LD --> API_V
    UI --> API_D & API_M & API_S & API_N
    API_D & API_V --> GF
    API_M & API_S & API_N --> GH
    FB_C --> AUTH & FDB
    UI --> SR & LS
    GF & GH --> Server --> UI --> VO
```

---

## 32 Supported Languages

The platform uses `src/lib/languages.ts` to support script detection, regional dialect hints, STT/TTS locale mapping, and fallback voices:

| Group | Languages |
| --- | --- |
| **Primary (4)** | Auto-Detect (`auto`), English (`en`), Hindi (`hi`), Hinglish (`hinglish`) |
| **Bihar Regional & Scheduled (8)** | Bhojpuri (`bho`), Maithili (`mai`), Magahi (`mag`), Angika (`anp`), Bajjika (`bjk`), Surjapuri (`sjp`), Santhali (`sat`), Urdu (`ur`) |
| **Indian State & Scheduled (20)** | Bengali (`bn`), Marathi (`mr`), Telugu (`te`), Tamil (`ta`), Gujarati (`gu`), Kannada (`kn`), Malayalam (`ml`), Odia (`or`), Punjabi (`pa`), Assamese (`as`), Nepali (`ne`), Kashmiri (`ks`), Konkani (`kok`), Manipuri/Meitei (`mni`), Sindhi (`sd`), Dogri (`doi`), Bodo (`brx`), Sanskrit (`sa`), Mizo (`mizo`), Khasi (`kha`) |

---

## Pages & Modules

| Route / Page | File | Purpose |
| --- | --- | --- |
| Landing | `src/pages/LandingPage.tsx` | 6-second animated brand splash (`HAMARA RAKSHAK AI`) |
| Auth | `src/pages/AuthPage.tsx` | Google Sign-In and isolated Hackathon Demo sandbox |
| Dashboard | `src/pages/DashboardPage.tsx` | Command center, rapid SOS/108/112 strip, vitals entry & Recharts graph, care hub |
| Emergency SOS | `src/pages/EmergencySOSPage.tsx` | 1-minute siren countdown, GPS lock, cancel control, 5-contact manager, high-alert dispatch |
| AI Doctor | `src/pages/AIDoctorPage.tsx` | Multilingual clinical triage chat with urgency levels, red flags, follow-ups & voice |
| Medical Scanner | `src/pages/MedicalScannerPage.tsx` | Image/PDF scanning for medicines, prescriptions, and lab reports |
| Skin Analyzer | `src/pages/SkinAnalyzerPage.tsx` | Dermatological image triage guidance |
| Hospital Finder | `src/pages/HospitalFinderPage.tsx` | Nearby hospital discovery & booking requests |
| Blood Bank Finder | `src/pages/BloodBankFinderPage.tsx` | Blood bank search & donor registration |
| Doctor Finder | `src/pages/DoctorFinderPage.tsx` | Specialist search & consultation request logs |
| Diagnostics Finder | `src/pages/DiagnosticsFinderPage.tsx` | Diagnostic labs & test discovery |
| Healthcare Map | `src/pages/HealthcareMapPage.tsx` | Interactive healthcare map view |
| Health Locker | `src/pages/HealthLockerPage.tsx` | Digital health document metadata vault |
| Family Protection | `src/pages/FamilyProtectionPage.tsx` | Family member profiles & location sharing consent |
| History & Alerts | `src/pages/HistoryNotificationsPage.tsx` | SOS history, booking logs, and notifications feed |
| Profile | `src/pages/ProfilePage.tsx` | Dedicated personal health & emergency identity profile |
| Settings | `src/pages/SettingsPage.tsx` | Language picker, voice pitch slider (`1.38×` default), speech rate, shake & voice toggles |

---

## API Endpoints

All API routes are defined in `api/index.ts` and mounted by both local Express (`server.ts`) and Vercel Serverless Functions (`vercel.json`):

| Method | Endpoint | Model | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | — | Service status, runtime type, and Gemini key check |
| `POST` | `/api/ai/doctor` | `gemini-3.5-flash-lite` | Fast structured multilingual AI Doctor triage (`thinking_level: 'minimal'`) |
| `POST` | `/api/ai/voice-assistant` | `gemini-3.5-flash-lite` | Low-latency voice/text command assistant with tool calling & dialect mirroring |
| `POST` | `/api/ai/scan-medical` | `gemini-helium` | Scans medicine strips, prescriptions, lab reports, or PDFs (≤ 3 MB file) |
| `POST` | `/api/ai/scan-skin` | `gemini-helium` | Visual skin triage guidance |
| `POST` | `/api/ai/nearby-search` | `gemini-helium` | Nearby hospital, blood bank, doctor, and diagnostic search |

All inputs are validated with **Zod**, JSON payload limits are set to `4.5mb`, and `GEMINI_API_KEY` stays strictly server-side.

---

## Firestore Data Model & Security

Security rules (`firestore.rules`) strictly isolate all records per authenticated user (`request.auth.uid == userId`), validate schemas/sizes, and protect immutable role fields:

| Path | Entity | Purpose |
| --- | --- | --- |
| `/users/{userId}` | `UserProfile` | Private health profile, language preference, voice & shake settings |
| `/users/{userId}/vitals/{vitalId}` | `VitalEntry` | Manual Heart Rate, SpO2, BP, Glucose, Temperature readings |
| `/users/{userId}/contacts/{contactId}` | `EmergencyContact` | Up to 5 trusted SOS emergency phone contacts |
| `/users/{userId}/family/{memberId}` | `FamilyMember` | Family protection profiles & location-sharing consent |
| `/users/{userId}/documents/{docId}` | `HealthDocument` | Digital Health Locker metadata entries (no large binary blobs) |
| `/users/{userId}/bookings/{bookingId}` | `BookingRequest` | Hospital, doctor, diagnostic, and blood requests |
| `/users/{userId}/sosEvents/{eventId}` | `SOSEvent` | SOS trigger and cancellation history |
| `/users/{userId}/notifications/{notifId}` | `AppNotification` | Scoped in-app notification feed |
| `/users/{userId}/donorProfile/{donorId}` | `DonorRegistration` | Private blood donor availability registration |

> Note: Voice pitch (`speechPitch`) is stored client-side in `localStorage` and React state to stay compatible with deployed Firestore profile rules.

---

## Project Structure

```text
.
├── .github/workflows/ci.yml           # GitHub Actions CI (lint + build)
├── api/index.ts                       # Shared Express API routes (Node & Vercel Serverless)
├── server.ts                          # Local & production Express + Vite server entry
├── vercel.json                        # Vercel build, headers, rewrites & 60s function config
├── vite.config.ts                     # Vite + PWA configuration
├── firebase-blueprint.json            # Firestore entity & collection schema blueprint
├── firestore.rules                    # Strict UID-isolated Firestore security rules
├── metadata.json                      # App metadata & device permissions
├── DEPLOYMENT.md                      # Detailed deployment checklist
├── public/                            # PWA icons & manifest assets
└── src/
    ├── App.tsx                        # Router shell, lazy-loaded routes & startup SOS modal
    ├── context/AppContext.tsx         # Global auth, Firestore sync, demo sandbox & state
    ├── data/directory.ts              # Emergency helplines & baseline sample directories
    ├── hooks/                         # Online status & PWA install hooks
    ├── types/healthcare.ts            # Shared TypeScript interfaces & language types
    ├── lib/
    │   ├── api.ts                     # Client API wrappers
    │   ├── devicePerf.ts              # Device capability helpers
    │   ├── firebase.ts                # Firebase initialization
    │   ├── i18n.ts                    # Localized UI copy helpers
    │   ├── languages.ts               # 32-language registry & auto-detection
    │   ├── siren.ts                   # Continuous 1-min Web Audio API emergency siren
    │   ├── speech.ts                  # STT/TTS engine (1.38x high-pitch default)
    │   └── voiceRegistry.ts           # Voice page descriptions & command mappings
    ├── components/
    │   ├── AppShell.tsx               # Navigation layout & top bar
    │   ├── CinematicLoader.tsx        # Loading animation
    │   ├── DnaHelix3D.tsx             # Three.js 3D optical DNA helix
    │   ├── EcgWaveform.tsx            # Animated ECG waveform
    │   ├── EmergencyContactsSetupModal.tsx  # Startup 5-number SOS contact modal
    │   ├── ErrorBoundary.tsx          # React error boundary
    │   ├── JeevanFlameOrb3D.tsx       # 3D flame orb visual
    │   ├── JeevanVoiceOrb.tsx         # Universal floating voice assistant orb
    │   ├── LanguagePicker.tsx         # Grouped 32-language selector
    │   ├── MagneticButton.tsx         # Interactive CTA button
    │   ├── OfflineIndicator.tsx       # Offline & PWA update banner
    │   └── PWAInstallButton.tsx       # Install app prompt button
    └── pages/                         # All 17 route views listed above
```

---

## Tech Stack

- **Frontend:** React 19, TypeScript 7, Vite 8, Tailwind CSS v4, Lucide Icons, Recharts, Three.js
- **Backend:** Node.js 22, Express 4, Zod 4, `dotenv`, `tsx`
- **AI:** `@google/genai` (Interactions API — `gemini-3.5-flash-lite` & `gemini-helium`)
- **Database & Auth:** Firebase Authentication (Google Sign-In) & Cloud Firestore
- **PWA & Audio:** `vite-plugin-pwa`, Web Speech API (STT/TTS), Web Audio API (1-min siren + alert chimes), Vibration API, Geolocation API, DeviceMotion API

---

## Local Development

### Prerequisites

- **Node.js 22.x**
- **Gemini API Key** (configured server-side as `GEMINI_API_KEY`)
- **Firebase Project** (already wired via `firebase-applet-config.json`; never commit personal secrets)

### Environment Variables

Create a `.env` file locally (do **not** commit real keys):

```env
GEMINI_API_KEY=your_server_side_gemini_api_key
PORT=3000
APP_URL=http://localhost:3000
```

### Commands

```bash
npm install --legacy-peer-deps
npm run dev      # Starts Express + Vite middleware on http://localhost:3000
npm run lint     # Runs TypeScript type-checking (tsc --noEmit)
npm run build    # Builds production frontend bundle into dist/
```

For production Node.js execution:

```bash
npm run build
NODE_ENV=production npm start
```

---

## Deployment (Node.js & Vercel)

- **GitHub CI:** `.github/workflows/ci.yml` automatically runs dependency install, lint, and build on pushes/PRs to `main`.
- **Vercel:** `vercel.json` is preconfigured for Vite + serverless `api/index.ts` (60s timeout), SPA rewrites, PWA headers, and popup-friendly `Cross-Origin-Opener-Policy`. Add `GEMINI_API_KEY` in **Vercel Project Settings → Environment Variables**.
- **Firebase Authorized Domains:** Add your production domain under **Firebase Console → Authentication → Settings → Authorized Domains**.
- See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for the complete deployment checklist.

---

## Honest Capability Matrix

| Status | Capabilities |
| --- | --- |
| **Live** | Google Sign-In, Cloud Firestore persistence, 1-minute Web Audio SOS siren + vibration, 5-contact setup & group `sms:`/`wa.me`/`tel:`/share links, GPS lock, Gemini AI Doctor & Voice Assistant (32 languages + auto-detect + `1.38×` high-pitch TTS), Medical Scanner, Skin Analyzer, Gemini nearby search, manual vitals tracking & charts |
| **Demo / Sample** | Baseline hospital, blood bank, doctor, and diagnostic directories; Hackathon Demo sandbox (`localStorage`) |
| **Browser / Native Limits** | Browsers prohibit **silent background carrier SMS/calls** without user interaction (the app auto-launches the pre-filled group SMS composer at `00:00` and provides instant one-tap dispatch links). Lock-screen background shake detection, cloud binary file storage, and real-time hospital ICU/blood inventory APIs require native Android / external integrations. |

---

## License

Private / project repository — update with your chosen license before public distribution.
