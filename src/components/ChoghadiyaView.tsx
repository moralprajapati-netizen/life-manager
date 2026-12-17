import React, { useState, useEffect } from 'react';
import { SunMedium, MoonStar, Clock, MapPin, Compass, Sunrise, Sunset } from 'lucide-react';
import { Language, TRANSLATIONS } from '../utils/translations';
import {
  getChoghadiyaForDate,
  getCurrentChoghadiya,
  getIstDateKey,
  INDIAN_CITIES,
  parseDateKeyToIstNoon,
} from '../utils/choghadiya';

interface ChoghadiyaViewProps {
  language: Language;
  selectedCityId: string;
  onSelectCityId: (id: string) => void;
}

export const ChoghadiyaView: React.FC<ChoghadiyaViewProps> = ({
  language,
  selectedCityId,
  onSelectCityId,
}) => {
  const t = TRANSLATIONS[language];
  const city = INDIAN_CITIES.find((c) => c.id === selectedCityId) || INDIAN_CITIES[0];

  const [liveState, setLiveState] = useState(() => getCurrentChoghadiya(city));
  const [selectedTab, setSelectedTab] = useState<'day' | 'night'>(() => (liveState.isDay ? 'day' : 'night'));
  const [selectedDate, setSelectedDate] = useState(() => liveState.slotDateKey);

  useEffect(() => {
    const next = getCurrentChoghadiya(city);
    setLiveState(next);
    const timer = setInterval(() => {
      setLiveState(getCurrentChoghadiya(city));
    }, 10000);
    return () => clearInterval(timer);
  }, [city]);

  const parsedDate = parseDateKeyToIstNoon(selectedDate);
  const { daySlots, nightSlots, sunriseStr, sunsetStr } = getChoghadiyaForDate(city, parsedDate);
  const activeList = selectedTab === 'day' ? daySlots : nightSlots;
  const isSlotDate = selectedDate === liveState.slotDateKey;

  const getLordLabel = (lord: string) => {
    const match = lord.match(/^(.+?)\s*\((.+?)\)$/);
    if (!match) return lord;
    return language === 'gu' ? match[1].trim() : match[2].trim();
  };

  const getQualityLabel = (quality: string, qualityGu: string) => {
    return language === 'gu' ? qualityGu : quality;
  };

  const badgeStyle = (quality: string) => {
    switch (quality) {
      case 'Best':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Good':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Gain':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Neutral':
        return 'bg-stone-100 text-stone-700 border-stone-200';
      default:
        return 'bg-rose-50 text-rose-700 border-rose-200';
    }
  };

  const badge3DStyle = (quality: string) => {
    switch (quality) {
      case 'Best':
        return 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white';
      case 'Good':
        return 'bg-gradient-to-br from-sky-500 to-blue-600 text-white';
      case 'Gain':
        return 'bg-gradient-to-br from-amber-400 to-orange-500 text-white';
      case 'Neutral':
        return 'bg-gradient-to-br from-stone-400 to-stone-600 text-white';
      default:
        return 'bg-gradient-to-br from-rose-500 to-red-600 text-white';
    }
  };

  return (
    <div className="space-y-4 pb-12 animate-in fade-in">
      {/* Live Choghadiya Hero Card */}
      <div className="bg-gradient-to-br from-slate-900 via-amber-950 to-stone-900 rounded-3xl p-5 text-white shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-orange-400 flex items-center space-x-1.5">
            <Compass className="w-4 h-4 stroke-[2]" />
            <span>
              {t.currentSlot} ·{' '}
              {liveState.isDay
                ? language === 'gu'
                  ? 'દિવસ'
                  : 'Day'
                : language === 'gu'
                  ? 'રાત્રિ'
                  : 'Night'}
            </span>
          </span>
          <div className="flex items-center space-x-1 text-xs bg-white/10 px-2.5 py-1 rounded-xl text-stone-200">
            <MapPin className="w-3.5 h-3.5 text-orange-400" />
            <span>{language === 'gu' ? city.nameGujarati : city.name}</span>
          </div>
        </div>

        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {language === 'gu'
                ? `${liveState.currentSlot.nameGujarati} ચોઘડિયું`
                : `${liveState.currentSlot.name} (${liveState.currentSlot.nameGujarati})`}
            </h2>
            <p className="text-xs text-stone-300 mt-1 tabular-nums">
              {getQualityLabel(liveState.currentSlot.quality, liveState.currentSlot.qualityGujarati)} ·{' '}
              {liveState.currentSlot.startTime} – {liveState.currentSlot.endTime}
            </p>
          </div>
          <div className="text-right tabular-nums shrink-0">
            <div className="text-sm font-bold flex items-center justify-end space-x-1 text-orange-400">
              <Clock className="w-4 h-4" />
              <span>
                {liveState.remainingMinutes} {t.minutesRemaining}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-white/10 text-xs tabular-nums">
          <div className="bg-white/5 rounded-2xl px-3 py-2.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-stone-300">
              <Sunrise className="w-4 h-4 text-amber-400" />
              <span>{t.sunrise}</span>
            </span>
            <strong className="text-white">{sunriseStr}</strong>
          </div>
          <div className="bg-white/5 rounded-2xl px-3 py-2.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-stone-300">
              <Sunset className="w-4 h-4 text-orange-400" />
              <span>{t.sunset}</span>
            </span>
            <strong className="text-white">{sunsetStr}</strong>
          </div>
        </div>
      </div>

      {/* City & Date Controls */}
      <div className="grid grid-cols-2 gap-2 bg-white p-3 rounded-2xl border border-stone-200/80">
        <div className="flex items-center px-3 py-2 rounded-xl border border-stone-200 bg-stone-50">
          <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0 mr-1.5" />
          <select
            value={selectedCityId}
            onChange={(e) => onSelectCityId(e.target.value)}
            className="w-full text-xs font-bold bg-transparent focus:outline-none cursor-pointer"
          >
            {INDIAN_CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                {language === 'gu' ? c.nameGujarati : c.name}
              </option>
            ))}
          </select>
        </div>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
          className="px-3 py-2 rounded-xl border border-stone-200 text-xs font-semibold bg-stone-50"
        />
      </div>

      {/* Day / Night Tabs */}
      <div className="flex p-1.5 bg-stone-200/80 rounded-2xl gap-1.5">
        <button
          onClick={() => setSelectedTab('day')}
          className={`flex-1 min-h-[42px] flex items-center justify-center space-x-2 py-2 text-xs font-bold rounded-xl transition ${
            selectedTab === 'day'
              ? 'apk-btn-3d bg-gradient-to-b from-amber-400 to-orange-500 text-white'
              : 'text-stone-600 hover:bg-white/60'
          }`}
        >
          <SunMedium className={`w-4 h-4 ${selectedTab === 'day' ? 'text-white' : 'text-amber-500'}`} />
          <span>{t.dayChoghadiya}</span>
        </button>
        <button
          onClick={() => setSelectedTab('night')}
          className={`flex-1 min-h-[42px] flex items-center justify-center space-x-2 py-2 text-xs font-bold rounded-xl transition ${
            selectedTab === 'night'
              ? 'apk-btn-3d bg-gradient-to-b from-indigo-500 to-violet-600 text-white'
              : 'text-stone-600 hover:bg-white/60'
          }`}
        >
          <MoonStar className={`w-4 h-4 ${selectedTab === 'night' ? 'text-white' : 'text-indigo-600'}`} />
          <span>{t.nightChoghadiya}</span>
        </button>
      </div>

      {/* Today Jump Shortcut when inspecting another date */}
      {selectedDate !== getIstDateKey(new Date()) && (
        <div className="flex justify-end">
          <button
            onClick={() => {
              const nowState = getCurrentChoghadiya(city);
              setSelectedDate(nowState.slotDateKey);
              setSelectedTab(nowState.isDay ? 'day' : 'night');
            }}
            className="text-xs font-semibold text-orange-600 hover:text-orange-700"
          >
            {language === 'gu' ? 'આજના ચોઘડિયા પર જાઓ →' : 'Jump to Today →'}
          </button>
        </div>
      )}

      {/* Slots List */}
      <div className="space-y-2">
        {activeList.map((slot) => {
          const isActiveSlot =
            isSlotDate &&
            slot.isDay === liveState.isDay &&
            slot.index === liveState.currentSlot.index;

          return (
            <div
              key={slot.index}
              className={`apk-tile-3d bg-white rounded-2xl p-3.5 border flex items-center justify-between transition ${
                isActiveSlot
                  ? 'border-orange-500 ring-2 ring-orange-200'
                  : 'border-stone-200/80'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`px-3 py-2 rounded-xl apk-icon-3d font-bold text-sm ${badge3DStyle(slot.quality) || badgeStyle(slot.quality)}`}>
                  {language === 'gu' ? slot.nameGujarati : slot.name}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-stone-900">
                    {language === 'gu' ? slot.nameGujarati : `${slot.name} (${slot.nameGujarati})`}
                  </h4>
                  <p className="text-xs text-stone-500">
                    {getQualityLabel(slot.quality, slot.qualityGujarati)} · {getLordLabel(slot.lord)}
                  </p>
                </div>
              </div>
              <div className="text-right tabular-nums">
                <span className="text-xs font-bold text-stone-800 block">
                  {slot.startTime} – {slot.endTime}
                </span>
                {isActiveSlot && (
                  <span className="text-[11px] font-bold text-orange-600">
                    {language === 'gu' ? 'હાલ ચાલુ' : 'Active'}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
