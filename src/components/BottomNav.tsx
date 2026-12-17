import React from 'react';
import {
  LayoutDashboard,
  Wallet,
  ShoppingBasket,
  Bell,
  Compass,
  LayoutGrid,
} from 'lucide-react';
import { Language, TRANSLATIONS } from '../utils/translations';

export type NavTab =
  | 'dashboard'
  | 'expenses'
  | 'loans'
  | 'grocery'
  | 'reminders'
  | 'choghadiya'
  | 'calendar'
  | 'bills'
  | 'medical'
  | 'notes'
  | 'reports';

interface BottomNavProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  language: Language;
  onOpenMoreMenu: () => void;
  pendingRemindersCount: number;
  pendingGroceriesCount: number;
  isPhoneFrame?: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentTab,
  onSelectTab,
  language,
  onOpenMoreMenu,
  pendingRemindersCount,
  pendingGroceriesCount,
  isPhoneFrame = false,
}) => {
  const t = TRANSLATIONS[language];

  const primaryItems = [
    {
      id: 'dashboard' as NavTab,
      label: t.dashboard,
      icon: LayoutDashboard,
      badge: 0,
      activeGrad: 'from-orange-400 to-amber-600',
      inactiveColor: 'text-orange-500',
    },
    {
      id: 'expenses' as NavTab,
      label: t.expenses,
      icon: Wallet,
      badge: 0,
      activeGrad: 'from-emerald-400 to-teal-600',
      inactiveColor: 'text-emerald-600',
    },
    {
      id: 'grocery' as NavTab,
      label: t.grocery,
      icon: ShoppingBasket,
      badge: pendingGroceriesCount,
      activeGrad: 'from-sky-400 to-blue-600',
      inactiveColor: 'text-sky-600',
    },
    {
      id: 'reminders' as NavTab,
      label: t.reminders,
      icon: Bell,
      badge: pendingRemindersCount,
      activeGrad: 'from-rose-400 to-pink-600',
      inactiveColor: 'text-rose-500',
    },
    {
      id: 'choghadiya' as NavTab,
      label: t.choghadiya,
      icon: Compass,
      badge: 0,
      activeGrad: 'from-amber-400 to-orange-600',
      inactiveColor: 'text-amber-600',
    },
  ];

  const isMoreActive = ['loans', 'calendar', 'bills', 'medical', 'notes', 'reports'].includes(currentTab);

  return (
    <nav
      className={`w-full bg-white/95 backdrop-blur-md border-t border-stone-200/90 shadow-[0_-6px_20px_-6px_rgba(0,0,0,0.1)] sticky bottom-0 z-40 safe-bottom ${
        isPhoneFrame ? 'block' : 'md:hidden block'
      }`}
    >
      <div className="flex items-center justify-around px-1 py-1.5">
        {primaryItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className="flex-1 min-w-0 min-h-[52px] flex flex-col items-center justify-center py-0.5 px-0.5 relative transition group active:scale-95"
            >
              <div
                className={`relative w-9 h-8 sm:w-10 rounded-2xl transition-all duration-200 flex items-center justify-center ${
                  isActive
                    ? `bg-gradient-to-br ${item.activeGrad} apk-icon-3d text-white -translate-y-0.5 scale-105`
                    : `${item.inactiveColor} bg-stone-100/80 group-hover:bg-stone-200/70`
                }`}
              >
                <Icon className={`w-[18px] h-[18px] ${isActive ? 'stroke-[2.3] drop-shadow-sm' : 'stroke-[1.9]'}`} />
                {item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-gradient-to-br from-rose-500 to-red-600 text-white text-[9px] font-extrabold rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center shadow-sm tabular-nums ring-2 ring-white">
                    {item.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[9.5px] sm:text-[10px] mt-1 tracking-tight transition truncate max-w-full px-0.5 ${
                  isActive
                    ? 'font-extrabold text-stone-900'
                    : 'font-semibold text-stone-500 group-hover:text-stone-800'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}

        {/* More Apps Menu button */}
        <button
          onClick={onOpenMoreMenu}
          className="flex-1 min-w-0 min-h-[52px] flex flex-col items-center justify-center py-0.5 px-0.5 relative group active:scale-95"
        >
          <div
            className={`relative w-9 h-8 sm:w-10 rounded-2xl transition-all duration-200 flex items-center justify-center ${
              isMoreActive
                ? 'bg-gradient-to-br from-violet-500 to-purple-600 apk-icon-3d text-white -translate-y-0.5 scale-105'
                : 'text-violet-600 bg-stone-100/80 group-hover:bg-stone-200/70'
            }`}
          >
            <LayoutGrid className={`w-[18px] h-[18px] ${isMoreActive ? 'stroke-[2.3] drop-shadow-sm' : 'stroke-[1.9]'}`} />
          </div>
          <span
            className={`text-[9.5px] sm:text-[10px] mt-1 tracking-tight truncate max-w-full px-0.5 ${
              isMoreActive ? 'font-extrabold text-stone-900' : 'font-semibold text-stone-500 group-hover:text-stone-800'
            }`}
          >
            {language === 'gu' ? 'વધુ' : 'More'}
          </span>
        </button>
      </div>
    </nav>
  );
};
