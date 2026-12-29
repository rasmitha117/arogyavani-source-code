import 'dotenv/config';
import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { fileURLToPath } from 'node:url';
import { generateGeminiJson, isGeminiConfigured } from './gemini.js';
import {
  buildFallbackChatResponse,
  buildFallbackMedicine,
  buildKnowledgeContext,
  checkEmergency,
  detectLanguageServer,
} from './guidance.js';
import { getNearbyFacilities } from './facilities.js';
import { SAMPLE_BLOOD_REPORT } from '../src/data/sampleReport.js';
import type {
  ApiVoiceChatResponse,
  LanguageMode,
  MedicineApiResponse,
  ReportAnalysis,
  ResolvedLanguage,
} from '../src/types/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3001);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ? [process.env.CLIENT_ORIGIN] : true,
  })
);
app.use(express.json({ limit: '4mb' }));

const SYSTEM_SAFETY_PROMPT = `You are Arogyavani, an accessible multilingual healthcare guidance assistant for India supporting Telugu (te), Tenglish (tenglish), and English (en).
Strict safety rules:
1. NEVER diagnose a condition or prescribe medications/dosages.
2. ALWAYS flag emergencies (chest pain, breathing trouble, fainting, severe bleeding, stroke, snakebite) with isEmergency: true and advise calling 108 immediately.
3. Reply in the requested/detected language (te = Telugu script, tenglish = Telugu in English letters, en = simple calm English).
4. Ground answers in the verified public-health knowledge below.
${buildKnowledgeContext()}

Return STRICT JSON matching this schema:
{
  "heardText": "string (only if transcribing audio)",
  "answer": "string (calm plain-language reply)",
  "spokenText": "string (short voice-friendly summary)",
  "detectedLanguage": "te" | "tenglish" | "en",
  "intent": "string (short label)",
  "sourcesUsed": ["string"],
  "isEmergency": boolean,
  "confidence": "high" | "medium" | "low",
  "suggestedAction": "string",
  "suggestedTab": "voice" | "hospitals" | "reports" | "schemes" | "medicines" | "helplines" | "summary",
  "followUpQuestions": ["string", "string"],
  "disclaimer": "string",
  "emergencyReason": "string (empty if not emergency)",
  "lastUpdated": "Verified 2026"
}`;

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'arogyavani-api',
    geminiConfigured: isGeminiConfigured(),
  });
});

// 1. POST /api/chat
app.post('/api/chat', async (req, res) => {
  const message = String(req.body?.message || '').trim();
  const languageMode = (req.body?.languageMode || 'auto') as LanguageMode;

  if (!message) {
    res.status(400).json({ error: 'Message is required.' });
    return;
  }

  // Always run deterministic emergency check immediately
  if (checkEmergency(message)) {
    res.json(buildFallbackChatResponse(message, languageMode));
    return;
  }

  if (isGeminiConfigured()) {
    try {
      const detected = detectLanguageServer(message, languageMode);
      const result = await generateGeminiJson<ApiVoiceChatResponse>(SYSTEM_SAFETY_PROMPT, [
        {
          text: `Requested language mode: ${languageMode} (detected: ${detected}). User question: ${message}`,
        },
      ]);
      if (result) {
        res.json({
          ...result,
          detectedLanguage: result.detectedLanguage || detected,
          lastUpdated: result.lastUpdated || 'Verified 2026',
          mode: 'ai',
        });
        return;
      }
    } catch (err) {
      console.error('Gemini /api/chat error:', err);
    }
  }

  res.json(buildFallbackChatResponse(message, languageMode));
});

// 2. POST /api/voice-turn
app.post('/api/voice-turn', upload.single('audio'), async (req, res) => {
  const languageMode = (req.body?.languageMode || 'auto') as LanguageMode;
  const transcript = String(req.body?.transcript || '').trim();
  const audioFile = req.file;

  if (!audioFile && !transcript) {
    res.status(400).json({ error: 'Provide an audio recording or transcript.' });
    return;
  }

  if (transcript && checkEmergency(transcript)) {
    res.json(buildFallbackChatResponse(transcript, languageMode));
    return;
  }

  if (isGeminiConfigured()) {
    try {
      const parts: Array<
        { text: string } | { inlineData: { mimeType: string; data: string } }
      > = [
        {
          text: `Requested language mode: ${languageMode}. Transcribe the user's audio (or use the provided transcript: "${transcript}") into heardText and answer safely in JSON.`,
        },
      ];
      if (audioFile) {
        parts.push({
          inlineData: {
            mimeType: audioFile.mimetype || 'audio/webm',
            data: audioFile.buffer.toString('base64'),
          },
        });
      }

      const result = await generateGeminiJson<ApiVoiceChatResponse>(
        SYSTEM_SAFETY_PROMPT,
        parts
      );
      if (result) {
        const heard = result.heardText || transcript || 'Voice question';
        if (checkEmergency(heard)) {
          res.json({ ...buildFallbackChatResponse(heard, languageMode), heardText: heard });
          return;
        }
        res.json({
          ...result,
          heardText: heard,
          lastUpdated: result.lastUpdated || 'Verified 2026',
          mode: 'ai',
        });
        return;
      }
    } catch (err) {
      console.error('Gemini /api/voice-turn error:', err);
    }
  }

  const fallbackText = transcript || 'I have a health question. Please share safe next steps.';
  res.json(buildFallbackChatResponse(fallbackText, languageMode));
});

