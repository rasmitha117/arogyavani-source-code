import { useMemo, useRef, useState } from 'react';
import {
  Search,
  PhoneCall,
  Volume2,
  Square,
  Mic,
  Upload,
  Copy,
  Check,
  CalendarHeart,
  Pill,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { HEALTH_SCHEMES } from '../data/schemes';
import { REFERENCE_MEDICINES } from '../data/medicines';
import { HELPLINES } from '../data/helplines';
import type {
  HelplineCategory,
  InfoSubTab,
  MedicineApiResponse,
  ResolvedLanguage,
  SchemeCategory,
} from '../types';
import { lookupMedicine } from '../utils/api';

interface HealthInfoViewProps {
  activeSubTab: InfoSubTab;
  onSubTabChange: (tab: InfoSubTab) => void;
  speakingId: string | null;
  onSpeak: (id: string, text: string, lang: ResolvedLanguage) => void;
  onStopSpeaking: () => void;
  onAskByVoice: (prompt: string) => void;
}

const SCHEME_CATEGORIES: SchemeCategory[] = [
  'All',
  'Health Insurance',
  'Vaccination',
  'Maternal & Child',
  'Free Screening',
  'Low-Cost Medicines',
];

const HELPLINE_CATEGORIES: HelplineCategory[] = [
  'All',
  'Emergency',
  'Health Info',
  'Women & Child',
  'Mental Health',
  'Schemes',
];

export default function HealthInfoView({
  activeSubTab,
  onSubTabChange,
  speakingId,
  onSpeak,
  onStopSpeaking,
  onAskByVoice,
}: HealthInfoViewProps) {
  // Schemes state
  const [schemeSearch, setSchemeSearch] = useState('');
  const [schemeCategory, setSchemeCategory] = useState<SchemeCategory>('All');

  // Medicines state
  const [medSearch, setMedSearch] = useState('');
  const [medLoading, setMedLoading] = useState(false);
  const [medError, setMedError] = useState<string | null>(null);
  const [medResult, setMedResult] = useState<MedicineApiResponse | null>(null);
  const stripInputRef = useRef<HTMLInputElement | null>(null);

  // Helplines state
  const [helplineCategory, setHelplineCategory] = useState<HelplineCategory>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredSchemes = useMemo(() => {
    const q = schemeSearch.trim().toLowerCase();
    return HEALTH_SCHEMES.filter((scheme) => {
      if (schemeCategory !== 'All' && scheme.category !== schemeCategory) return false;
      if (!q) return true;
      return (
        scheme.title.toLowerCase().includes(q) ||
        scheme.titleTe.toLowerCase().includes(q) ||
        scheme.description.toLowerCase().includes(q) ||
        scheme.eligibility.toLowerCase().includes(q) ||
        scheme.category.toLowerCase().includes(q)
      );
    });
  }, [schemeSearch, schemeCategory]);

  const filteredMedicines = useMemo(() => {
    const q = medSearch.trim().toLowerCase();
    if (!q) return REFERENCE_MEDICINES;
    return REFERENCE_MEDICINES.filter(
      (med) =>
        med.name.toLowerCase().includes(q) ||
        med.nameTe.toLowerCase().includes(q) ||
        med.category.toLowerCase().includes(q) ||
        med.uses.toLowerCase().includes(q)
    );
  }, [medSearch]);

  const filteredHelplines = useMemo(() => {
    if (helplineCategory === 'All') return HELPLINES;
    return HELPLINES.filter((h) => h.category === helplineCategory);
  }, [helplineCategory]);

  const handleExplainMedicine = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = medSearch.trim();
    if (!query) return;
    setMedError(null);
    setMedLoading(true);
    try {
      const result = await lookupMedicine({ query, language: 'en' });
      setMedResult(result);
    } catch (err) {
      setMedError(
        err instanceof Error ? err.message : 'Unable to fetch medicine safety details.'
      );
    } finally {
      setMedLoading(false);
    }
  };

  const handleStripUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMedError(null);
    setMedLoading(true);
    try {
      const result = await lookupMedicine({ image: file, language: 'en' });
      setMedResult(result);
    } catch (err) {
      setMedError(
        err instanceof Error
          ? err.message
          : 'Could not read strip photo. Try typing the medicine name instead.'
      );
    } finally {
      setMedLoading(false);
    }
  };

  const handleCopyNumber = async (id: string, number: string) => {
    try {
      await navigator.clipboard.writeText(number);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-tab Switcher */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-2 inline-flex flex-wrap gap-1">
        {(
          [
            { id: 'schemes', label: 'Free Schemes', Icon: CalendarHeart },
            { id: 'medicines', label: 'Medicines', Icon: Pill },
            { id: 'helplines', label: 'Helplines', Icon: PhoneCall },
          ] as { id: InfoSubTab; label: string; Icon: typeof PhoneCall }[]
        ).map(({ id, label, Icon }) => {
          const active = activeSubTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSubTabChange(id)}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-all ${
                active
                  ? 'bg-[#0b2545] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#0b2545]'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Sub-Tab 1: Free Schemes */}
      {activeSubTab === 'schemes' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-5">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0b2545]">
                Government Health Schemes &amp; Drives
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Verified public-health insurance, free vaccination camps, maternal support,
                and low-cost generic medicines.
              </p>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center gap-3">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={schemeSearch}
                  onChange={(e) => setSchemeSearch(e.target.value)}
                  placeholder="Search Ayushman, Aarogyasri, vaccines, TB…"
                  className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-[#0b2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0e6ba8]/30 focus:border-[#0e6ba8]"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {SCHEME_CATEGORIES.map((category) => {
                  const active = schemeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSchemeCategory(category)}
                      className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium border transition-colors ${
                        active
                          ? 'bg-[#0b2545] border-[#0b2545] text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredSchemes.map((scheme) => {
              const isSpeaking = speakingId === scheme.id;
              const speechCopy = `${scheme.title}. ${scheme.description} Eligibility: ${scheme.eligibility} Where to go: ${scheme.whereToGo}. Helpline: ${scheme.helpline}.`;
              return (
                <article
                  key={scheme.id}
                  className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 flex flex-col gap-4"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#0e6ba8]">
                      {scheme.category} · {scheme.verifiedLabel}
                    </p>
                    <h2 className="mt-1.5 text-lg font-bold text-[#0b2545]">
                      {scheme.title}
                    </h2>
                    <p className="text-sm text-slate-500 mt-0.5">{scheme.titleTe}</p>
                    <p className="mt-3 text-sm text-slate-700 leading-relaxed">
                      {scheme.description}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#f5f7fb] border border-slate-200/80 p-4 space-y-2 text-xs sm:text-sm text-slate-700">
                    <p>
                      <strong className="text-[#0b2545]">Eligibility:</strong>{' '}
                      {scheme.eligibility}
                    </p>
                    <p>
                      <strong className="text-[#0b2545]">Where to go:</strong>{' '}
                      {scheme.whereToGo}
                    </p>
                    <p>
                      <strong className="text-[#0b2545]">Helpful documents:</strong>{' '}
                      {scheme.helpfulDocuments}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 mt-auto pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        isSpeaking
                          ? onStopSpeaking()
                          : onSpeak(scheme.id, speechCopy, 'en')
                      }
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                        isSpeaking
                          ? 'bg-[#0b2545] text-white'
                          : 'bg-[#f5f7fb] border border-slate-200 hover:bg-[#eef6fc] text-[#0b2545]'
                      }`}
                    >
                      {isSpeaking ? (
                        <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5 text-[#0e6ba8]" aria-hidden="true" />
                      )}
                      <span>{isSpeaking ? 'Stop' : 'Listen'}</span>
                    </button>

                    <a
                      href={`tel:${scheme.helpline}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-[#0b2545] tabular-nums transition-colors"
                    >
                      <PhoneCall className="w-3.5 h-3.5 text-[#0e6ba8]" aria-hidden="true" />
                      <span>{scheme.helpline}</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => onAskByVoice(scheme.voicePrompt)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0e6ba8] hover:bg-[#0b568a] text-white px-3.5 py-2 text-xs font-semibold transition-colors ml-auto"
                    >
                      <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Ask by voice</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Sub-Tab 2: Medicines */}
      {activeSubTab === 'medicines' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-5">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0b2545]">
                Medicine Information
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Plain-language uses, precautions, side effects, and when to see a doctor —
                never a prescription.
              </p>
            </div>

            <form
              onSubmit={handleExplainMedicine}
              className="flex flex-col sm:flex-row gap-3"
            >
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={medSearch}
                  onChange={(e) => setMedSearch(e.target.value)}
                  placeholder="Search any medicine (e.g., Paracetamol, ORS, Amlodipine)…"
                  className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-[#0b2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0e6ba8]/30 focus:border-[#0e6ba8]"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={!medSearch.trim() || medLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0e6ba8] hover:bg-[#0b568a] disabled:bg-slate-300 text-white text-sm font-semibold px-4 py-2.5 transition-colors"
                >
                  {medLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Pill className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>Explain Medicine</span>
                </button>

                <input
                  ref={stripInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleStripUpload}
                  className="sr-only"
                  id="medicine-strip-input"
                />
                <label
                  htmlFor="medicine-strip-input"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#0b2545] text-sm font-semibold px-4 py-2.5 cursor-pointer transition-colors"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>Scan Strip Photo</span>
                </label>
              </div>
            </form>

            {medError && (
              <p className="text-xs text-[#991b1b] bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
                {medError}
              </p>
            )}
          </div>

          {medResult && (
            <article className="bg-white rounded-3xl border-2 border-[#0e6ba8]/30 shadow-sm p-6 sm:p-8 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200/80">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-[#eef6fc] text-[#0e6ba8] px-2.5 py-1 text-xs font-semibold">
                      {medResult.category}
                    </span>
                    <span
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold border ${
                        medResult.prescriptionRequired
                          ? 'bg-red-50 text-[#991b1b] border-red-200'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      {medResult.prescriptionRequired ? 'Prescription required' : 'Common OTC'}
                    </span>
                  </div>
                  <h2 className="mt-2 text-2xl font-bold text-[#0b2545]">{medResult.name}</h2>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    speakingId === 'med-ai-result'
                      ? onStopSpeaking()
                      : onSpeak('med-ai-result', medResult.spokenSummary, 'en')
                  }
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                    speakingId === 'med-ai-result'
                      ? 'bg-[#0b2545] text-white'
                      : 'bg-[#eef6fc] hover:bg-sky-100 text-[#0e6ba8]'
                  }`}
                >
                  {speakingId === 'med-ai-result' ? (
                    <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {speakingId === 'med-ai-result' ? 'Stop audio' : 'Listen aloud'}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="rounded-2xl bg-[#f5f7fb] p-4 space-y-1">
                  <h3 className="font-bold text-[#0b2545]">Common uses</h3>
                  <p className="text-slate-700 leading-relaxed">{medResult.commonUses}</p>
                </div>
                <div className="rounded-2xl bg-[#f5f7fb] p-4 space-y-1">
                  <h3 className="font-bold text-[#0b2545]">Safety precautions</h3>
                  <p className="text-slate-700 leading-relaxed">{medResult.precautions}</p>
                </div>
                <div className="rounded-2xl bg-[#f5f7fb] p-4 space-y-1">
                  <h3 className="font-bold text-[#0b2545]">Possible side effects</h3>
                  <p className="text-slate-700 leading-relaxed">{medResult.sideEffects}</p>
                </div>
                <div className="rounded-2xl bg-[#fef2f2] border border-red-200/80 p-4 space-y-1">
                  <h3 className="font-bold text-[#991b1b] flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                    <span>When to see a doctor</span>
                  </h3>
                  <p className="text-[#991b1b] leading-relaxed">{medResult.whenToSeeDoctor}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-2 border-t border-slate-100">
                <span>
                  <strong className="text-[#0b2545]">Storage:</strong> {medResult.storage}
                </span>
                <span>
                  {medResult.source} · {medResult.lastUpdated}
                </span>
              </div>
            </article>
          )}

          <div className="space-y-4">
            <h2 className="text-lg sm:text-xl font-bold text-[#0b2545]">
              Verified Essential Medicines Reference
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredMedicines.map((med) => {
                const isSpeaking = speakingId === `med-${med.id}`;
                const speechText = `${med.name}. Uses: ${med.uses} Precautions: ${med.precautions} See a doctor if: ${med.whenToSeeDoctor}`;
                return (
                  <article
                    key={med.id}
                    className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 flex flex-col gap-3"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#0e6ba8]">
                        {med.category} ·{' '}
                        <span
                          className={
                            med.availability === 'Prescription only'
                              ? 'text-[#991b1b]'
                              : 'text-emerald-700'
                          }
                        >
                          {med.availability}
                        </span>
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-[#0b2545]">{med.name}</h3>
                      <p className="text-sm text-slate-500">{med.nameTe}</p>
                    </div>

                    <div className="space-y-2 text-sm text-slate-700 leading-relaxed">
                      <p>
                        <strong className="text-[#0b2545]">Uses:</strong> {med.uses}
                      </p>
                      <p>
                        <strong className="text-[#0b2545]">Precautions:</strong>{' '}
                        {med.precautions}
                      </p>
                      <p className="text-[#991b1b]">
                        <strong>See a doctor if:</strong> {med.whenToSeeDoctor}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 mt-auto border-t border-slate-100">
                      <span className="text-[11px] text-slate-500">{med.source}</span>
                      <button
                        type="button"
                        onClick={() =>
                          isSpeaking
                            ? onStopSpeaking()
                            : onSpeak(`med-${med.id}`, speechText, 'en')
                        }
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold shrink-0 transition-colors ${
                          isSpeaking
                            ? 'bg-[#0b2545] text-white'
                            : 'bg-[#f5f7fb] border border-slate-200 hover:bg-[#eef6fc] text-[#0b2545]'
                        }`}
                      >
                        {isSpeaking ? (
                          <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5 text-[#0e6ba8]" aria-hidden="true" />
                        )}
                        <span>{isSpeaking ? 'Stop' : 'Listen'}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab 3: Helplines */}
      {activeSubTab === 'helplines' && (
        <div className="space-y-6">
          <div className="rounded-3xl bg-[#0b2545] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                Verified 24/7 Toll-Free Numbers
              </p>
              <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight">
                Healthcare Helplines
              </h1>
              <p className="mt-2 text-sm text-slate-200 max-w-2xl">
                Direct one-tap emergency ambulance, free doctor advice, mental health
                counselling, women &amp; child protection, and scheme support numbers across
                India.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href="tel:108"
                className="inline-flex items-center gap-2 rounded-xl bg-[#b91c1c] hover:bg-[#991b1b] text-white text-sm font-semibold px-5 py-3 tabular-nums transition-colors"
              >
                <PhoneCall className="w-4 h-4" aria-hidden="true" />
                <span>Call 108</span>
              </a>
              <a
                href="tel:104"
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold px-5 py-3 tabular-nums transition-colors border border-white/20"
              >
                <PhoneCall className="w-4 h-4" aria-hidden="true" />
                <span>Call 104</span>
              </a>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {HELPLINE_CATEGORIES.map((category) => {
              const active = helplineCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setHelplineCategory(category)}
                  className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-medium border transition-colors ${
                    active
                      ? 'bg-[#0b2545] border-[#0b2545] text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredHelplines.map((line) => {
              const isEmergency = line.category === 'Emergency';
              const isSpeaking = speakingId === `hl-${line.id}`;
              const isCopied = copiedId === line.id;
              return (
                <article
                  key={line.id}
                  className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`font-mono text-3xl font-semibold tabular-nums ${
                        isEmergency ? 'text-[#b91c1c]' : 'text-[#0e6ba8]'
                      }`}
                    >
                      {line.number}
                    </span>
                    <span className="rounded-lg bg-slate-100 text-slate-600 px-2.5 py-1 text-[11px] font-semibold">
                      {line.badge}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-[#0b2545]">{line.name}</h2>
                    <p className="text-xs text-slate-500 mt-0.5">{line.nameTe}</p>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed flex-1">
                    {line.description}
                  </p>

                  <p className="text-xs font-medium text-slate-500">{line.hours}</p>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                    <a
                      href={`tel:${line.number}`}
                      className={`inline-flex items-center gap-1.5 rounded-xl text-white text-xs font-semibold px-3.5 py-2 transition-colors ${
                        isEmergency
                          ? 'bg-[#b91c1c] hover:bg-[#991b1b]'
                          : 'bg-[#0e6ba8] hover:bg-[#0b568a]'
                      }`}
                    >
                      <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Call</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleCopyNumber(line.id, line.number)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#0b2545] text-xs font-semibold px-3 py-2 transition-colors"
                    >
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                      )}
                      <span>{isCopied ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        isSpeaking
                          ? onStopSpeaking()
                          : onSpeak(
                              `hl-${line.id}`,
                              `${line.number}. ${line.name}. ${line.description}`,
                              'en'
                            )
                      }
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                        isSpeaking
                          ? 'bg-[#0b2545] text-white'
                          : 'bg-[#f5f7fb] border border-slate-200 hover:bg-[#eef6fc] text-[#0b2545]'
                      }`}
                    >
                      {isSpeaking ? (
                        <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5 text-[#0e6ba8]" aria-hidden="true" />
                      )}
                      <span>{isSpeaking ? 'Stop' : 'Listen'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
