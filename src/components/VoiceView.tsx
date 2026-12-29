import { useEffect, useRef, useState } from 'react';
import {
  Mic,
  Square,
  Send,
  Volume2,
  VolumeX,
  PhoneCall,
  MapPin,
  FileText,
  Stethoscope,
  CalendarHeart,
  Pill,
  ClipboardList,
  ShieldAlert,
  ShieldCheck,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Loader2,
} from 'lucide-react';
import heroRuralCareImg from '../assets/images/hero_rural_care.jpg';
import { QUICK_SYMPTOMS } from '../data/symptoms';
import type {
  AppTab,
  ChatMessage,
  InfoSubTab,
  LanguageMode,
  ResolvedLanguage,
} from '../types';
import { languageLabel, speechLocaleForLanguage } from '../utils/language';

interface VoiceViewProps {
  messages: ChatMessage[];
  languageMode: LanguageMode;
  onLanguageModeChange: (mode: LanguageMode) => void;
  autoSpeak: boolean;
  onToggleAutoSpeak: () => void;
  isLoading: boolean;
  speakingId: string | null;
  lowDataMode: boolean;
  recallConsentGranted: boolean;
  onSendText: (text: string) => Promise<void>;
  onSendVoiceBlob: (blob: Blob, browserTranscript?: string) => Promise<void>;
  onSpeakMessage: (id: string, text: string, lang: ResolvedLanguage) => void;
  onStopSpeaking: () => void;
  onNavigate: (tab: AppTab, subTab?: InfoSubTab) => void;
  pendingPrompt: string | null;
  onClearPendingPrompt: () => void;
}

const LANGUAGE_TABS: { id: LanguageMode; label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: 'te', label: 'తెలుగు' },
  { id: 'tenglish', label: 'Tenglish' },
  { id: 'en', label: 'English' },
];

const PRESET_PROMPTS = [
  {
    label: 'Telugu · Fever & PHC',
    text: 'నాకు జ్వరం ఉంది. దగ్గరి PHC ఎక్కడ?',
  },
  {
    label: 'Tenglish · Medicine safety',
    text: 'Naaku headache undi, Paracetamol safe aa?',
  },
  {
    label: 'English · Govt schemes',
    text: 'What free vaccination drives and schemes are available?',
  },
  {
    label: 'Telugu · Emergency check',
    text: 'నాకు ఛాతీ నొప్పి మరియు శ్వాస ఇబ్బంది ఉంది',
  },
];

const CAPABILITIES: {
  num: string;
  title: string;
  description: string;
  Icon: typeof Mic;
  target: AppTab | 'schemes' | 'medicines' | 'helplines';
}[] = [
  {
    num: '01',
    title: 'Multilingual Voice',
    description:
      'Speak naturally in Telugu, Tenglish, or English and hear safe replies back.',
    Icon: Mic,
    target: 'voice',
  },
  {
    num: '02',
    title: 'Nearby Govt Hospitals',
    description:
      'Locate government PHCs, CHCs, and hospitals using live OpenStreetMap data.',
    Icon: MapPin,
    target: 'hospitals',
  },
  {
    num: '03',
    title: 'Verified Helplines',
    description:
      'One-tap access to 108 ambulance, 104 health advice, and 14416 Tele-MANAS.',
    Icon: PhoneCall,
    target: 'helplines',
  },
  {
    num: '04',
    title: 'Medical Report Review',
    description:
      'Upload lab report photos or PDFs for plain-language explanations.',
    Icon: FileText,
    target: 'reports',
  },
  {
    num: '05',
    title: 'Symptom Guidance',
    description:
      'Safe home-care steps, red-flag warnings, and when to visit a PHC.',
    Icon: Stethoscope,
    target: 'voice',
  },
  {
    num: '06',
    title: 'Free Health Schemes',
    description:
      'Ayushman Bharat, Aarogyasri, free vaccinations, and NCD screening camps.',
    Icon: CalendarHeart,
    target: 'schemes',
  },
  {
    num: '07',
    title: 'Medicine Safety',
    description:
      'Uses, precautions, side effects, and strip-photo lookup — never a prescription.',
    Icon: Pill,
    target: 'medicines',
  },
  {
    num: '08',
    title: 'Doctor-Visit Summary',
    description:
      'Consent-based recall memory you control, print, and delete anytime.',
    Icon: ClipboardList,
    target: 'summary',
  },
];

