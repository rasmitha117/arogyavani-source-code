import type { ResolvedLanguage } from '../types';
import { speechLocaleForLanguage } from './language';

let activeAudio: HTMLAudioElement | null = null;
let activeAbort: AbortController | null = null;
let activeAudioUrl: string | null = null;

export function stopSpeaking(): void {
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
  if (activeAudioUrl) {
    URL.revokeObjectURL(activeAudioUrl);
    activeAudioUrl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export async function speakText(
  text: string,
  language: ResolvedLanguage,
  onStart?: () => void,
  onEnd?: () => void
): Promise<void> {
  stopSpeaking();
  const cleanText = text.trim();
  if (!cleanText) {
    onEnd?.();
    return;
  }

  onStart?.();

  // First try backend /api/tts endpoint (matching production Arogyavani architecture)
  try {
    const controller = new AbortController();
    activeAbort = controller;

    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: cleanText, language }),
      signal: controller.signal,
    });

    if (response.ok) {
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('audio')) {
        const blob = await response.blob();
        activeAudioUrl = URL.createObjectURL(blob);
        const audio = new Audio(activeAudioUrl);
        activeAudio = audio;
        audio.onended = () => {
          stopSpeaking();
          onEnd?.();
        };
        audio.onerror = () => {
          fallbackBrowserSpeech(cleanText, language, onEnd);
        };
        await audio.play();
        return;
      }
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      onEnd?.();
      return;
    }
    // Gracefully fall back to browser Web Speech API
  } finally {
    activeAbort = null;
  }

  fallbackBrowserSpeech(cleanText, language, onEnd);
}

function fallbackBrowserSpeech(
  text: string,
  language: ResolvedLanguage,
  onEnd?: () => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  const locale = speechLocaleForLanguage(language);
  utterance.lang = locale;
  utterance.rate = language === 'te' ? 0.92 : 0.98;
  utterance.pitch = 1.0;

  const voices = window.speechSynthesis.getVoices();
  const preferredVoice =
    voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase()) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(locale.split('-')[0].toLowerCase())) ||
    voices.find((v) => v.lang.toLowerCase().includes('in'));

  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();

  window.speechSynthesis.speak(utterance);
}
