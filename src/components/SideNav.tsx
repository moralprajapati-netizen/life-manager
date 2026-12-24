import React from 'react';
import { Capacitor } from '@capacitor/core';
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
  Cloud,
  Code2,
  Calculator,
} from 'lucide-react';
import { NavTab } from './BottomNav';
import { Language, TRANSLATIONS } from '../utils/translations';
import { PWAInstallButton } from './PWAInstallButton';

interface SideNavProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  language: Language;
  pendingRemindersCount: number;
  pendingGroceriesCount: number;
  isCloudConnected: boolean;
  onOpenFamilySync: () => void;
  onOpenAndroidCode: () => void;
}

export const SideNav: React.FC<SideNavProps> = ({
  currentTab,
  onSelectTab,
  language,
  pendingRemindersCount,
  pendingGroceriesCount,
  isCloudConnected,
  onOpenFamilySync,
  onOpenAndroidCode,
}) => {
  const t = TRANSLATIONS[language];

  const groups: {
    heading: string;
    items: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[];
  }[] = [
    {
      heading: language === 'gu' ? 'દૈનિક મેનેજર' : 'Daily Overview',
      items: [
        { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
        { id: 'expenses', label: t.expenses, icon: Wallet },
        { id: 'grocery', label: t.grocery, icon: ShoppingBasket, badge: pendingGroceriesCount },
        { id: 'reminders', label: t.reminders, icon: Bell, badge: pendingRemindersCount },
      ],
    },
    {
      heading: language === 'gu' ? 'પંચાંગ અને મુહૂર્ત' : 'Panchang & Time',
      items: [
        { id: 'choghadiya', label: t.choghadiya, icon: Compass },
        { id: 'calendar', label: language === 'gu' ? 'ગુજરાતી પંચાંગ' : 'Gujarati Calendar', icon: CalendarDays },
      ],
    },
    {
      heading: language === 'gu' ? 'ફાઇનાન્સ અને રેકોર્ડ્સ' : 'Finance & Records',
      items: [
        { id: 'loans', label: t.loans, icon: Landmark },
        { id: 'bills', label: language === 'gu' ? 'બિલ અને વીમો' : 'Bills & Insurance', icon: Receipt },
        { id: 'medical', label: language === 'gu' ? 'દવા અને સ્વાસ્થ્ય' : 'Medical & Health', icon: HeartPulse },
        { id: 'notes', label: language === 'gu' ? 'નોંધ અને કાર્યો' : 'Notes & Tasks', icon: CheckSquare },
        { id: 'reports', label: language === 'gu' ? 'બજેટ અને અહેવાલ' : 'Budgets & Reports', icon: BarChart3 },
        { id: 'calculator', label: language === 'gu' ? 'કેલ્ક્યુલેટર' : 'Calculator', icon: Calculator },
      ],
    },
  ];

  return (
    <aside className="hidden md:flex flex-col w-60 shrink-0 border-r border-slate-200/90 bg-white sticky top-[61px] h-[calc(100vh-61px)] overflow-y-auto scrollbar-none p-3 justify-between">
      <div className="space-y-5">
        {groups.map((group) => (
          <div key={group.heading} className="space-y-1">
            <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-stone-400">
              {group.heading}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                    isActive
                      ? 'bg-gradient-to-r from-slate-800 to-teal-800 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center space-x-2.5 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-teal-200 stroke-[2.2]' : 'stroke-[1.8]'}`} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md tabular-nums ${
                        isActive ? 'bg-orange-500 text-white' : 'bg-rose-50 text-rose-600'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className="pt-4 mt-4 border-t border-slate-200/90 space-y-1.5">
        <button
          onClick={onOpenFamilySync}
          className={`w-full flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
            isCloudConnected
              ? 'bg-teal-50 text-teal-800 hover:bg-teal-100'
              : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Cloud className="w-4 h-4 shrink-0" />
          <span className="truncate">
            {isCloudConnected
              ? language === 'gu'
                ? 'ક્લાઉડ સિંક ચાલુ'
                : 'Cloud Sync Active'
              : language === 'gu'
                ? 'Google ક્લાઉડ સિંક'
                : 'Google Cloud Sync'}
          </span>
        </button>

        <PWAInstallButton language={language} variant="full" />

        {!Capacitor.isNativePlatform() && (
        <button
          onClick={onOpenAndroidCode}
          className="w-full flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold bg-teal-50 text-teal-800 hover:bg-teal-100 transition"
        >
          <Code2 className="w-4 h-4 shrink-0" />
          <span className="truncate">
            {language === 'gu' ? 'એન્ડ્રોઇડ કોડ (.ZIP)' : 'Android Code (.ZIP)'}
          </span>
        </button>
        )}
      </div>
    </aside>
  );
};
