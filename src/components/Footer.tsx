import { Wifi } from 'lucide-react';
import type { AppTab, InfoSubTab } from '../types';

interface FooterProps {
  lowDataMode: boolean;
  onToggleLowDataMode: () => void;
  onNavigate: (tab: AppTab, subTab?: InfoSubTab) => void;
}

export default function Footer({
  lowDataMode,
  onToggleLowDataMode,
  onNavigate,
}: FooterProps) {
  return (
    <footer className="hidden md:block bg-white border-t border-slate-200/90 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="rounded-2xl bg-[#0b2545] text-white px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-sm sm:text-base font-medium leading-relaxed text-slate-50">
            “Healthcare information should be accessible to everyone, regardless of where they live or how they use technology.”
          </p>
          <button
            type="button"
            onClick={onToggleLowDataMode}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-medium shrink-0 transition-colors border ${
              lowDataMode
                ? 'bg-[#0e6ba8] border-sky-300/40 text-white hover:bg-[#0b568a]'
                : 'bg-white/10 border-white/15 text-slate-100 hover:bg-white/20'
            }`}
          >
            <Wifi className="w-4 h-4" aria-hidden="true" />
            <span>Low-Data Mode: {lowDataMode ? 'On' : 'Off'}</span>
          </button>
        </div>

        <div className="pt-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            Arogyavani · Not a replacement for a doctor · No diagnosis or prescribing · For emergencies call{' '}
            <a href="tel:108" className="font-semibold text-[#b91c1c] hover:underline tabular-nums">
              108
            </a>{' '}
            or{' '}
            <a href="tel:104" className="font-semibold text-[#0b2545] hover:underline tabular-nums">
              104
            </a>
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('info', 'helplines')}
              className="hover:text-[#0b2545] transition-colors"
            >
              Helplines
            </button>
            <button
              type="button"
              onClick={() => onNavigate('info', 'schemes')}
              className="hover:text-[#0b2545] transition-colors"
            >
              Free Schemes
            </button>
            <button
              type="button"
              onClick={() => onNavigate('info', 'medicines')}
              className="hover:text-[#0b2545] transition-colors"
            >
              Medicines
            </button>
            <button
              type="button"
              onClick={() => onNavigate('summary')}
              className="hover:text-[#0b2545] transition-colors"
            >
              Privacy &amp; Summary
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
