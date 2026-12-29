import { useRef, useState } from 'react';
import {
  Upload,
  FileText,
  Volume2,
  Square,
  Loader2,
  ShieldAlert,
  HelpCircle,
} from 'lucide-react';
import reportReviewImg from '../assets/images/report_review_care.jpg';
import { SAMPLE_BLOOD_REPORT } from '../data/sampleReport';
import type { ReportAnalysis, ResolvedLanguage } from '../types';
import { analyzeReport } from '../utils/api';

interface ReportsViewProps {
  lowDataMode: boolean;
  speakingId: string | null;
  onSpeak: (id: string, text: string, lang: ResolvedLanguage) => void;
  onStopSpeaking: () => void;
}

const REPORT_LANGUAGES: { id: ResolvedLanguage; label: string }[] = [
  { id: 'te', label: 'తెలుగు' },
  { id: 'tenglish', label: 'Tenglish' },
  { id: 'en', label: 'English' },
];

const STATUS_BADGE_MAP: Record<
  'normal' | 'high' | 'low',
  { label: string; className: string }
> = {
  normal: {
    label: 'Within range',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  high: {
    label: 'Above range',
    className: 'bg-red-50 text-[#991b1b] border-red-200',
  },
  low: {
    label: 'Below range',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
  },
};

export default function ReportsView({
  lowDataMode,
  speakingId,
  onSpeak,
  onStopSpeaking,
}: ReportsViewProps) {
  const [reportLang, setReportLang] = useState<ResolvedLanguage>('en');
  const [analysis, setAnalysis] = useState<ReportAnalysis | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [usingSample, setUsingSample] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const runAnalysis = async (opts: {
    file?: File | null;
    sample?: boolean;
    language: ResolvedLanguage;
  }) => {
    setError(null);
    setIsAnalyzing(true);
    try {
      const result = await analyzeReport({
        file: opts.file || undefined,
        useSample: opts.sample,
        language: opts.language,
      });
      setAnalysis(result);
    } catch (err) {
      if (opts.sample) {
        setAnalysis(SAMPLE_BLOOD_REPORT[opts.language]);
      } else {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to analyze this report right now. Please try again.'
        );
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setError('File is larger than 10 MB. Please choose a smaller photo or PDF.');
      return;
    }
    setSelectedFile(file);
    setUsingSample(false);
    void runAnalysis({ file, sample: false, language: reportLang });
  };

  const handleTrySample = () => {
    setSelectedFile(null);
    setUsingSample(true);
    void runAnalysis({ sample: true, language: reportLang });
  };

  const handleLanguageSwitch = (lang: ResolvedLanguage) => {
    setReportLang(lang);
    // Live re-translation if a report is already loaded
    if (analysis) {
      if (usingSample) {
        void runAnalysis({ sample: true, language: lang });
      } else if (selectedFile) {
        void runAnalysis({ file: selectedFile, sample: false, language: lang });
      }
    }
  };

  const isSpeaking = speakingId === 'report-summary';

  return (
    <div className="space-y-6">
      {/* Top 12-Col Upload Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 flex flex-col gap-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0e6ba8]">
              Plain-Language Lab Report &amp; Prescription Helper
            </p>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#0b2545]">
              Upload your medical report
            </h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Get a calm, plain-language breakdown of printed blood test values, ranges,
              and helpful questions for your doctor — available in Telugu, Tenglish, or
              English.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 mr-1">
              Explanation Language
            </span>
            <div className="inline-flex p-1 rounded-xl bg-slate-100 gap-1">
              {REPORT_LANGUAGES.map((lang) => {
                const active = reportLang === lang.id;
                return (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => handleLanguageSwitch(lang.id)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-all ${
                      active
                        ? 'bg-white text-[#0b2545] shadow-sm font-semibold'
                        : 'text-slate-600 hover:text-[#0b2545]'
                    }`}
                  >
                    {lang.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-[#f5f7fb] p-6 sm:p-8 flex flex-col items-center justify-center text-center gap-4 flex-1">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eef6fc] text-[#0e6ba8]">
              <FileText className="w-6 h-6" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm sm:text-base font-semibold text-[#0b2545]">
                Choose a report photo or PDF (up to 10 MB)
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {selectedFile
                  ? `Selected: ${selectedFile.name}`
                  : 'JPG, PNG, WebP, or PDF lab sheets supported'}
              </p>
            </div>

            <input
              ref={fileInputRef}
              id="medical-report-input"
              type="file"
              accept="image/*,application/pdf"
              onChange={handleFileChange}
              className="sr-only"
            />

            <div className="flex flex-wrap items-center justify-center gap-3">
              <label
                htmlFor="medical-report-input"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0e6ba8] hover:bg-[#0b568a] text-white text-sm font-semibold px-4 py-2.5 cursor-pointer transition-colors"
              >
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>Upload Report Photo / PDF</span>
              </label>
              <button
                type="button"
                onClick={handleTrySample}
                disabled={isAnalyzing}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#0b2545] text-sm font-semibold px-4 py-2.5 transition-colors disabled:opacity-60"
              >
                <span>Try Sample Blood Report</span>
              </button>
            </div>

            {isAnalyzing && (
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#0e6ba8]">
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Reading report values and preparing plain-language explanation…</span>
              </div>
            )}

            {error && (
              <p className="text-xs text-[#991b1b] bg-red-50 border border-red-200 rounded-xl px-4 py-2">
                {error}
              </p>
            )}
          </div>
        </div>

        {/* Right 5-col: Photo & Helper Card */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden flex flex-col">
          {!lowDataMode && (
            <img
              src={reportReviewImg}
              alt="Printed laboratory medical report beside reading glasses and a smartphone on a bright clinic desk"
              referrerPolicy="no-referrer"
              className="w-full h-56 lg:h-64 object-cover"
            />
          )}
          <div className="p-6 sm:p-8 space-y-3 flex-1 flex flex-col justify-center">
            <h2 className="text-lg sm:text-xl font-bold text-[#0b2545]">
              Why this helps &amp; what it uses
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Printed lab sheets use medical terms and ranges that are hard for families to
              read. This tool extracts each value, marks whether it is within the printed
              range, and turns it into calm everyday language you can also listen to.
            </p>
            <p className="text-xs leading-relaxed text-slate-500 pt-2 border-t border-slate-100">
              Never change prescribed medication based on an automated explanation. Always
              confirm results with a qualified doctor.
            </p>
          </div>
        </div>
      </section>

      {/* Analyzed Report Results */}
      {analysis && (
        <section className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-200/80">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-bold text-[#0b2545]">
                  {analysis.documentType}
                </h2>
                {usingSample && (
                  <span className="rounded-lg bg-[#eef6fc] text-[#0e6ba8] px-2.5 py-0.5 text-xs font-semibold">
                    Sample Report
                  </span>
                )}
              </div>
              <p className="text-sm sm:text-base leading-relaxed text-slate-700 max-w-3xl">
                {analysis.summary}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                isSpeaking
                  ? onStopSpeaking()
                  : onSpeak(
                      'report-summary',
                      analysis.spokenSummary || analysis.summary,
                      reportLang
                    )
              }
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shrink-0 transition-colors ${
                isSpeaking
                  ? 'bg-[#0b2545] text-white'
                  : 'bg-[#eef6fc] hover:bg-sky-100 text-[#0e6ba8]'
              }`}
            >
              {isSpeaking ? (
                <Square className="w-4 h-4 fill-current" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{isSpeaking ? 'Stop audio' : 'Listen to summary'}</span>
            </button>
          </div>

          {analysis.urgentWarning && (
            <div className="rounded-2xl bg-[#fef2f2] border border-red-200 p-4 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-[#b91c1c] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#991b1b]">{analysis.urgentWarning}</p>
            </div>
          )}

          <div className="overflow-x-auto rounded-2xl border border-slate-200/90">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead className="bg-[#f5f7fb] text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">Test</th>
                  <th className="py-3.5 px-4 font-semibold">Your Value</th>
                  <th className="py-3.5 px-4 font-semibold">Reference</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold">Plain Meaning</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 text-sm">
                {analysis.findings.map((finding) => {
                  const badge = STATUS_BADGE_MAP[finding.status];
                  return (
                    <tr key={finding.testName} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 font-semibold text-[#0b2545]">
                        {finding.testName}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-[#0b2545] tabular-nums whitespace-nowrap">
                        {finding.observedValue}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {finding.referenceRange}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-semibold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 leading-relaxed">
                        {finding.plainExplanation}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl bg-[#eef6fc] border border-sky-200/80 p-5 space-y-2.5">
            <h3 className="text-base font-bold text-[#0b2545] flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-[#0e6ba8]" aria-hidden="true" />
              <span>Helpful Questions to Ask Your Doctor</span>
            </h3>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#0b2545]">
              {analysis.questionsForDoctor.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-slate-500">{analysis.disclaimer}</p>
        </section>
      )}
    </div>
  );
}
