import type { LanguageMode, ResolvedLanguage } from '../types';

const TELUGU_SCRIPT_REGEX = /[\u0C00-\u0C7F]/;

const TENGLISH_KEYWORDS = [
  'naaku',
  'naku',
  'nenu',
  'undi',
  'unnadi',
  'unnayi',
  'entha',
  'enti',
  'ela',
  'ekkada',
  'cheyali',
  'cheppandi',
  'daggara',
  'jwaram',
  'noppi',
  'daggu',
  'jalubu',
  'tala',
  'chati',
  'vanti',
  'virechanalu',
  'swasa',
  'mandulu',
  'aspatri',
  'hospital ekkada',
  'safe aa',
  'teesukovaccha',
  'kavala',
  'baaledu',
  'ga undi',
];

export function detectLanguage(text: string, mode: LanguageMode): ResolvedLanguage {
  if (mode !== 'auto') return mode;
  const trimmed = text.trim();
  if (!trimmed) return 'en';
  if (TELUGU_SCRIPT_REGEX.test(trimmed)) return 'te';

  const lower = trimmed.toLowerCase();
  const hits = TENGLISH_KEYWORDS.filter((kw) => lower.includes(kw));
  if (hits.length > 0) return 'tenglish';
  return 'en';
}

export function languageLabel(lang: ResolvedLanguage): string {
  switch (lang) {
    case 'te':
      return 'తెలుగు';
    case 'tenglish':
      return 'Tenglish';
    default:
      return 'English';
  }
}

export function speechLocaleForLanguage(lang: ResolvedLanguage): string {
  switch (lang) {
    case 'te':
      return 'te-IN';
    case 'tenglish':
      return 'en-IN';
    default:
      return 'en-IN';
  }
}

export function formatCurrentTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatSummaryDate(iso?: string): string {
  const date = iso ? new Date(iso) : new Date();
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

const EMERGENCY_TERMS = [
  'chest pain',
  'heart attack',
  'breathing trouble',
  'shortness of breath',
  'cannot breathe',
  "can't breathe",
  'difficulty breathing',
  'unconscious',
  'fainted',
  'stroke',
  'paralysis',
  'heavy bleeding',
  'severe bleeding',
  'seizure',
  'fits',
  'poison',
  'snake bite',
  'chati noppi',
  'swasa ibbandi',
  'oopiri',
  'ఛాతీ నొప్పి',
  'శ్వాస ఇబ్బంది',
  'ఊపిరి ఆడటం',
  'స్పృహ కోల్పో',
  'రక్తస్రావం',
  'పక్షవాతం',
  'పాము కాటు',
];

export function isEmergencyQuery(text: string): boolean {
  const lower = text.toLowerCase();
  return EMERGENCY_TERMS.some((term) => lower.includes(term));
}
