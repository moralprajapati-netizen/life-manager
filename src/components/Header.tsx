import React from 'react';
import { Capacitor } from '@capacitor/core';
import {
  Smartphone,
  Maximize2,
  Languages,
  Code2,
  Cloud,
  MapPin,
  Home,
} from 'lucide-react';
import { GujaratiDateInfo } from '../types';
import { Language } from '../utils/translations';
import { INDIAN_CITIES } from '../utils/choghadiya';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  gujaratiDate: GujaratiDateInfo;
  language: Language;
  onToggleLanguage: () => void;
  isPhoneFrame: boolean;
  onTogglePhoneFrame: () => void;
  selectedCityId: string;
  onSelectCityId: (id: string) => void;
  onOpenAndroidCode: () => void;
  onOpenFamilySync: () => void;
  isCloudConnected: boolean;
  onPlayChime: () => void;
  showHomeButton: boolean;
  onGoHome: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  gujaratiDate,
  language,
  onToggleLanguage,
  isPhoneFrame,
  onTogglePhoneFrame,
  selectedCityId,
  onSelectCityId,
  onOpenAndroidCode,
  onOpenFamilySync,
  isCloudConnected,
  showHomeButton,
  onGoHome,
}) => {
  const panchangText =
    language === 'gu'
      ? `વિ.સં. ${gujaratiDate.vikramSamvat} · ${gujaratiDate.gujaratiMonth} ${gujaratiDate.paksha} ${gujaratiDate.tithi}`
      : `VS ${gujaratiDate.vikramSamvat} · ${gujaratiDate.gujaratiMonthEn} ${gujaratiDate.pakshaEn} ${gujaratiDate.tithiEn}`;

  return (
    <header className="lm-header-premium relative isolate w-full overflow-hidden border-b border-teal-950/20 text-white shadow-[0_5px_20px_rgba(15,42,58,0.16)]">
      <div className="relative z-10 px-3 sm:px-5 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center space-x-2 sm:space-x-2.5 min-w-0 flex-1">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-br from-white/20 via-teal-200/20 to-teal-300/20 apk-icon-3d text-white flex items-center justify-center shrink-0 ring-1 ring-white/25 backdrop-blur-md">
            <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" aria-hidden="true">
              <rect x="4" y="5.5" width="16" height="15" rx="3" stroke="currentColor" strokeWidth="1.7" />
              <path d="M8 3.5v4M16 3.5v4M4 10h16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              <path d="m8 15 2.2 2.2L16.5 11" stroke="#f4d28a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-extrabold text-sm sm:text-base tracking-tight text-white leading-tight truncate">
              {language === 'gu' ? 'લાઇફ મેનેજર' : 'Life Manager'}
            </h1>
            <p className="hidden sm:block text-[11px] text-teal-100 font-semibold truncate">
              {panchangText}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-1.5 shrink-0">
          {showHomeButton && (
            <button
              onClick={onGoHome}
              aria-label={language === 'gu' ? 'ડેશબોર્ડ પર પાછા જાઓ' : 'Go to Dashboard'}
              title={language === 'gu' ? 'હોમ / ડેશબોર્ડ' : 'Home / Dashboard'}
              className="min-h-[36px] min-w-[36px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 apk-btn-3d text-white backdrop-blur-md transition active:scale-95"
            >
              <Home className="w-[18px] h-[18px] stroke-[2.3]" />
            </button>
          )}
          <div className="hidden sm:flex relative items-center bg-white/10 border border-white/20 apk-tile-3d rounded-xl px-2 min-h-[36px] backdrop-blur-md">
            <MapPin className="w-3.5 h-3.5 text-rose-200 shrink-0 mr-1 stroke-[2.3]" />
            <select
              value={selectedCityId}
              onChange={(e) => onSelectCityId(e.target.value)}
              aria-label={language === 'gu' ? 'શહેર પસંદ કરો' : 'Select City'}
              className="bg-transparent text-white text-xs font-bold focus:outline-none cursor-pointer max-w-[100px] truncate"
            >
              {INDIAN_CITIES.map((city) => (
                <option key={city.id} value={city.id} className="text-slate-900">
                  {language === 'gu' ? city.nameGujarati : city.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={onOpenFamilySync}
            className={`min-h-[34px] min-w-[34px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-xl text-white apk-btn-3d backdrop-blur-md ${
              isCloudConnected
                ? 'bg-gradient-to-br from-teal-500/90 to-emerald-600/90'
                : 'bg-white/10'
            }`}
            title={language === 'gu' ? 'Google ક્લાઉડ સિંક' : 'Google Cloud Sync'}
          >
            <Cloud className="w-4 h-4 stroke-[2.2] drop-shadow-sm" />
          </button>

          <PWAInstallButton language={language} variant="compact" />

          <button
            onClick={onToggleLanguage}
            className="flex items-center space-x-1 px-2 sm:px-2.5 min-h-[34px] sm:min-h-[36px] rounded-xl bg-white/15 hover:bg-white/20 apk-btn-3d text-white text-xs font-bold whitespace-nowrap backdrop-blur-md"
            title={language === 'gu' ? 'Switch to English' : 'ગુજરાતીમાં જુઓ'}
          >
            <Languages className="w-3.5 h-3.5 stroke-[2.2]" />
            <span>{language === 'gu' ? 'EN' : 'ગુજ'}</span>
          </button>

          {!Capacitor.isNativePlatform() && (
            <button
              onClick={onOpenAndroidCode}
              className="hidden sm:flex items-center space-x-1.5 px-3 min-h-[36px] rounded-xl bg-slate-950/25 hover:bg-slate-950/35 apk-btn-3d text-white text-xs font-bold whitespace-nowrap backdrop-blur-md"
              title="Android Studio Project (.ZIP)"
            >
              <Code2 className="w-3.5 h-3.5 stroke-[2.2]" />
              <span>{language === 'gu' ? 'કોડ (.ZIP)' : 'Code (.ZIP)'}</span>
            </button>
          )}

          <button
            onClick={onTogglePhoneFrame}
            className="hidden md:flex items-center justify-center min-h-[36px] min-w-[36px] rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 apk-tile-3d text-white backdrop-blur-md"
            title={isPhoneFrame ? 'Switch to Full Screen View' : 'Switch to Mobile Preview'}
          >
            {isPhoneFrame ? <Maximize2 className="w-4 h-4 stroke-[2]" /> : <Smartphone className="w-4 h-4 stroke-[2]" />}
          </button>
        </div>
      </div>

      <div className="relative z-10 sm:hidden px-3 pb-2 pt-1 flex items-center justify-between gap-2 border-t border-white/10">
        <p className="text-[11px] text-teal-50 font-bold truncate min-w-0 flex-1">
          {panchangText}
        </p>
        <div className="flex items-center bg-white/10 border border-white/20 rounded-xl px-2 py-1 shrink-0 backdrop-blur-md">
          <MapPin className="w-3 h-3 text-rose-200 shrink-0 mr-1 stroke-[2.3]" />
          <select
            value={selectedCityId}
            onChange={(e) => onSelectCityId(e.target.value)}
            aria-label={language === 'gu' ? 'શહેર પસંદ કરો' : 'Select City'}
            className="bg-transparent text-white text-[11px] font-bold focus:outline-none cursor-pointer max-w-[92px] truncate"
          >
            {INDIAN_CITIES.map((city) => (
              <option key={city.id} value={city.id} className="text-slate-900">
                {language === 'gu' ? city.nameGujarati : city.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </header>
  );
};
