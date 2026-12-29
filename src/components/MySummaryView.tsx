import { useState } from 'react';
import {
  ShieldCheck,
  Volume2,
  Square,
  Copy,
  Check,
  Printer,
  Plus,
  Trash2,
} from 'lucide-react';
import type { ResolvedLanguage, SummaryListItem, VisitSummaryData } from '../types';
import { formatSummaryDate } from '../utils/language';

interface MySummaryViewProps {
  summary: VisitSummaryData;
  onUpdateSummary: (next: VisitSummaryData) => void;
  onGrantConsent: () => void;
  onDeleteAll: () => void;
  speakingId: string | null;
  onSpeak: (id: string, text: string, lang: ResolvedLanguage) => void;
  onStopSpeaking: () => void;
}

type ListSectionKey = 'conditions' | 'medications' | 'allergies' | 'notes';

const SECTION_META: {
  key: ListSectionKey;
  title: string;
  placeholder: string;
}[] = [
  {
    key: 'conditions',
    title: 'Reported Conditions',
    placeholder: 'e.g., High BP, Type 2 Diabetes',
  },
  {
    key: 'medications',
    title: 'Current Medications',
    placeholder: 'e.g., Amlodipine 5mg',
  },
  {
    key: 'allergies',
    title: 'Allergies',
    placeholder: 'e.g., Penicillin, dust, seafood',
  },
  {
    key: 'notes',
    title: 'Notes & Questions for Doctor',
    placeholder: 'e.g., Mild fever since 2 days',
  },
];

function buildPlainTextSummary(summary: VisitSummaryData): string {
  const lines: string[] = ['Arogyavani · Doctor-Visit Summary'];
  if (summary.name.trim()) lines.push(summary.name.trim());
  const metaParts: string[] = [];
  if (summary.ageGroup.trim()) metaParts.push(summary.ageGroup.trim());
  metaParts.push(`Self-reported on ${formatSummaryDate(summary.updatedAt)}`);
  metaParts.push('Not a clinical record');
  lines.push(metaParts.join(' · '));
  lines.push('');

  for (const sec of SECTION_META) {
    const included = summary[sec.key].filter((item) => item.included);
    if (included.length > 0) {
      lines.push(sec.title);
      included.forEach((item) => lines.push(`• ${item.text}`));
      lines.push('');
    }
  }

  const includedQuestions = summary.savedQuestions.filter((q) => q.included);
  if (includedQuestions.length > 0) {
    lines.push('Saved Voice Questions');
    includedQuestions.forEach((q) => lines.push(`• ${q.question}`));
    lines.push('');
  }

  lines.push(
    'Disclaimer: All details above are patient-reported for easier clinic communication. Verify diagnoses and medicines with your doctor.'
  );
  return lines.join('\n');
}

