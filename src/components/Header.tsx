import { PhoneCall } from 'lucide-react';
import type { AppTab } from '../types';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'voice', label: 'Voice' },
  { id: 'hospitals', label: 'Hospitals' },
  { id: 'reports', label: 'Reports' },
  { id: 'info', label: 'Health Info' },
  { id: 'summary', label: 'My Summary' },
];

export default function Header({ activeTab, onSelectTab }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onSelectTab('voice')}
          className="text-xl font-bold tracking-tight text-[#0b2545] hover:text-[#0e6ba8] transition-colors shrink-0"
        >
          Arogyavani
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 lg:gap-2 h-full"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`h-full px-3 lg:px-4 text-sm transition-colors border-b-2 flex items-center ${
                  isActive
                    ? 'border-[#0e6ba8] text-[#0b2545] font-semibold'
                    : 'border-transparent text-slate-600 hover:text-[#0b2545] font-medium'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <a
          href="tel:108"
          className="inline-flex items-center gap-2 rounded-xl bg-[#b91c1c] hover:bg-[#991b1b] text-white text-sm font-semibold px-3.5 sm:px-4 py-2 shadow-sm transition-colors shrink-0"
        >
          <PhoneCall className="w-4 h-4" aria-hidden="true" />
          <span>Emergency 108</span>
        </a>
      </div>
    </header>
  );
}
