import React, { useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  Wallet,
  ShoppingBasket,
  Bell,
  Compass,
  CalendarDays,
  Landmark,
  Receipt,
  HeartPulse,
  CheckSquare,
  BarChart3,
  Calculator,
} from 'lucide-react';
import { NavTab } from './BottomNav';
import { Language, TRANSLATIONS } from '../utils/translations';

interface QuickModuleBarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  language: Language;
  isPhoneFrame: boolean;
}

export const QuickModuleBar: React.FC<QuickModuleBarProps> = ({
  currentTab,
  onSelectTab,
  language,
  isPhoneFrame,
}) => {
  const t = TRANSLATIONS[language];
  const activeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [currentTab]);

  const items: {
    id: NavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    grad: string;
    tint: string;
  }[] = [
    { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard, grad: 'from-orange-500 to-amber-600', tint: 'text-orange-500' },
    { id: 'expenses', label: t.expenses, icon: Wallet, grad: 'from-emerald-500 to-teal-600', tint: 'text-emerald-600' },
    { id: 'choghadiya', label: t.choghadiya, icon: Compass, grad: 'from-amber-500 to-orange-600', tint: 'text-amber-600' },
    { id: 'calendar', label: language === 'gu' ? 'પંચાંગ' : 'Calendar', icon: CalendarDays, grad: 'from-rose-500 to-orange-600', tint: 'text-rose-500' },
    { id: 'loans', label: t.loans, icon: Landmark, grad: 'from-indigo-500 to-violet-600', tint: 'text-indigo-600' },
    { id: 'grocery', label: t.grocery, icon: ShoppingBasket, grad: 'from-sky-500 to-blue-600', tint: 'text-sky-600' },
    { id: 'reminders', label: t.reminders, icon: Bell, grad: 'from-pink-500 to-rose-600', tint: 'text-pink-500' },
    { id: 'bills', label: language === 'gu' ? 'બિલ-વીમો' : 'Bills', icon: Receipt, grad: 'from-cyan-500 to-blue-600', tint: 'text-cyan-600' },
    { id: 'medical', label: language === 'gu' ? 'દવાઓ' : 'Medical', icon: HeartPulse, grad: 'from-teal-500 to-emerald-600', tint: 'text-teal-600' },
    { id: 'notes', label: language === 'gu' ? 'નોંધ' : 'Notes', icon: CheckSquare, grad: 'from-violet-500 to-purple-600', tint: 'text-violet-600' },
    { id: 'reports', label: language === 'gu' ? 'અહેવાલ' : 'Reports', icon: BarChart3, grad: 'from-fuchsia-500 to-purple-600', tint: 'text-fuchsia-600' },
    { id: 'calculator', label: language === 'gu' ? 'કેલ્ક્યુલેટર' : 'Calculator', icon: Calculator, grad: 'from-slate-700 to-teal-700', tint: 'text-teal-700' },
  ];

  return (
    <div
      className={`bg-stone-50/95 backdrop-blur-sm border-b border-stone-200/80 px-3 py-2 items-center gap-2 overflow-x-auto scrollbar-none w-full ${
        isPhoneFrame ? 'flex' : 'md:hidden flex'
      }`}
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active = currentTab === item.id;
        return (
          <button
            key={item.id}
            ref={active ? activeRef : undefined}
            onClick={() => onSelectTab(item.id)}
            className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition ${
              active
                ? `bg-gradient-to-r ${item.grad} apk-btn-3d text-white`
                : 'bg-white border border-stone-200/90 apk-tile-3d text-stone-700'
            }`}
          >
            <Icon className={`w-3.5 h-3.5 ${active ? 'text-white stroke-[2.2]' : `${item.tint} stroke-[2]`}`} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};
