# Arogyavani — Multilingual Voice Healthcare Assistant

Reconstructed source code for **Arogyavani** (`https://arogyavani.ai.studio/`), a bilingual **Telugu, Tenglish, and English** voice-first healthcare guidance web application designed for rural, semi-urban, and urban citizens across India.

> **Safety Notice:** Arogyavani provides general public-health guidance only. It does **not** diagnose conditions or prescribe medicines. For medical emergencies, call **108** immediately. For free 24/7 health advice, call **104**.

---

## Features Reconstructed

1. **Multilingual Voice Assistant (`Voice`)**
   - Language switcher: `Auto`, `తెలుగు`, `Tenglish`, and `English` with `Auto-speak on/off` toggle.
   - Microphone recording (`MediaRecorder` + optional browser `SpeechRecognition` live transcript) and typed text input.
   - Emergency red-flag detection banner (`Urgent Warning — Call 108 Ambulance Now`).
   - Collapsible 4-panel **Verification** card (`01. Language`, `02. Intent`, `03. Source`, `04. Safety`), follow-up question chips, and audio read-aloud.
   - Rural care feature showcase, **All Eight Arogyavani Capabilities** grid, 3-column transparency card, and interactive 4-tab **Quick Symptom Guidance** (`Fever`, `Loose Motions & Vomiting`, `Cough & Cold`, `Chest Pain or Breathing Trouble`).
2. **Nearby Government Hospitals & PHCs (`Hospitals` / `Care` on mobile)**
   - Interactive **Leaflet + OpenStreetMap** map (zero API key required).
   - Live browser GPS button (`Use My Location` / `Refresh GPS`) querying `GET /api/facilities` with OpenStreetMap Overpass API and graceful fallback to the verified AP/IN cached directory (6 facilities).
   - Search and category filters (`All`, `PHC / UPHC`, `Govt Hospital`, `CHC`, `Jan Aushadhi`), plus `Directions`, `Call`, and `Listen` actions.
3. **Medical Report Helper (`Reports`)**
   - Upload lab report photo or PDF (up to 10 MB) or click **Try Sample Blood Report**.
   - Live language switching (`తెలుగు`, `Tenglish`, `English`).
   - Structured biomarkers table (`Within range`, `Above range`, `Below range`), spoken summary, doctor questions, and non-diagnostic disclaimer.
4. **Health Info (`Health Info` / `Info` on mobile)**
   - **Free Schemes:** 7 verified bilingual schemes (`Ayushman Bharat PM-JAY`, `Dr. NTR Vaidya Seva / Rajiv Aarogyasri`, `Mission Indradhanush`, `Janani Suraksha Yojana`, `Jan Aushadhi Kendras`, `NCD Screening Camps`, `National TB Elimination`) with search and category filters.
   - **Medicines:** Search or scan a strip photo (`POST /api/medicine`) for uses, precautions, side effects, when to see a doctor, and storage, plus 7 verified essential medicines reference cards.
   - **Helplines:** 9 verified 24/7 toll-free numbers (`108`, `104`, `112`, `14416`, `181`, `1098`, `14555`, `1075`, `104 Aarogyasri`) with `Call`, `Copy`, and `Listen`.
5. **Privacy-First Doctor-Visit Summary (`My Summary` / `Summary` on mobile)**
   - Explicit consent gate (`Turn On Device Recall Memory`).
   - Device-only `localStorage` persistence for optional name, age group, conditions, medications, allergies, notes, and saved voice questions.
   - Live printable clinic summary preview (`Print Summary`), `Copy Text`, `Read Aloud`, and two-step permanent `Delete All Saved Data`.
6. **Accessibility & Low-Data Mode**
   - Desktop sticky header + footer and mobile fixed bottom navigation bar (`390px` responsive layout).
   - **Low-Data Mode** toggle in the footer hides non-essential photos for slower rural networks.

---

## Project Structure

