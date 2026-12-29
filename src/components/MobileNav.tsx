import {
  Mic,
  MapPin,
  FileText,
  CalendarHeart,
  ClipboardList,
} from 'lucide-react';
import type { AppTab } from '../types';

interface MobileNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const MOBILE_ITEMS: {
  id: AppTab;
  label: string;
  Icon: typeof Mic;
}[] = [
  { id: 'voice', label: 'Voice', Icon: Mic },
  { id: 'hospitals', label: 'Care', Icon: MapPin },
  { id: 'reports', label: 'Reports', Icon: FileText },
  { id: 'info', label: 'Info', Icon: CalendarHeart },
  { id: 'summary', label: 'Summary', Icon: ClipboardList },
];

export default function MobileNav({ activeTab, onSelectTab }: MobileNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90"
    >
      <div className="grid grid-cols-5 h-16">
        {MOBILE_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] transition-colors ${
                isActive
                  ? 'text-[#0e6ba8] font-semibold'
                  : 'text-slate-500 hover:text-[#0b2545] font-medium'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
