import React from 'react';
import { Capacitor } from '@capacitor/core';
import {
  Smartphone,
  Maximize2,
  Languages,
  Code2,
  Cloud,
  MapPin,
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
}) => {
  const panchangText =
    language === 'gu'
      ? `વિ.સં. ${gujaratiDate.vikramSamvat} · ${gujaratiDate.gujaratiMonth} ${gujaratiDate.paksha} ${gujaratiDate.tithi}`
      : `VS ${gujaratiDate.vikramSamvat} · ${gujaratiDate.gujaratiMonthEn} ${gujaratiDate.pakshaEn} ${gujaratiDate.tithiEn}`;

  return (
    <header className="bg-white/95 backdrop-blur-xl border-b border-slate-200/90 text-slate-900 w-full shadow-[0_3px_14px_rgba(15,42,58,0.045)]">
      <div className="px-3 sm:px-5 py-2 flex items-center justify-between gap-2">
        {/* Vibrant 3D Android APK Launcher Brand Icon & Title */}
        <div className="flex items-center space-x-2 sm:space-x-2.5 min-w-0 flex-1">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-br from-slate-800 via-teal-800 to-teal-600 apk-icon-3d text-white flex items-center justify-center shrink-0">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-5 h-5 drop-shadow-sm"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" strokeOpacity="0.4" />
              <path
                d="M12 3.5V5.5M12 18.5V20.5M3.5 12H5.5M18.5 12H20.5M6 6L7.4 7.4M16.6 16.6L18 18M18 6L16.6 7.4M7.4 16.6L6 18"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx="12" cy="12" r="4.3" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.9" />
              <path
                d="M12.6 9.3a2.9 2.9 0 0 0 0 5.4 2.7 2.7 0 0 1 0-5.4Z"
                fill="currentColor"
              />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-extrabold text-sm sm:text-base tracking-tight text-slate-900 leading-tight truncate">
              {language === 'gu' ? 'લાઇફ મેનેજર' : 'Life Manager'}
            </h1>
            <p className="hidden sm:block text-[11px] text-teal-700 font-semibold truncate">
              {panchangText}
            </p>
          </div>
        </div>

        {/* Colorful 3D Tactile Header Buttons (fits cleanly on 320px+ mobile) */}
        <div className="flex items-center space-x-1.5 shrink-0">
          <div className="hidden sm:flex relative items-center bg-gradient-to-b from-white to-stone-100 border border-stone-200 apk-tile-3d rounded-xl px-2 min-h-[36px]">
            <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mr-1 stroke-[2.3]" />
            <select
              value={selectedCityId}
              onChange={(e) => onSelectCityId(e.target.value)}
              aria-label={language === 'gu' ? 'શહેર પસંદ કરો' : 'Select City'}
              className="bg-transparent text-stone-800 text-xs font-bold focus:outline-none cursor-pointer max-w-[100px] truncate"
            >
              {INDIAN_CITIES.map((city) => (
                <option key={city.id} value={city.id}>
                  {language === 'gu' ? city.nameGujarati : city.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={onOpenFamilySync}
            className={`min-h-[34px] min-w-[34px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-xl text-white apk-btn-3d ${
              isCloudConnected
                ? 'bg-gradient-to-br from-teal-600 to-emerald-600'
                : 'bg-gradient-to-br from-slate-700 to-slate-900'
            }`}
            title={language === 'gu' ? 'Google ક્લાઉડ સિંક' : 'Google Cloud Sync'}
          >
            <Cloud className="w-4 h-4 stroke-[2.2] drop-shadow-sm" />
          </button>

          <PWAInstallButton language={language} variant="compact" />

          <button
            onClick={onToggleLanguage}
            className="flex items-center space-x-1 px-2 sm:px-2.5 min-h-[34px] sm:min-h-[36px] rounded-xl bg-gradient-to-br from-teal-700 to-cyan-700 apk-btn-3d text-white text-xs font-bold whitespace-nowrap"
            title={language === 'gu' ? 'Switch to English' : 'ગુજરાતીમાં જુઓ'}
          >
            <Languages className="w-3.5 h-3.5 stroke-[2.2]" />
            <span>{language === 'gu' ? 'EN' : 'ગુજ'}</span>
          </button>

          {!Capacitor.isNativePlatform() && (
          <button
            onClick={onOpenAndroidCode}
            className="hidden sm:flex items-center space-x-1.5 px-3 min-h-[36px] rounded-xl bg-gradient-to-br from-slate-800 to-teal-700 apk-btn-3d text-white text-xs font-bold whitespace-nowrap"
            title="Android Studio Project (.ZIP)"
          >
            <Code2 className="w-3.5 h-3.5 stroke-[2.2]" />
            <span>{language === 'gu' ? 'કોડ (.ZIP)' : 'Code (.ZIP)'}</span>
          </button>
          )}

          <button
            onClick={onTogglePhoneFrame}
            className="hidden md:flex items-center justify-center min-h-[36px] min-w-[36px] rounded-xl bg-gradient-to-b from-white to-stone-100 border border-stone-200 apk-tile-3d text-stone-700"
            title={isPhoneFrame ? 'Switch to Full Screen View' : 'Switch to Mobile Preview'}
          >
            {isPhoneFrame ? <Maximize2 className="w-4 h-4 stroke-[2]" /> : <Smartphone className="w-4 h-4 stroke-[2]" />}
          </button>
        </div>
      </div>

      {/* Dedicated Mobile Row 2: Full readable Gujarati Panchang + City Picker (never clipped on narrow screens) */}
      <div className="sm:hidden px-3 pb-2 pt-0.5 flex items-center justify-between gap-2 border-t border-stone-100">
        <p className="text-[11px] text-teal-800 font-bold truncate min-w-0 flex-1">
          {panchangText}
        </p>
        <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 shrink-0">
          <MapPin className="w-3 h-3 text-rose-500 shrink-0 mr-1 stroke-[2.3]" />
          <select
            value={selectedCityId}
            onChange={(e) => onSelectCityId(e.target.value)}
            aria-label={language === 'gu' ? 'શહેર પસંદ કરો' : 'Select City'}
            className="bg-transparent text-slate-700 text-[11px] font-bold focus:outline-none cursor-pointer max-w-[92px] truncate"
          >
            {INDIAN_CITIES.map((city) => (
              <option key={city.id} value={city.id}>
                {language === 'gu' ? city.nameGujarati : city.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </header>
  );
};