```text
arogyavani-source-code/
├── index.html                  # App metadata, Google Fonts (Plus Jakarta Sans, Noto Sans Telugu, IBM Plex Mono)
├── package.json                # Scripts and dependencies
├── tsconfig.json               # Frontend TypeScript config
├── tsconfig.server.json        # Backend Express TypeScript config
├── vite.config.ts              # Vite + Tailwind v4 + /api proxy to port 3001
├── .env.example                # Environment variable template (no real secrets)
├── .gitignore
├── server/
│   ├── index.ts                # Express server & all 6 /api/* routes
│   ├── gemini.ts               # Google Gemini REST API helper
│   ├── guidance.ts             # Grounded Telugu/Tenglish/English safety & fallback engine
│   └── facilities.ts           # OpenStreetMap Overpass lookup + AP/IN cached directory
└── src/
    ├── main.tsx                # React 19 entry point
    ├── App.tsx                 # Top-level state, routing, consent storage, audio orchestration
    ├── index.css               # Tailwind CSS v4 tokens, Leaflet styles, print media rules
    ├── assets/images/          # Bundled rural care & report review photographs
    ├── types/index.ts          # Shared frontend/backend TypeScript interfaces
    ├── data/
    │   ├── facilities.ts       # 6 verified AP/IN government hospitals/PHCs
    │   ├── schemes.ts          # 7 verified government health schemes
    │   ├── medicines.ts        # 7 verified essential medicines
    │   ├── helplines.ts        # 9 verified toll-free helplines
    │   ├── symptoms.ts         # 4 quick symptom guidance tabs
    │   └── sampleReport.ts     # Sample blood test report (en, te, tenglish)
    ├── utils/
    │   ├── api.ts              # Typed REST API client
    │   ├── audio.ts            # /api/tts playback with Web Speech API fallback
    │   └── language.ts         # Script/Tenglish detection, emergency terms, formatters
    └── components/
        ├── Header.tsx
        ├── Footer.tsx
        ├── MobileNav.tsx
        ├── VoiceView.tsx
        ├── HospitalsView.tsx
        ├── ReportsView.tsx
        ├── HealthInfoView.tsx
        └── MySummaryView.tsx
```

---

## Backend API Endpoints

| Method & Path | Purpose |
| --- | --- |
| `GET /api/health` | Service health check & Gemini configuration status |
| `POST /api/chat` | Healthcare text Q&A in Telugu, Tenglish, or English with emergency checks |
| `POST /api/voice-turn` | Multipart audio/transcript voice assistant turn |
| `POST /api/tts` | Server TTS endpoint (returns `501` if unconfigured; client falls back to Web Speech API) |
| `GET /api/facilities` | Nearby hospitals/PHCs via OpenStreetMap Overpass (falls back to verified AP/IN directory) |
| `POST /api/report` | Sample blood report or uploaded lab report photo/PDF explanation |
| `POST /api/medicine` | Medicine name or strip-photo safety explanation |

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template
cp .env.example .env
# Optionally set GEMINI_API_KEY in .env for live AI answers, report OCR, and strip scanning.

# 3. Start both backend API (port 3001) and Vite frontend (port 5173)
npm run dev
```

### Build for Production

```bash
npm run typecheck
npm run build
npm start
```

---

## Transparency: What Requires Additional Configuration

Because server-side model prompts, proprietary API keys, and cloud TTS credentials are **never** exposed by the public website (`https://arogyavani.ai.studio/`):

- **Live AI Responses, Audio Transcription, Report OCR & Strip Scanning:** Add your own `GEMINI_API_KEY` to `.env`. Without a key, the app remains usable via the grounded fallback guidance engine, sample blood report (in all 3 languages), verified medicines reference, schemes, helplines, and OpenStreetMap hospital lookup.
- **Server-Side Text-to-Speech (`POST /api/tts`):** The server route currently returns `501` so the frontend seamlessly uses the browser's built-in `window.speechSynthesis` API (`te-IN` / `en-IN`). Wire your preferred TTS provider (e.g., Google Cloud Text-to-Speech) in `server/index.ts` if server-rendered MP3 audio is needed.
- **Imagery:** The original website referenced two local Vite-bundled photographs (`hero_rural_care_*.jpg` and `report_review_care_*.jpg`). This repository includes cleanly generated matching replacement photographs in `src/assets/images/`.
