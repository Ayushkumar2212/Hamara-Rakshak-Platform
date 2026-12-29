# HAMARA RAKSHAK AI (हमारा रक्षक AI) — Deployment & Readiness Guide

## Architecture Overview

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Three.js (optical glass 3D DNA), Recharts
- **Backend API:** Express (`server.ts`) hosting server-side Gemini Interactions API routes (`/api/ai/*`)
- **Database & Auth:** Firebase Authentication (Google Sign-In) + Cloud Firestore (`firebase-applet-config.json` and `firestore.rules`)

## Required Environment Variables

Configure these values in your host's secret manager (see `.env.example` — never commit real keys):

| Variable | Required | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | Yes (for AI routes) | Server-side key for Gemini AI Doctor, Medical Scanner, Skin Analyzer, Google Maps grounding, and HAMARA RAKSHAK AI voice navigator |
| `APP_URL` | Optional | Public URL of the deployed service |
| `PORT` | Optional | Defaults to `3000` |

## Local Development

```bash
npm install
npm run dev      # Starts Express + Vite middleware on http://localhost:3000
npm run lint     # TypeScript type-check
npm run build    # Produces production bundle in dist/
```

## Deploying to Full-Stack Node Host (Recommended for `/api/ai/*`)

Because Gemini credentials stay securely on the server inside `server.ts`, deploy the full Express server (e.g., Cloud Run, Render, Railway, or Fly.io):

```bash
npm run build
NODE_ENV=production npm start
```

## GitHub & Vercel Deployment (Ready Out-of-the-Box)

1. **GitHub:** Connect this repository using the AI Studio GitHub button. The included `.github/workflows/ci.yml` runs `npm install --legacy-peer-deps`, `npm run lint`, and `npm run build` automatically on pushes and pull requests to `main`.
2. **Vercel (Frontend + Serverless API):**
   - Import the GitHub repository into Vercel.
   - `vercel.json` is preconfigured with `vite` build settings, `installCommand: "npm install --legacy-peer-deps"`, SPA rewrites, security headers (`Cross-Origin-Opener-Policy: same-origin-allow-popups` for Google Sign-In popups, `Permissions-Policy` for camera/mic/geolocation), PWA `sw.js` / `manifest.webmanifest` headers, and a 60-second serverless timeout (`maxDuration: 60`).
   - All `/api/health` and `/api/ai/*` routes run natively on Vercel as a self-contained Express serverless function in **`api/index.ts`** (no separate backend host required).
   - Add **`GEMINI_API_KEY`** under **Vercel Project Settings > Environment Variables** for Production (and Preview if desired), then redeploy.
   - Upload limit on serverless scans is **3 MB** per file (to stay safely inside Vercel's 4.5 MB request body limit after base64 encoding).

## Firebase Security & Auth Checklist

- Only **Google Sign-In** is provisioned by default. Add your production domain under **Firebase Console > Authentication > Settings > Authorized Domains**.
- Deploy and test `firestore.rules` before broad public launch. All user collections enforce strict UID isolation (`request.auth.uid == userId`), immutable `role` fields, and schema/size validation.
- The **Hackathon Demo Login** runs in an isolated client-side sandbox (`jeevan_rakshak_demo_state_v1`) with clearly labeled sample records and simulated notifications.

## Honest Capability Matrix

- **Live:** Google Sign-In, Firestore persistence, Gemini AI Doctor (text + browser voice), Medical Scanner (image/PDF), Skin Analyzer, HAMARA RAKSHAK AI function-calling voice navigator, Gemini Google Maps nearby search, browser GPS lock, direct `tel:`/`sms:` links.
- **Demo / Sample:** Baseline hospital, blood bank, doctor, and diagnostic directories; relative spatial radar map; Hackathon Demo sandbox.
- **Requires External Credentials / Native Android:** Silent background carrier SMS/calls, lock-screen background shake detection, encrypted cloud binary object storage (beyond locker metadata), and real-time hospital ICU/blood inventory APIs.
