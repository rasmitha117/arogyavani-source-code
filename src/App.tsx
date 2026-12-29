import { useCallback, useEffect, useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import MobileNav from './components/MobileNav';
import VoiceView from './components/VoiceView';
import HospitalsView from './components/HospitalsView';
import ReportsView from './components/ReportsView';
import HealthInfoView from './components/HealthInfoView';
import MySummaryView from './components/MySummaryView';
import type {
  AppTab,
  ChatMessage,
  InfoSubTab,
  LanguageMode,
  ResolvedLanguage,
  VisitSummaryData,
} from './types';
import { sendChatMessage, sendVoiceTurn } from './utils/api';
import { speakText, stopSpeaking } from './utils/audio';
import { detectLanguage, formatCurrentTime } from './utils/language';

const SUMMARY_STORAGE_KEY = 'arogyavani_visit_summary_v1';
const LOW_DATA_STORAGE_KEY = 'arogyavani_low_data_mode_v1';

function createEmptySummary(): VisitSummaryData {
  return {
    consentGranted: false,
    name: '',
    ageGroup: '',
    conditions: [],
    medications: [],
    allergies: [],
    notes: [],
    savedQuestions: [],
    updatedAt: new Date().toISOString(),
  };
}

function loadInitialSummary(): VisitSummaryData {
  try {
    const raw = localStorage.getItem(SUMMARY_STORAGE_KEY);
    if (!raw) return createEmptySummary();
    const parsed = JSON.parse(raw) as VisitSummaryData;
    if (!parsed.consentGranted) return createEmptySummary();
    return parsed;
  } catch {
    return createEmptySummary();
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('voice');
  const [infoSubTab, setInfoSubTab] = useState<InfoSubTab>('schemes');
  const [languageMode, setLanguageMode] = useState<LanguageMode>('auto');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [lowDataMode, setLowDataMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(LOW_DATA_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [summary, setSummary] = useState<VisitSummaryData>(loadInitialSummary);

  useEffect(() => {
    try {
      if (summary.consentGranted) {
        localStorage.setItem(SUMMARY_STORAGE_KEY, JSON.stringify(summary));
      } else {
        localStorage.removeItem(SUMMARY_STORAGE_KEY);
      }
    } catch {
      // ignore storage quota errors
    }
  }, [summary]);

  useEffect(() => {
    try {
      localStorage.setItem(LOW_DATA_STORAGE_KEY, String(lowDataMode));
    } catch {
      // ignore
    }
  }, [lowDataMode]);

  const handleStopSpeaking = useCallback(() => {
    stopSpeaking();
    setSpeakingId(null);
  }, []);

  const handleSpeak = useCallback(
    (id: string, text: string, lang: ResolvedLanguage) => {
      void speakText(
        text,
        lang,
        () => setSpeakingId(id),
        () => setSpeakingId((prev) => (prev === id ? null : prev))
      );
    },
    []
  );

  const handleNavigate = useCallback(
    (tab: AppTab, subTab?: InfoSubTab) => {
      handleStopSpeaking();
      setActiveTab(tab);
      if (subTab) {
        setInfoSubTab(subTab);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [handleStopSpeaking]
  );

  const recordQuestionIfConsented = useCallback(
    (question: string, language: ResolvedLanguage) => {
      setSummary((prev) => {
        if (!prev.consentGranted) return prev;
        return {
          ...prev,
          savedQuestions: [
            {
              id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              question,
              language,
              timestamp: new Date().toISOString(),
              included: true,
            },
            ...prev.savedQuestions,
          ].slice(0, 30),
          updatedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const handleSendText = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text) return;

      handleStopSpeaking();
      const detected = detectLanguage(text, languageMode);
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text,
        language: detected,
        timestamp: formatCurrentTime(),
      };
      setMessages((prev) => [...prev, userMsg]);
      recordQuestionIfConsented(text, detected);
      setIsChatLoading(true);

      try {
        const res = await sendChatMessage(text, languageMode);
        const assistantId = `a-${Date.now()}`;
        const assistantMsg: ChatMessage = {
          id: assistantId,
          role: 'assistant',
          text: res.answer,
          spokenText: res.spokenText,
          language: res.detectedLanguage || detected,
          timestamp: formatCurrentTime(),
          intent: res.intent,
          sourcesUsed: res.sourcesUsed,
          isEmergency: res.isEmergency,
          emergencyReason: res.emergencyReason,
          confidence: res.confidence,
          suggestedAction: res.suggestedAction,
          suggestedTab: res.suggestedTab,
          followUpQuestions: res.followUpQuestions,
          disclaimer: res.disclaimer,
          lastUpdated: res.lastUpdated,
          mode: res.mode,
        };
        setMessages((prev) => [...prev, assistantMsg]);
        if (autoSpeak) {
          handleSpeak(
            assistantId,
            res.spokenText || res.answer,
            res.detectedLanguage || detected
          );
        }
      } catch (err) {
        const errId = `e-${Date.now()}`;
        setMessages((prev) => [
          ...prev,
          {
            id: errId,
            role: 'assistant',
            text:
              err instanceof Error
                ? `Could not reach the guidance service (${err.message}). For urgent medical advice, call 104 or 108.`
                : 'Could not reach the guidance service right now. Please call 104 or 108 for help.',
            language: 'en',
            timestamp: formatCurrentTime(),
            intent: 'Connection fallback',
            sourcesUsed: ['104 / 108 Helplines'],
          },
        ]);
      } finally {
        setIsChatLoading(false);
      }
    },
    [autoSpeak, handleSpeak, handleStopSpeaking, languageMode, recordQuestionIfConsented]
  );

  const handleSendVoiceBlob = useCallback(
    async (audioBlob: Blob, browserTranscript?: string) => {
      handleStopSpeaking();
      setIsChatLoading(true);
      try {
        const res = await sendVoiceTurn({
          audioBlob,
          transcript: browserTranscript,
          languageMode,
        });
        const heard = res.heardText || browserTranscript || 'Voice question';
        const detected = res.detectedLanguage || detectLanguage(heard, languageMode);
        const now = formatCurrentTime();
        const assistantId = `a-${Date.now()}`;

        setMessages((prev) => [
          ...prev,
          {
            id: `u-${Date.now()}`,
            role: 'user',
            text: heard,
            language: detected,
            timestamp: now,
          },
          {
            id: assistantId,
            role: 'assistant',
            text: res.answer,
            spokenText: res.spokenText,
            language: detected,
            timestamp: now,
            intent: res.intent,
            sourcesUsed: res.sourcesUsed,
            isEmergency: res.isEmergency,
            emergencyReason: res.emergencyReason,
            confidence: res.confidence,
            suggestedAction: res.suggestedAction,
            suggestedTab: res.suggestedTab,
            followUpQuestions: res.followUpQuestions,
            disclaimer: res.disclaimer,
            lastUpdated: res.lastUpdated,
            mode: res.mode,
          },
        ]);

        recordQuestionIfConsented(heard, detected);
        if (autoSpeak) {
          handleSpeak(assistantId, res.spokenText || res.answer, detected);
        }
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'assistant',
            text:
              err instanceof Error
                ? `Voice request could not be completed (${err.message}). Please try typing your question or call 104.`
                : 'Voice request could not be completed. Please try typing your question or call 104.',
            language: 'en',
            timestamp: formatCurrentTime(),
          },
        ]);
      } finally {
        setIsChatLoading(false);
      }
    },
    [autoSpeak, handleSpeak, handleStopSpeaking, languageMode, recordQuestionIfConsented]
  );

  const handleAskByVoice = useCallback((prompt: string) => {
    setActiveTab('voice');
    setPendingPrompt(prompt);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleGrantConsent = useCallback(() => {
    setSummary({
      ...createEmptySummary(),
      consentGranted: true,
      updatedAt: new Date().toISOString(),
    });
  }, []);

  const handleDeleteAll = useCallback(() => {
    try {
      localStorage.removeItem(SUMMARY_STORAGE_KEY);
    } catch {
      // ignore
    }
    setSummary(createEmptySummary());
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f7fb] text-[#0b2545]">
      <Header activeTab={activeTab} onSelectTab={(tab) => handleNavigate(tab)} />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 md:pb-12">
        {activeTab === 'voice' && (
          <VoiceView
            messages={messages}
            languageMode={languageMode}
            onLanguageModeChange={setLanguageMode}
            autoSpeak={autoSpeak}
            onToggleAutoSpeak={() => {
              if (autoSpeak) handleStopSpeaking();
              setAutoSpeak((v) => !v);
            }}
            isLoading={isChatLoading}
            speakingId={speakingId}
            lowDataMode={lowDataMode}
            recallConsentGranted={summary.consentGranted}
            onSendText={handleSendText}
            onSendVoiceBlob={handleSendVoiceBlob}
            onSpeakMessage={handleSpeak}
            onStopSpeaking={handleStopSpeaking}
            onNavigate={handleNavigate}
            pendingPrompt={pendingPrompt}
            onClearPendingPrompt={() => setPendingPrompt(null)}
          />
        )}

        {activeTab === 'hospitals' && (
          <HospitalsView
            speakingId={speakingId}
            onSpeak={handleSpeak}
            onStopSpeaking={handleStopSpeaking}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsView
            lowDataMode={lowDataMode}
            speakingId={speakingId}
            onSpeak={handleSpeak}
            onStopSpeaking={handleStopSpeaking}
          />
        )}

        {activeTab === 'info' && (
          <HealthInfoView
            activeSubTab={infoSubTab}
            onSubTabChange={(tab) => {
              handleStopSpeaking();
              setInfoSubTab(tab);
            }}
            speakingId={speakingId}
            onSpeak={handleSpeak}
            onStopSpeaking={handleStopSpeaking}
            onAskByVoice={handleAskByVoice}
          />
        )}

        {activeTab === 'summary' && (
          <MySummaryView
            summary={summary}
            onUpdateSummary={setSummary}
            onGrantConsent={handleGrantConsent}
            onDeleteAll={handleDeleteAll}
            speakingId={speakingId}
            onSpeak={handleSpeak}
            onStopSpeaking={handleStopSpeaking}
          />
        )}
      </main>

      <Footer
        lowDataMode={lowDataMode}
        onToggleLowDataMode={() => setLowDataMode((v) => !v)}
        onNavigate={handleNavigate}
      />

      <MobileNav activeTab={activeTab} onSelectTab={(tab) => handleNavigate(tab)} />
    </div>
  );
}