// Minimal ambient typing for Web Speech Recognition API
interface SpeechRecognitionEventLike {
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export default function VoiceView({
  messages,
  languageMode,
  onLanguageModeChange,
  autoSpeak,
  onToggleAutoSpeak,
  isLoading,
  speakingId,
  lowDataMode,
  recallConsentGranted,
  onSendText,
  onSendVoiceBlob,
  onSpeakMessage,
  onStopSpeaking,
  onNavigate,
  pendingPrompt,
  onClearPendingPrompt,
}: VoiceViewProps) {
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingError, setRecordingError] = useState<string | null>(null);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [expandedVerification, setExpandedVerification] = useState<Record<string, boolean>>({});
  const [activeSymptomId, setActiveSymptomId] = useState<string>(QUICK_SYMPTOMS[0].id);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const transcriptRef = useRef('');
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const symptomsRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (pendingPrompt) {
      onClearPendingPrompt();
      void onSendText(pendingPrompt);
    }
  }, [pendingPrompt, onClearPendingPrompt, onSendText]);

  useEffect(() => {
    if (messages.length > 0) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [messages.length, isLoading]);

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const handleToggleRecord = async () => {
    setRecordingError(null);

    if (isRecording) {
      setIsRecording(false);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      return;
    }

    onStopSpeaking();
    transcriptRef.current = '';
    setLiveTranscript('');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setRecordingError(
        'Microphone recording is not supported in this browser. Please type your question below.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      mediaRecorderRef.current = recorder;

      // Start optional browser SpeechRecognition in parallel for instant transcript fallback
      const w = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionLike;
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      };
      const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
      if (SpeechRec) {
        try {
          const rec = new SpeechRec();
          const preferredLang: ResolvedLanguage =
            languageMode === 'auto' ? 'en' : languageMode;
          rec.lang = speechLocaleForLanguage(preferredLang);
          rec.interimResults = true;
          rec.continuous = true;
          rec.onresult = (event) => {
            let full = '';
            for (let i = 0; i < event.results.length; i += 1) {
              full += event.results[i][0].transcript;
            }
            transcriptRef.current = full.trim();
            setLiveTranscript(full.trim());
          };
          rec.onerror = () => {
            // rely on recorded audio blob
          };
          rec.start();
          recognitionRef.current = rec;
        } catch {
          recognitionRef.current = null;
        }
      }

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        const audioBlob = new Blob(chunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        const capturedTranscript = transcriptRef.current;
        setLiveTranscript('');
        if (audioBlob.size > 0 || capturedTranscript) {
          void onSendVoiceBlob(audioBlob, capturedTranscript);
        }
      };

      recorder.start();
      setIsRecording(true);
    } catch {
      setRecordingError(
        'Microphone access was denied or unavailable. Allow microphone permission or type your question below.'
      );
      setIsRecording(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || isLoading) return;
    setInputText('');
    await onSendText(trimmed);
  };

  const handleCapabilityClick = (
    target: AppTab | 'schemes' | 'medicines' | 'helplines',
    title: string
  ) => {
    if (title === 'Symptom Guidance') {
      symptomsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (target === 'schemes' || target === 'medicines' || target === 'helplines') {
      onNavigate('info', target);
      return;
    }
    onNavigate(target);
  };

  const handleSuggestedActionClick = (suggestedTab?: AppTab | InfoSubTab | '') => {
    if (!suggestedTab) return;
    if (
      suggestedTab === 'schemes' ||
      suggestedTab === 'medicines' ||
      suggestedTab === 'helplines'
    ) {
      onNavigate('info', suggestedTab);
    } else {
      onNavigate(suggestedTab);
    }
  };

  const activeSymptom =
    QUICK_SYMPTOMS.find((s) => s.id === activeSymptomId) || QUICK_SYMPTOMS[0];

  return (
    <div className="space-y-8">
      {/* Top 12-Col Hero Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left 5-col: Voice Assistant Input Card */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 flex flex-col gap-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0e6ba8]">
              Telugu · Tenglish · English Voice Assistant
            </p>
            <h1 className="mt-2 text-[clamp(1.9rem,3.4vw,2.75rem)] leading-[1.12] font-bold tracking-tight text-[#0b2545]">
              Speak once. Get a safe next step.
            </h1>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
              తెలుగు, Tenglish లేదా English లో అడగండి. Hear verified healthcare guidance read
              back in the same language — no complex forms, no login required.
            </p>
          </div>

          {/* Language Mode Switcher */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Reply Language
              </span>
              <button
                type="button"
                onClick={onToggleAutoSpeak}
                className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg transition-colors ${
                  autoSpeak
                    ? 'bg-[#eef6fc] text-[#0e6ba8]'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {autoSpeak ? (
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{autoSpeak ? 'Auto-speak on' : 'Auto-speak off'}</span>
              </button>
            </div>
            <div
              role="tablist"
              aria-label="Language mode"
              className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-100"
            >
              {LANGUAGE_TABS.map((tab) => {
                const selected = languageMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => onLanguageModeChange(tab.id)}
                    className={`rounded-lg py-2 text-xs sm:text-sm font-medium transition-all ${
                      selected
                        ? 'bg-white text-[#0b2545] shadow-sm font-semibold'
                        : 'text-slate-600 hover:text-[#0b2545]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Microphone Recording Panel */}
          <div className="rounded-2xl bg-[#f5f7fb] border border-slate-200/80 p-5 flex flex-col items-center text-center gap-3">
            <div className="relative w-32 h-32 flex items-center justify-center">
              {isRecording && (
                <span
                  aria-hidden="true"
                  className="absolute inset-4 rounded-full bg-[#b91c1c]/30 animate-mic-ring"
                />
              )}
              <button
                type="button"
                aria-label={isRecording ? 'Stop recording' : 'Tap to speak'}
                onClick={handleToggleRecord}
                disabled={isLoading}
                className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center text-white shadow-lg transition-all disabled:opacity-60 ${
                  isRecording
                    ? 'bg-[#b91c1c] hover:bg-[#991b1b] scale-105'
                    : 'bg-[#0e6ba8] hover:bg-[#0b568a]'
                }`}
              >
                {isLoading ? (
                  <Loader2 className="w-9 h-9 animate-spin" aria-hidden="true" />
                ) : isRecording ? (
                  <Square className="w-8 h-8 fill-current" aria-hidden="true" />
                ) : (
                  <Mic className="w-9 h-9" aria-hidden="true" />
                )}
              </button>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#0b2545]">
                {isLoading
                  ? 'Finding verified guidance…'
                  : isRecording
                    ? 'Stop recording'
                    : 'Tap microphone to speak'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {isRecording
                  ? 'Listening… tap square when done · Speak naturally in Telugu, Tenglish, or English'
                  : 'Example: “నాకు జ్వరం ఉంది. ఏం చేయాలి?”'}
              </p>
              {liveTranscript && (
                <p className="mt-2 text-xs text-[#0e6ba8] bg-white border border-sky-200 rounded-lg px-3 py-1.5">
                  “{liveTranscript}”
                </p>
              )}
              {recordingError && (
                <p className="mt-2 text-xs text-[#991b1b] bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {recordingError}
                </p>
              )}
            </div>
          </div>

          {/* Text Input Fallback */}
          <form onSubmit={handleSubmit} className="flex items-center gap-2 mt-auto">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              aria-label="Ask a healthcare question"
              placeholder="Or type in Telugu, Tenglish, or English…"
              className="flex-1 min-w-0 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-[#0b2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0e6ba8]/30 focus:border-[#0e6ba8]"
            />
            <button
              type="submit"
              aria-label="Send question"
              disabled={!inputText.trim() || isLoading}
              className="h-[46px] w-[46px] shrink-0 rounded-xl bg-[#0e6ba8] hover:bg-[#0b568a] disabled:bg-slate-300 disabled:cursor-not-allowed text-white flex items-center justify-center transition-colors"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </div>

        {/* Right 7-col: Verified Voice Conversation */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 flex flex-col">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200/80">
            <div>
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#0b2545]">
                Verified Voice Conversation
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Grounded guidance only · Not a medical diagnosis or prescription
              </p>
            </div>
            <a
              href="tel:104"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#f5f7fb] hover:bg-[#eef6fc] px-3 py-1.5 text-xs font-semibold text-[#0b2545] tabular-nums transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5 text-[#0e6ba8]" aria-hidden="true" />
              <span>Free 104 Advice</span>
            </a>
          </div>

          <div className="flex-1 py-5 space-y-4 overflow-y-auto max-h-[540px]">
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="rounded-2xl bg-[#0b2545] text-white p-6">
                  <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                    Try asking in your own words
                  </p>
                  <p className="mt-2 text-lg sm:text-xl font-semibold leading-snug">
                    “I have a fever. Where should I go?”
                  </p>
                  <p className="mt-1 text-base sm:text-lg text-sky-100">
                    “నాకు జ్వరం ఉంది. ఎక్కడికి వెళ్ళాలి?”
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PRESET_PROMPTS.map((preset) => (
                    <button
                      key={preset.text}
                      type="button"
                      disabled={isRecording || isLoading}
                      onClick={() => void onSendText(preset.text)}
                      className="text-left rounded-2xl border border-slate-200 bg-[#f5f7fb] hover:bg-[#eef6fc] hover:border-sky-300 p-4 transition-colors disabled:opacity-50"
                    >
                      <p className="text-xs font-semibold text-[#0e6ba8]">{preset.label}</p>
                      <p className="mt-1.5 text-sm font-medium text-[#0b2545] leading-snug">
                        “{preset.text}”
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  const isSpeaking = speakingId === msg.id;
                  const showVerification = Boolean(expandedVerification[msg.id]);

                  if (isUser) {
                    return (
                      <div key={msg.id} className="flex justify-end">
                        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-[#eef6fc] border border-sky-200/80 px-4 py-3 text-sm text-[#0b2545]">
                          <p className="leading-relaxed">{msg.text}</p>
                          <p className="mt-1.5 text-[11px] text-slate-500">
                            You · {languageLabel(msg.language)} · {msg.timestamp}
                          </p>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={msg.id} className="space-y-2.5">
                      {msg.isEmergency && (
                        <div className="rounded-2xl bg-[#fef2f2] border border-red-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <ShieldAlert
                              className="w-5 h-5 text-[#b91c1c] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <div>
                              <p className="text-sm font-bold text-[#991b1b]">
                                Urgent Warning — Call 108 Ambulance Now
                              </p>
                              <p className="text-xs text-[#991b1b]/90 mt-0.5">
                                {msg.emergencyReason ||
                                  'These symptoms may need immediate emergency hospital care. Do not wait.'}
                              </p>
                            </div>
                          </div>
                          <a
                            href="tel:108"
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#b91c1c] hover:bg-[#991b1b] text-white text-xs font-semibold px-4 py-2 shrink-0 tabular-nums"
                          >
                            <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Call 108</span>
                          </a>
                        </div>
                      )}

                      <div className="rounded-2xl rounded-bl-md bg-[#f5f7fb] border border-slate-200/90 p-4 sm:p-5 space-y-3">
                        <p className="text-sm sm:text-base leading-relaxed text-[#0b2545]">
                          {msg.text}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              isSpeaking
                                ? onStopSpeaking()
                                : onSpeakMessage(
                                    msg.id,
                                    msg.spokenText || msg.text,
                                    msg.language
                                  )
                            }
                            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                              isSpeaking
                                ? 'bg-[#0b2545] text-white'
                                : 'bg-white border border-slate-200 text-[#0b2545] hover:bg-[#eef6fc]'
                            }`}
                          >
                            {isSpeaking ? (
                              <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5 text-[#0e6ba8]" aria-hidden="true" />
                            )}
                            <span>{isSpeaking ? 'Stop audio' : 'Listen aloud'}</span>
                          </button>

                          {msg.suggestedAction && (
                            <button
                              type="button"
                              onClick={() => handleSuggestedActionClick(msg.suggestedTab)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0e6ba8] hover:bg-[#0b568a] text-white px-3 py-1.5 text-xs font-semibold transition-colors"
                            >
                              <span>{msg.suggestedAction}</span>
                              {msg.suggestedTab && (
                                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              setExpandedVerification((prev) => ({
                                ...prev,
                                [msg.id]: !prev[msg.id],
                              }))
                            }
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors"
                          >
                            <ShieldCheck
                              className="w-3.5 h-3.5 text-emerald-700"
                              aria-hidden="true"
                            />
                            <span>Verification</span>
                            {showVerification ? (
                              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </button>
                        </div>

                        {showVerification && (
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-200/80 text-xs">
                            <div className="rounded-xl bg-white p-2.5 border border-slate-200/70">
                              <p className="font-mono text-[10px] uppercase text-slate-400">
                                01. Language
                              </p>
                              <p className="font-semibold text-[#0b2545] mt-0.5">
                                {languageLabel(msg.language)}
                              </p>
                            </div>
                            <div className="rounded-xl bg-white p-2.5 border border-slate-200/70">
                              <p className="font-mono text-[10px] uppercase text-slate-400">
                                02. Intent
                              </p>
                              <p className="font-semibold text-[#0b2545] mt-0.5">
                                {msg.intent || 'Health guidance'}
                              </p>
                            </div>
                            <div className="rounded-xl bg-white p-2.5 border border-slate-200/70">
                              <p className="font-mono text-[10px] uppercase text-slate-400">
                                03. Source
                              </p>
                              <p className="font-semibold text-[#0b2545] mt-0.5 line-clamp-2">
                                {msg.sourcesUsed?.length
                                  ? msg.sourcesUsed.join(', ')
                                  : 'Verified Public Health Guidance'}
                              </p>
                            </div>
                            <div className="rounded-xl bg-white p-2.5 border border-slate-200/70">
                              <p className="font-mono text-[10px] uppercase text-slate-400">
                                04. Safety
                              </p>
                              <p className="font-semibold text-emerald-700 mt-0.5">
                                {msg.isEmergency ? 'Emergency Flagged' : 'Non-diagnostic'}
                              </p>
                            </div>
                          </div>
                        )}

                        <p className="text-[11px] text-slate-500 pt-1">
                          {msg.disclaimer ||
                            'General guidance only. Consult a doctor or call 104 for personal medical advice.'}
                          {msg.lastUpdated ? ` · ${msg.lastUpdated}` : ''}
                        </p>

                        {msg.followUpQuestions && msg.followUpQuestions.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {msg.followUpQuestions.map((fq) => (
                              <button
                                key={fq}
                                type="button"
                                disabled={isLoading}
                                onClick={() => void onSendText(fq)}
                                className="rounded-xl bg-white border border-slate-200 hover:border-sky-300 hover:bg-[#eef6fc] px-3 py-1.5 text-xs font-medium text-[#0b2545] transition-colors"
                              >
                                {fq}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                {isLoading && (
                  <div className="rounded-2xl bg-[#f5f7fb] border border-slate-200/80 p-4 inline-flex items-center gap-2 text-sm text-slate-600">
                    <Loader2 className="w-4 h-4 animate-spin text-[#0e6ba8]" aria-hidden="true" />
                    <span>Checking verified public-health guidance…</span>
                  </div>
                )}
                <div ref={chatEndRef} />
              </>
            )}
          </div>

          <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              {recallConsentGranted
                ? 'Recall memory active on this device only.'
                : 'No personal data is saved without your consent.'}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('summary')}
              className="font-semibold text-[#0e6ba8] hover:text-[#0b568a] hover:underline"
            >
              Manage privacy &amp; visit summary
            </button>
          </div>
        </div>
      </section>

      {/* Rural Care Feature Card */}
      <section className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {!lowDataMode && (
          <div className="lg:col-span-6">
            <img
              src={heroRuralCareImg}
              alt="Elderly citizen speaking comfortably into a phone outside a government Primary Health Centre in Andhra Pradesh"
              referrerPolicy="no-referrer"
              className="w-full h-64 sm:h-80 lg:h-full object-cover"
            />
          </div>
        )}
        <div
          className={`${
            lowDataMode ? 'lg:col-span-12' : 'lg:col-span-6'
          } p-6 sm:p-8 lg:p-10 flex flex-col justify-center gap-5`}
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0e6ba8]">
              Rural · Semi-urban · Urban India
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#0b2545]">
              One voice loop instead of scattered healthcare portals.
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
              Designed for elderly citizens, families in villages like Jajulabanda, and
              low-literacy smartphone users who deserve trustworthy answers in Telugu,
              Tenglish, or English without navigating complex apps.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200/80">
            <div>
              <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#0b2545] tabular-nums">
                3
              </p>
              <p className="text-xs text-slate-500 mt-1">Languages spoken</p>
            </div>
            <div>
              <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#0b2545] tabular-nums">
                8
              </p>
              <p className="text-xs text-slate-500 mt-1">Core tools built</p>
            </div>
            <div>
              <p className="font-mono text-xl sm:text-3xl font-semibold text-[#b91c1c] tabular-nums">
                108 / 104
              </p>
              <p className="text-xs text-slate-500 mt-1">24/7 helplines</p>
            </div>
          </div>
        </div>
      </section>

      {/* All Eight Capabilities Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0b2545]">
              All Eight Arogyavani Capabilities
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Tap any card to open the corresponding tool.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CAPABILITIES.map(({ num, title, description, Icon, target }) => (
            <button
              key={num}
              type="button"
              onClick={() => handleCapabilityClick(target, title)}
              className="group text-left bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:border-[#0e6ba8]/50 hover:shadow-md p-6 transition-all flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#eef6fc] text-[#0e6ba8] group-hover:bg-[#0e6ba8] group-hover:text-white transition-colors">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-xs font-semibold text-slate-400 tabular-nums">
                  {num}
                </span>
              </div>
              <div>
                <h3 className="text-base font-semibold text-[#0b2545]">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{description}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3-Column Info Card */}
      <section className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 md:divide-x md:divide-slate-200/80">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0e6ba8]">
            Why we built this
          </p>
          <h3 className="text-lg font-bold text-[#0b2545]">
            No complex apps or English-only barriers
          </h3>
          <p className="text-sm leading-relaxed text-slate-600">
            Elderly citizens and rural families often miss free government care because
            hospital info, schemes, and lab reports are scattered across confusing portals.
            Speaking naturally gives one safe next step.
          </p>
        </div>
        <div className="space-y-2 md:pl-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0e6ba8]">
            What sources &amp; tools it uses
          </p>
          <h3 className="text-lg font-bold text-[#0b2545]">
            Grounded in public-health &amp; map data
          </h3>
          <p className="text-sm leading-relaxed text-slate-600">
            Uses single-step voice understanding in Telugu, Tenglish, and English, live
            OpenStreetMap government hospital locations, verified Indian helplines (108,
            104, 14416), and official NHM, PM-JAY, and Aarogyasri guides.
          </p>
        </div>
        <div className="space-y-2 md:pl-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0e6ba8]">
            Privacy &amp; safety boundaries
          </p>
          <h3 className="text-lg font-bold text-[#0b2545]">
            Always supportive, never a doctor
          </h3>
          <p className="text-sm leading-relaxed text-slate-600">
            No ID or login is required for general questions. It never diagnoses or
            prescribes, triggers urgent 108 alerts for red-flag symptoms, and saves history
            only on your device after explicit consent.
          </p>
        </div>
      </section>

      {/* Quick Symptom Guidance */}
      <section
        ref={symptomsRef}
        className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-5"
      >
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0b2545]">
            Quick Symptom Guidance
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            General precautions and red-flag warnings only — never a diagnosis.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Symptom topics">
          {QUICK_SYMPTOMS.map((symptom) => {
            const active = symptom.id === activeSymptom.id;
            return (
              <button
                key={symptom.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveSymptomId(symptom.id)}
                className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors border ${
                  active
                    ? symptom.isEmergencyDefault
                      ? 'bg-[#b91c1c] border-[#b91c1c] text-white'
                      : 'bg-[#0b2545] border-[#0b2545] text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {symptom.tabLabel}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#f5f7fb] border border-slate-200/80 p-5 space-y-3">
            <h3 className="text-base font-bold text-[#0b2545]">
              {activeSymptom.safeNextStepsHeading}
            </h3>
            <ul className="space-y-2 text-sm text-slate-700 leading-relaxed list-disc pl-5">
              {activeSymptom.safeNextSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-[#fef2f2] border border-red-200 p-5 space-y-3">
            <h3 className="text-base font-bold text-[#991b1b] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{activeSymptom.warningSignsHeading}</span>
            </h3>
            <ul className="space-y-2 text-sm text-[#991b1b] leading-relaxed list-disc pl-5">
              {activeSymptom.warningSigns.map((sign) => (
                <li key={sign}>{sign}</li>
              ))}
            </ul>
            <p className="text-xs font-semibold text-[#991b1b] pt-2 border-t border-red-200/70">
              {activeSymptom.urgentFooter}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-200/80">
          <p className="text-xs text-slate-500">{activeSymptom.source}</p>
          <button
            type="button"
            onClick={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
              void onSendText(activeSymptom.voicePrompt);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0e6ba8] hover:bg-[#0b568a] text-white text-xs sm:text-sm font-semibold px-4 py-2.5 transition-colors"
          >
            <Mic className="w-4 h-4" aria-hidden="true" />
            <span>{activeSymptom.voiceButtonLabel}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
