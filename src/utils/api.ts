import type {
  ApiVoiceChatResponse,
  FacilitiesApiResponse,
  LanguageMode,
  MedicineApiResponse,
  ReportAnalysis,
  ResolvedLanguage,
} from '../types';

export async function sendChatMessage(
  message: string,
  languageMode: LanguageMode
): Promise<ApiVoiceChatResponse> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, languageMode }),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => 'Request failed');
    throw new Error(errText || `Chat request failed (${res.status})`);
  }
  return res.json();
}

export async function sendVoiceTurn(payload: {
  audioBlob?: Blob;
  transcript?: string;
  languageMode: LanguageMode;
}): Promise<ApiVoiceChatResponse> {
  const formData = new FormData();
  formData.append('languageMode', payload.languageMode);
  if (payload.transcript) {
    formData.append('transcript', payload.transcript);
  }
  if (payload.audioBlob) {
    const ext = payload.audioBlob.type.includes('mp4') ? 'm4a' : 'webm';
    formData.append('audio', payload.audioBlob, `recording.${ext}`);
  }

  const res = await fetch('/api/voice-turn', {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => 'Voice request failed');
    throw new Error(errText || `Voice request failed (${res.status})`);
  }
  return res.json();
}

export async function fetchFacilities(coords?: {
  lat: number;
  lon: number;
  radius?: number;
}): Promise<FacilitiesApiResponse> {
  const params = new URLSearchParams();
  if (coords) {
    params.set('lat', String(coords.lat));
    params.set('lon', String(coords.lon));
    params.set('radius', String(coords.radius ?? 15000));
  }
  const query = params.toString();
  const res = await fetch(`/api/facilities${query ? `?${query}` : ''}`);
  if (!res.ok) {
    throw new Error(`Failed to load facilities (${res.status})`);
  }
  return res.json();
}

export async function analyzeReport(params: {
  file?: File;
  useSample?: boolean;
  language: ResolvedLanguage;
}): Promise<ReportAnalysis> {
  const formData = new FormData();
  formData.append('language', params.language);
  if (params.useSample) {
    formData.append('sample', 'true');
  }
  if (params.file) {
    formData.append('report', params.file);
  }

  const res = await fetch('/api/report', {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => 'Report analysis failed');
    throw new Error(errText || `Report analysis failed (${res.status})`);
  }
  return res.json();
}

export async function lookupMedicine(params: {
  query?: string;
  image?: File;
  language: ResolvedLanguage;
}): Promise<MedicineApiResponse> {
  const formData = new FormData();
  formData.append('language', params.language);
  if (params.query) {
    formData.append('query', params.query);
  }
  if (params.image) {
    formData.append('image', params.image);
  }

  const res = await fetch('/api/medicine', {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => 'Medicine lookup failed');
    throw new Error(errText || `Medicine lookup failed (${res.status})`);
  }
  return res.json();
}