// 3. POST /api/tts
app.post('/api/tts', (_req, res) => {
  // Production uses a server-side TTS synthesizer (e.g. Google Cloud TTS / Gemini audio).
  // Returning 501 tells the client to cleanly use browser Web Speech API (speechSynthesis).
  res.status(501).json({
    error: 'Server TTS provider is not configured. Using browser speech synthesis fallback.',
  });
});

// 4. GET /api/facilities
app.get('/api/facilities', async (req, res) => {
  const latParam = req.query.lat !== undefined ? Number(req.query.lat) : undefined;
  const lonParam = req.query.lon !== undefined ? Number(req.query.lon) : undefined;
  const radiusParam = req.query.radius !== undefined ? Number(req.query.radius) : 15000;

  const data = await getNearbyFacilities(latParam, lonParam, radiusParam);
  res.json(data);
});

// 5. POST /api/report
app.post('/api/report', upload.single('report'), async (req, res) => {
  const language = ((req.body?.language || 'en') as ResolvedLanguage);
  const useSample = req.body?.sample === 'true';
  const file = req.file;

  if (useSample) {
    const sample = SAMPLE_BLOOD_REPORT[language] || SAMPLE_BLOOD_REPORT.en;
    res.json(sample);
    return;
  }

  if (!file) {
    res.status(400).json({ error: 'Upload a report photo/PDF or select the sample report.' });
    return;
  }

  if (isGeminiConfigured()) {
    try {
      const prompt = `Analyze this medical laboratory report or prescription in plain, calm language using language code "${language}" (te = Telugu script, tenglish = Telugu in English letters, en = English).
Never diagnose or prescribe. Return STRICT JSON:
{
  "documentType": "string",
  "summary": "string",
  "spokenSummary": "string",
  "findings": [
    {
      "testName": "string",
      "observedValue": "string",
      "referenceRange": "string",
      "status": "normal" | "high" | "low",
      "plainExplanation": "string"
    }
  ],
  "questionsForDoctor": ["string", "string", "string"],
  "urgentWarning": "string (empty if none)",
  "disclaimer": "string"
}`;

      const result = await generateGeminiJson<ReportAnalysis>(
        'You are a careful, non-diagnostic medical report explainer for families in India.',
        [
          { text: prompt },
          {
            inlineData: {
              mimeType: file.mimetype || 'image/jpeg',
              data: file.buffer.toString('base64'),
            },
          },
        ]
      );

      if (result) {
        res.json({ ...result, language, mode: 'ai' });
        return;
      }
    } catch (err) {
      console.error('Gemini /api/report error:', err);
    }
  }

  res.status(503).json({
    error:
      'Live report photo/PDF extraction requires GEMINI_API_KEY in your .env file. Use "Try Sample Blood Report" to preview the full experience without a key.',
  });
});

// 6. POST /api/medicine
app.post('/api/medicine', upload.single('image'), async (req, res) => {
  const query = String(req.body?.query || '').trim();
  const language = ((req.body?.language || 'en') as ResolvedLanguage);
  const image = req.file;

  if (!query && !image) {
    res.status(400).json({ error: 'Provide a medicine name or strip photo.' });
    return;
  }

  if (isGeminiConfigured()) {
    try {
      const parts: Array<
        { text: string } | { inlineData: { mimeType: string; data: string } }
      > = [
        {
          text: `Provide safe, non-prescriptive medicine safety information in language "${language}" for: "${
            query || 'the medicine shown in this strip photo'
          }". Never suggest personalized dosages. Return STRICT JSON:
{
  "name": "string",
  "category": "string",
  "commonUses": "string",
  "precautions": "string",
  "sideEffects": "string",
  "whenToSeeDoctor": "string",
  "storage": "string",
  "prescriptionRequired": boolean,
  "spokenSummary": "string",
  "source": "Arogyavani General Medicine Safety · Verify with Pharmacist/Doctor",
  "lastUpdated": "Verified 2026"
}`,
        },
      ];
      if (image) {
        parts.push({
          inlineData: {
            mimeType: image.mimetype || 'image/jpeg',
            data: image.buffer.toString('base64'),
          },
        });
      }

      const result = await generateGeminiJson<MedicineApiResponse>(
        'You provide plain-language Indian medicine safety information grounded in WHO and National Formulary guidance. Never prescribe.',
        parts
      );
      if (result) {
        res.json({ ...result, mode: 'ai' });
        return;
      }
    } catch (err) {
      console.error('Gemini /api/medicine error:', err);
    }
  }

  res.json(buildFallbackMedicine(query || 'Medicine Strip Photo'));
});

// Serve production frontend build if present
const distDir = path.resolve(__dirname, '../../dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
      res.status(404).json({ error: 'API route not found' });
      return;
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(
    `Arogyavani API listening on http://localhost:${PORT} (Gemini configured: ${isGeminiConfigured()})`
  );
});