export default function MySummaryView({
  summary,
  onUpdateSummary,
  onGrantConsent,
  onDeleteAll,
  speakingId,
  onSpeak,
  onStopSpeaking,
}: MySummaryViewProps) {
  const [drafts, setDrafts] = useState<Record<ListSectionKey, string>>({
    conditions: '',
    medications: '',
    allergies: '',
    notes: '',
  });
  const [copied, setCopied] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  if (!summary.consentGranted) {
    return (
      <section className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200/90 shadow-sm p-8 sm:p-10 text-center space-y-5">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eef6fc] text-[#0e6ba8] mx-auto">
          <ShieldCheck className="w-7 h-7" aria-hidden="true" />
        </span>
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0e6ba8]">
            Privacy-First Recall Memory
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0b2545]">
            Your permission is required before saving any history
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl mx-auto">
            Arogyavani never stores your health details on a server or without your consent.
            Enable device-only recall memory to build a printable doctor-visit summary that
            you can edit or permanently delete anytime.
          </p>
        </div>
        <button
          type="button"
          onClick={onGrantConsent}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0e6ba8] hover:bg-[#0b568a] text-white text-sm font-semibold px-6 py-3 shadow-sm transition-colors"
        >
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          <span>Turn On Device Recall Memory</span>
        </button>
      </section>
    );
  }

  const handleAddItem = (key: ListSectionKey) => {
    const text = drafts[key].trim();
    if (!text) return;
    const newItem: SummaryListItem = {
      id: `${key}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      text,
      included: true,
    };
    onUpdateSummary({
      ...summary,
      [key]: [...summary[key], newItem],
      updatedAt: new Date().toISOString(),
    });
    setDrafts((prev) => ({ ...prev, [key]: '' }));
  };

  const handleToggleItem = (key: ListSectionKey, id: string) => {
    onUpdateSummary({
      ...summary,
      [key]: summary[key].map((item) =>
        item.id === id ? { ...item, included: !item.included } : item
      ),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleRemoveItem = (key: ListSectionKey, id: string) => {
    onUpdateSummary({
      ...summary,
      [key]: summary[key].filter((item) => item.id !== id),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleToggleQuestion = (id: string) => {
    onUpdateSummary({
      ...summary,
      savedQuestions: summary.savedQuestions.map((q) =>
        q.id === id ? { ...q, included: !q.included } : q
      ),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleRemoveQuestion = (id: string) => {
    onUpdateSummary({
      ...summary,
      savedQuestions: summary.savedQuestions.filter((q) => q.id !== id),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainTextSummary(summary));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore if clipboard blocked
    }
  };

  const isSpeaking = speakingId === 'visit-summary';

  return (
    <div className="space-y-6">
      <div className="no-print bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0b2545]">
            My Doctor-Visit Summary
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Stored on this device only. Check or uncheck items to include on your printable
            clinic sheet.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              isSpeaking
                ? onStopSpeaking()
                : onSpeak('visit-summary', buildPlainTextSummary(summary), 'en')
            }
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              isSpeaking
                ? 'bg-[#0b2545] text-white'
                : 'bg-[#eef6fc] hover:bg-sky-100 text-[#0e6ba8]'
            }`}
          >
            {isSpeaking ? (
              <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{isSpeaking ? 'Stop Audio' : 'Read Aloud'}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopyText()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#0b2545] px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors"
          >
            {copied ? (
              <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4 text-slate-500" aria-hidden="true" />
            )}
            <span>{copied ? 'Copied' : 'Copy Text'}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0e6ba8] hover:bg-[#0b568a] text-white px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Print Summary</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7-col: Editable Form */}
        <div className="no-print lg:col-span-7 space-y-5">
          {/* Optional Basic Details */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0b2545]">Optional Basic Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="summary-name"
                  className="text-xs font-semibold text-slate-600"
                >
                  Name (Optional)
                </label>
                <input
                  id="summary-name"
                  type="text"
                  value={summary.name}
                  onChange={(e) =>
                    onUpdateSummary({
                      ...summary,
                      name: e.target.value,
                      updatedAt: new Date().toISOString(),
                    })
                  }
                  placeholder="e.g., Lakshmi"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#0b2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0e6ba8]/30 focus:border-[#0e6ba8]"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="summary-age"
                  className="text-xs font-semibold text-slate-600"
                >
                  Age / Age Group
                </label>
                <input
                  id="summary-age"
                  type="text"
                  value={summary.ageGroup}
                  onChange={(e) =>
                    onUpdateSummary({
                      ...summary,
                      ageGroup: e.target.value,
                      updatedAt: new Date().toISOString(),
                    })
                  }
                  placeholder="e.g., 58 years"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#0b2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0e6ba8]/30 focus:border-[#0e6ba8]"
                />
              </div>
            </div>
          </div>

          {/* Checklist Sections */}
          {SECTION_META.map((sec) => {
            const items = summary[sec.key];
            return (
              <div
                key={sec.key}
                className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-[#0b2545]">{sec.title}</h2>
                  <span className="text-xs text-slate-500">
                    Uncheck to exclude from summary
                  </span>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={drafts[sec.key]}
                    onChange={(e) =>
                      setDrafts((prev) => ({ ...prev, [sec.key]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddItem(sec.key);
                      }
                    }}
                    placeholder={sec.placeholder}
                    className="flex-1 min-w-0 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#0b2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0e6ba8]/30 focus:border-[#0e6ba8]"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddItem(sec.key)}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#0e6ba8] hover:bg-[#0b568a] text-white text-sm font-semibold px-4 py-2.5 shrink-0 transition-colors"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Add</span>
                  </button>
                </div>

                {items.length === 0 ? (
                  <p className="text-xs text-slate-400">Nothing added yet.</p>
                ) : (
                  <ul className="space-y-2">
                    {items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 rounded-xl bg-[#f5f7fb] border border-slate-200/80 px-3.5 py-2.5"
                      >
                        <label className="flex items-center gap-2.5 text-sm text-[#0b2545] cursor-pointer flex-1 min-w-0">
                          <input
                            type="checkbox"
                            checked={item.included}
                            onChange={() => handleToggleItem(sec.key, item.id)}
                            className="w-4 h-4 accent-[#0e6ba8] rounded"
                          />
                          <span className={item.included ? '' : 'line-through text-slate-400'}>
                            {item.text}
                          </span>
                        </label>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(sec.key, item.id)}
                          aria-label={`Remove ${item.text}`}
                          className="text-slate-400 hover:text-[#b91c1c] p-1 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}

          {/* Saved Voice Questions */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 space-y-3">
            <h2 className="text-lg font-bold text-[#0b2545]">
              Saved Voice Questions ({summary.savedQuestions.length})
            </h2>
            {summary.savedQuestions.length === 0 ? (
              <p className="text-xs sm:text-sm text-slate-500">
                Questions you ask Arogyavani while recall memory is enabled appear here so
                you can include them in your visit summary.
              </p>
            ) : (
              <ul className="space-y-2">
                {summary.savedQuestions.map((q) => (
                  <li
                    key={q.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-[#f5f7fb] border border-slate-200/80 px-3.5 py-2.5"
                  >
                    <label className="flex items-center gap-2.5 text-sm text-[#0b2545] cursor-pointer flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={q.included}
                        onChange={() => handleToggleQuestion(q.id)}
                        className="w-4 h-4 accent-[#0e6ba8] rounded"
                      />
                      <span className={q.included ? '' : 'line-through text-slate-400'}>
                        {q.question}
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => handleRemoveQuestion(q.id)}
                      aria-label={`Remove question ${q.question}`}
                      className="text-slate-400 hover:text-[#b91c1c] p-1 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Delete All Saved Data */}
          <div className="rounded-3xl bg-[#fef2f2] border border-red-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#991b1b]">
                Delete All Saved Data
              </h2>
              <p className="text-xs sm:text-sm text-[#991b1b]/85 mt-0.5">
                Revokes consent and permanently clears all notes and history from this
                device.
              </p>
            </div>
            {confirmingDelete ? (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#0b2545] text-xs sm:text-sm font-semibold px-4 py-2 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmingDelete(false);
                    onDeleteAll();
                  }}
                  className="rounded-xl bg-[#b91c1c] hover:bg-[#991b1b] text-white text-xs sm:text-sm font-semibold px-4 py-2 transition-colors"
                >
                  Confirm Delete
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="rounded-xl border border-red-300 bg-white hover:bg-red-50 text-[#991b1b] text-xs sm:text-sm font-semibold px-4 py-2 shrink-0 transition-colors"
              >
                Delete Everything
              </button>
            )}
          </div>
        </div>

        {/* Right 5-col: Live Printable Preview Sheet */}
        <aside className="lg:col-span-5 lg:sticky lg:top-20">
          <div className="print-summary-sheet bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-5">
            <div className="pb-4 border-b border-slate-200/80">
              <p className="text-xs font-semibold text-[#0e6ba8]">
                Arogyavani · Doctor-Visit Summary
              </p>
              <h2 className="mt-1.5 text-2xl font-bold text-[#0b2545]">
                {summary.name.trim() || 'Patient Summary'}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {summary.ageGroup.trim() ? `${summary.ageGroup.trim()} · ` : ''}
                Self-reported on {formatSummaryDate(summary.updatedAt)} · Not a clinical
                record
              </p>
            </div>

            <div className="space-y-4 text-sm">
              {SECTION_META.map((sec) => {
                const included = summary[sec.key].filter((item) => item.included);
                if (included.length === 0) return null;
                return (
                  <div key={sec.key} className="space-y-1.5">
                    <h3 className="text-xs font-bold uppercase tracking-wide text-[#0b2545]">
                      {sec.title}
                    </h3>
                    <ul className="list-disc pl-5 space-y-1 text-slate-700">
                      {included.map((item) => (
                        <li key={item.id}>{item.text}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}

              {summary.savedQuestions.some((q) => q.included) && (
                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-[#0b2545]">
                    Saved Voice Questions
                  </h3>
                  <ul className="list-disc pl-5 space-y-1 text-slate-700">
                    {summary.savedQuestions
                      .filter((q) => q.included)
                      .map((q) => (
                        <li key={q.id}>{q.question}</li>
                      ))}
                  </ul>
                </div>
              )}

              {SECTION_META.every(
                (sec) => summary[sec.key].filter((i) => i.included).length === 0
              ) &&
                !summary.savedQuestions.some((q) => q.included) && (
                  <p className="text-xs text-slate-400 italic">
                    Items you add on the left will appear here ready for printing.
                  </p>
                )}
            </div>

            <p className="pt-4 border-t border-slate-200/80 text-[11px] leading-relaxed text-slate-500">
              Disclaimer: All details above are patient-reported for easier clinic
              communication. Verify diagnoses and medicines with your doctor.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
