import React from 'react';
import { Capacitor } from '@capacitor/core';
import {
  CalendarDays,
  Receipt,
  HeartPulse,
  CheckSquare,
  BarChart3,
  Code2,
  X,
  ChevronRight,
  Sparkles,
  Landmark,
  Cloud,
  Settings,
  Calculator,
} from 'lucide-react';
import { NavTab } from './BottomNav';
import { Language, TRANSLATIONS } from '../utils/translations';
import { AppVersionStatusCard, PWAInstallButton } from './PWAInstallButton';

interface MoreMenuModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTab: (tab: NavTab) => void;
  language: Language;
  isCloudConnected: boolean;
  onOpenFamilySync: () => void;
  onOpenAndroidCode: () => void;
  onOpenSettings: () => void;
}

export const MoreMenuModal: React.FC<MoreMenuModalProps> = ({
  isOpen,
  onClose,
  onSelectTab,
  language,
  isCloudConnected,
  onOpenFamilySync,
  onOpenAndroidCode,
  onOpenSettings,
}) => {
  if (!isOpen) return null;
  const t = TRANSLATIONS[language];

  const menuSections = [
    {
      tab: 'calculator' as NavTab,
      title: language === 'gu' ? 'કેલ્ક્યુલેટર' : 'Calculator',
      subtitle: language === 'gu' ? 'ઝડપી સામાન્ય ગણતરી અને ટકાવારી' : 'Quick arithmetic and percentage calculations',
      icon: Calculator,
      iconColor: 'bg-gradient-to-br from-slate-700 to-teal-700 text-white',
    },
    {
      tab: 'loans' as NavTab,
      title: language === 'gu' ? 'લોન અને EMI ટ્રેકર' : 'Loans & EMI Tracker',
      subtitle: language === 'gu' ? 'હોમ લોન, કાર લોન, વ્યાજ દર અને માસિક EMI હપ્તા' : 'Home/Car loans, EMI due days & progress',
      icon: Landmark,
      iconColor: 'bg-gradient-to-br from-indigo-500 to-blue-600 text-white',
    },
    {
      tab: 'reports' as NavTab,
      title: language === 'gu' ? 'માસિક બજેટ અને અહેવાલ' : 'Monthly Budgets & Reports',
      subtitle: language === 'gu' ? 'કેટેગરી મુજબ બજેટ મર્યાદા અને આવક-ખર્ચ વિશ્લેષણ' : 'Category budget limits, savings & breakdown',
      icon: BarChart3,
      iconColor: 'bg-gradient-to-br from-amber-400 to-orange-600 text-white',
    },
    {
      tab: 'bills' as NavTab,
      title: language === 'gu' ? 'બિલ અને વીમા મેનેજર' : 'Bills & Insurance Policies',
      subtitle: language === 'gu' ? 'લાઇટ બિલ, ગેસ બિલ, LIC, મેડિક્લેમ અને વાહન વીમો' : 'Electricity, Gas, LIC, Mediclaim & Motor covers',
      icon: Receipt,
      iconColor: 'bg-gradient-to-br from-sky-400 to-blue-600 text-white',
    },
    {
      tab: 'calendar' as NavTab,
      title: language === 'gu' ? 'ગુજરાતી પંચાંગ અને તહેવારો' : 'Gujarati Panchang & Festivals',
      subtitle: language === 'gu' ? 'વિક્રમ સંવત, તિથિ, પક્ષ, વ્રત અને હિન્દુ પર્વો' : 'Vikram Samvat, Tithi, Paksha & Hindu Vrats',
      icon: CalendarDays,
      iconColor: 'bg-gradient-to-br from-orange-400 to-rose-600 text-white',
    },
    {
      tab: 'medical' as NavTab,
      title: language === 'gu' ? 'દવાઓ અને સ્વાસ્થ્ય ડાયરી' : 'Medicine & Health Tracker',
      subtitle: language === 'gu' ? 'સવાર-સાંજ દવા શેડ્યૂલ અને ડોક્ટર વિઝિટ ડાયરી' : 'Dosage timings, doctor visits & reminders',
      icon: HeartPulse,
      iconColor: 'bg-gradient-to-br from-emerald-400 to-teal-600 text-white',
    },
    {
      tab: 'notes' as NavTab,
      title: language === 'gu' ? 'નોંધ અને દૈનિક કાર્યો' : 'Notes & To-Do Checklist',
      subtitle: language === 'gu' ? 'દૈનિક ઘરકામ, ખરીદી પ્લાન અને અગત્યની યાદી' : 'Quick notes, household tasks & ideas',
      icon: CheckSquare,
      iconColor: 'bg-gradient-to-br from-teal-400 to-cyan-600 text-white',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in">
      <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[calc(100dvh-env(safe-area-inset-top,0px))] flex flex-col safe-bottom">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-stone-800 flex items-center justify-between bg-stone-900 text-white">
          <div className="flex items-center space-x-2.5">
            <span className="p-2 rounded-xl bg-white/10 text-amber-400">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-bold text-white text-base">
                {language === 'gu' ? 'તમામ મોડ્યુલ્સ અને સેવાઓ' : 'All Modules & Services'}
              </h2>
              <p className="text-xs text-stone-400">
                {language === 'gu' ? 'લાઇફ મેનેજર યુનિફાઇડ સ્યુટ' : 'Life Manager Unified Suite'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-stone-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List of Modules */}
        <div className="p-4 space-y-2 flex-1 min-h-0 overflow-y-auto">
          <button
            onClick={() => { onClose(); onOpenSettings(); }}
            className="apk-tile-3d w-full flex items-center justify-between p-3 rounded-2xl bg-violet-50 hover:bg-violet-100 border border-violet-200 transition text-left"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white"><Settings className="w-5 h-5"/></div>
              <div><h3 className="text-sm font-bold text-violet-950">{language === 'gu' ? 'પ્રોફાઇલ અને સેટિંગ્સ' : 'Profile & Settings'}</h3><p className="text-xs text-violet-700">{language === 'gu' ? 'એકાઉન્ટ, ભાષા, શહેર અને ડેટા પસંદગીઓ' : 'Account, language, city and data preferences'}</p></div>
            </div>
            <ChevronRight className="w-4 h-4 text-violet-600"/>
          </button>

          {/* Family & Cloud Sync Entry */}
          <button
            onClick={() => {
              onClose();
              onOpenFamilySync();
            }}
            className="apk-tile-3d w-full flex items-center justify-between p-3 rounded-2xl bg-emerald-50/80 hover:bg-emerald-100/70 border border-emerald-200 transition text-left group"
          >
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 apk-icon-3d text-white">
                <Cloud className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-emerald-950">{t.cloudSync}</h3>
                <p className="text-xs text-emerald-700 line-clamp-1">
                  {isCloudConnected
                    ? language === 'gu'
                      ? 'Google ક્લાઉડ સિંક ચાલુ છે'
                      : 'Google Cloud Sync Active'
                    : language === 'gu'
                      ? 'Google એકાઉન્ટ વડે ક્લાઉડ બેકઅપ'
                      : 'Google Cloud backup & sync'}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-emerald-600" />
          </button>

          {menuSections.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.tab}
                onClick={() => {
                  onSelectTab(item.tab);
                  onClose();
                }}
                className="apk-tile-3d w-full flex items-center justify-between p-3 rounded-2xl bg-white hover:bg-orange-50/60 border border-stone-200/80 transition text-left group"
              >
                <div className="flex items-center space-x-3">
                  <div className={`p-2.5 rounded-xl apk-icon-3d ${item.iconColor}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-gray-800 group-hover:text-orange-700 transition">
                      {item.title}
                    </h3>
                    <p className="text-xs text-gray-500 line-clamp-1">{item.subtitle}</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-orange-600 transition" />
              </button>
            );
          })}

          {/* Quick Android Install & Auto-Update APK Source Export */}
          <div className="pt-2 border-t border-gray-100 mt-3 space-y-2">
            <AppVersionStatusCard language={language} />

            <PWAInstallButton language={language} variant="full" />

            {!Capacitor.isNativePlatform() && (
            <button
              onClick={() => {
                onClose();
                onOpenAndroidCode();
              }}
              className="apk-btn-3d w-full flex items-center justify-between p-3 rounded-2xl bg-gradient-to-b from-amber-500 to-orange-600 text-white font-semibold text-sm"
            >
              <div className="flex items-center space-x-2.5">
                <span className="p-1.5 rounded-xl bg-white/20">
                  <Code2 className="w-5 h-5 text-white" />
                </span>
                <div className="text-left">
                  <div className="text-sm font-bold">
                    {language === 'gu' ? 'Auto-Update Android APK (.ZIP)' : 'Auto-Update Android APK (.ZIP)'}
                  </div>
                  <div className="text-[11px] text-amber-100">
                    {language === 'gu'
                      ? 'Kotlin + ગુજરાતી માસ કેલેન્ડર + Auto-Update'
                      : 'Kotlin + Gujarati Maas Calendar + Auto-Update'}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-white/90" />
            </button>
            )}


          </div>
        </div>
      </div>
    </div>
  );
};
