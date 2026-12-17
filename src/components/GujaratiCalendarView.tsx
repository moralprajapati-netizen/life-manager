import React, { useMemo, useState } from 'react';
import { Calendar, Sparkles, ChevronLeft, ChevronRight, Sunrise, Clock, MapPin } from 'lucide-react';
import {
  findGujaratiMonthStartDateKey,
  getGujaratiDateInfo,
  getMonthCalendarCells,
  GUJARATI_MONTHS,
  toGujaratiDigits,
} from '../utils/gujaratiCalendar';
import { getIstComponents, getIstDateKey, INDIAN_CITIES, parseDateKeyToIstNoon } from '../utils/choghadiya';
import { Language, TRANSLATIONS } from '../utils/translations';

interface GujaratiCalendarViewProps {
  language: Language;
  selectedCityId?: string;
}

const WEEKDAYS_GU = ['રવિ', 'સોમ', 'મંગળ', 'બુધ', 'ગુરુ', 'શુક્ર', 'શનિ'];
const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const GREG_MONTHS_GU = [
  'જાન્યુઆરી',
  'ફેબ્રુઆરી',
  'માર્ચ',
  'એપ્રિલ',
  'મે',
  'જૂન',
  'જુલાઈ',
  'ઓગસ્ટ',
  'સપ્ટેમ્બર',
  'ઓક્ટોબર',
  'નવેમ્બર',
  'ડિસેમ્બર',
];

const GREG_MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const GujaratiCalendarView: React.FC<GujaratiCalendarViewProps> = ({
  language,
  selectedCityId = 'ahmedabad',
}) => {
  const t = TRANSLATIONS[language];
  const city = INDIAN_CITIES.find((c) => c.id === selectedCityId) || INDIAN_CITIES[0];
  const todayKey = getIstDateKey(new Date());
  const todayIst = getIstComponents(new Date());

  const [selectedDateKey, setSelectedDateKey] = useState(() => todayKey);
  const [viewYear, setViewYear] = useState(() => todayIst.year);
  const [viewMonth0, setViewMonth0] = useState(() => todayIst.month);

  const selectedDate = parseDateKeyToIstNoon(selectedDateKey);
  const info = getGujaratiDateInfo(selectedDate, city);

  const selectDateAndSyncMonth = (dateKey: string) => {
    setSelectedDateKey(dateKey);
    const [y, m] = dateKey.split('-').map(Number);
    if (y && m) {
      setViewYear(y);
      setViewMonth0(m - 1);
    }
  };

  const shiftDay = (delta: number) => {
    const next = new Date(selectedDate.getTime() + delta * 86400000);
    selectDateAndSyncMonth(getIstDateKey(next));
  };

  const shiftMonth = (delta: number) => {
    const dt = new Date(Date.UTC(viewYear, viewMonth0 + delta, 1, 6, 30, 0));
    setViewYear(dt.getUTCFullYear());
    setViewMonth0(dt.getUTCMonth());
  };

  const jumpToToday = () => {
    const nowKey = getIstDateKey(new Date());
    selectDateAndSyncMonth(nowKey);
  };

  const handleSelectGujaratiMaas = (maasEn: string) => {
    const startKey = findGujaratiMonthStartDateKey(maasEn, viewYear, city);
    selectDateAndSyncMonth(startKey);
  };

  const monthCells = useMemo(
    () => getMonthCalendarCells(viewYear, viewMonth0, city),
    [viewYear, viewMonth0, city]
  );

  // Derive distinct Gujarati Maas names & Vikram Samvat(s) spanned by this Gregorian month
  const monthSummary = useMemo(() => {
    const guNames: string[] = [];
    const enNames: string[] = [];
    const vsSet = new Set<number>();
    for (const c of monthCells) {
      if (!guNames.includes(c.info.gujaratiMonth)) guNames.push(c.info.gujaratiMonth);
      if (!enNames.includes(c.info.gujaratiMonthEn)) enNames.push(c.info.gujaratiMonthEn);
      vsSet.add(c.info.vikramSamvat);
    }
    const vsList = Array.from(vsSet);
    return {
      guMonths: guNames.join(' – '),
      enMonths: enNames.join(' – '),
      vsLabel: vsList.map((v) => (language === 'gu' ? toGujaratiDigits(v) : String(v))).join('/'),
    };
  }, [monthCells, language]);

  const leadingBlanks = monthCells.length > 0 ? monthCells[0].weekday : 0;

  // Upcoming notable festivals / Ekadashi / Poonam / Amas in the visible month
  const monthHighlights = useMemo(
    () => monthCells.filter((c) => c.info.festivals.length > 0),
    [monthCells]
  );

  return (
    <div className="space-y-4 pb-12 animate-in fade-in">
      {/* Main Panchang Hero Card */}
      <div className="bg-gradient-to-br from-slate-900 via-rose-950 to-amber-950 rounded-3xl p-5 text-white shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-amber-300 flex items-center space-x-1.5">
            <Sparkles className="w-4 h-4" />
            <span>
              {t.vikramSamvat} {language === 'gu' ? toGujaratiDigits(info.vikramSamvat) : info.vikramSamvat}
            </span>
          </span>
          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => shiftDay(-1)}
              className="apk-btn-3d p-1.5 rounded-xl bg-white/15 hover:bg-white/25 transition"
              aria-label="Previous day"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={jumpToToday}
              className="apk-btn-3d px-3 py-1 rounded-xl bg-gradient-to-b from-orange-400 to-amber-600 text-xs font-bold"
            >
              {language === 'gu' ? 'આજ' : 'Today'}
            </button>
            <button
              onClick={() => shiftDay(1)}
              className="apk-btn-3d p-1.5 rounded-xl bg-white/15 hover:bg-white/25 transition"
              aria-label="Next day"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {language === 'gu'
              ? `${info.gujaratiMonth} ${info.paksha} ${info.tithi}`
              : `${info.gujaratiMonthEn} ${info.pakshaEn} ${info.tithiEn}`}
          </h2>
          <p className="text-xs text-stone-300 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span>
              {selectedDate.toLocaleDateString(language === 'gu' ? 'gu-IN' : 'en-IN', {
                timeZone: 'Asia/Kolkata',
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-stone-400">
              <MapPin className="w-3 h-3 text-orange-400" />
              {language === 'gu' ? city.nameGujarati : city.name}
            </span>
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/10 text-center">
          <div className="bg-white/5 rounded-2xl p-2.5">
            <span className="text-[10px] text-stone-400 block">{t.gujaratiMonth}</span>
            <strong className="text-sm text-white">
              {language === 'gu' ? info.gujaratiMonth : info.gujaratiMonthEn}
            </strong>
          </div>
          <div className="bg-white/5 rounded-2xl p-2.5">
            <span className="text-[10px] text-stone-400 block">
              {t.paksha} · {t.tithi}
            </span>
            <strong className="text-sm text-white">
              {language === 'gu' ? `${info.paksha} ${info.tithi}` : `${info.pakshaEn} ${info.tithiEn}`}
            </strong>
          </div>
          <div className="bg-white/5 rounded-2xl p-2.5">
            <span className="text-[10px] text-stone-400 block">{t.nakshatra}</span>
            <strong className="text-sm text-white">
              {language === 'gu' ? info.nakshatra : info.nakshatraEn || info.nakshatra}
            </strong>
          </div>
        </div>

        {/* Exact Sunrise, Tithi & Nakshatra Timings */}
        <div className="grid grid-cols-3 gap-2 text-center text-[11px] tabular-nums">
          <div className="bg-white/5 rounded-xl px-2 py-2">
            <span className="text-stone-400 inline-flex items-center gap-1">
              <Sunrise className="w-3 h-3 text-amber-400" />
              {t.sunrise}
            </span>
            <strong className="block text-stone-100 mt-0.5">{info.sunriseStr}</strong>
          </div>
          <div className="bg-white/5 rounded-xl px-2 py-2">
            <span className="text-stone-400 inline-flex items-center gap-1">
              <Clock className="w-3 h-3 text-orange-400" />
              {language === 'gu' ? 'તિથિ સમાપ્તિ' : 'Tithi Ends'}
            </span>
            <strong className="block text-stone-100 mt-0.5">{info.tithiEndsAt}</strong>
          </div>
          <div className="bg-white/5 rounded-xl px-2 py-2">
            <span className="text-stone-400 inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-300" />
              {language === 'gu' ? 'નક્ષત્ર સમાપ્તિ' : 'Nak. Ends'}
            </span>
            <strong className="block text-stone-100 mt-0.5">{info.nakshatraEndsAt}</strong>
          </div>
        </div>
      </div>

      {/* Monthly Gujarati Maas Calendar Grid */}
      <div className="bg-white rounded-3xl p-3.5 sm:p-4 border border-stone-200/80 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="text-sm sm:text-base font-extrabold text-stone-900 truncate">
              {language === 'gu'
                ? `${GREG_MONTHS_GU[viewMonth0]} ${toGujaratiDigits(viewYear)}`
                : `${GREG_MONTHS_EN[viewMonth0]} ${viewYear}`}
            </h3>
            <p className="text-[11px] font-bold text-orange-600 truncate">
              {language === 'gu'
                ? `ગુજરાતી માસ: ${monthSummary.guMonths} · વિ.સં. ${monthSummary.vsLabel}`
                : `Gujarati Maas: ${monthSummary.enMonths} · VS ${monthSummary.vsLabel}`}
            </p>
          </div>
          <div className="flex items-center space-x-1.5 shrink-0">
            <button
              onClick={() => shiftMonth(-1)}
              className="apk-tile-3d p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700"
              aria-label="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={jumpToToday}
              className="apk-btn-3d px-2.5 py-1.5 rounded-xl bg-gradient-to-b from-orange-500 to-amber-600 text-white text-[11px] font-bold"
            >
              {language === 'gu' ? 'આજ' : 'Today'}
            </button>
            <button
              onClick={() => shiftMonth(1)}
              className="apk-tile-3d p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700"
              aria-label="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-1 text-center">
          {(language === 'gu' ? WEEKDAYS_GU : WEEKDAYS_EN).map((wd, idx) => (
            <div
              key={wd}
              className={`text-[11px] font-extrabold py-1 ${
                idx === 0 ? 'text-rose-600' : 'text-stone-500'
              }`}
            >
              {wd}
            </div>
          ))}
        </div>

        {/* Calendar Grid Cells */}
        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {Array.from({ length: leadingBlanks }).map((_, i) => (
            <div key={`blank_${i}`} className="min-h-[56px] sm:min-h-[62px]" />
          ))}

          {monthCells.map((cell) => {
            const isSelected = cell.dateKey === selectedDateKey;
            const isToday = cell.dateKey === todayKey;
            const isSunday = cell.weekday === 0;

            let cellBg = 'bg-stone-50/90 hover:bg-orange-50/70 border-stone-200/80 text-stone-900';
            if (isSelected) {
              cellBg =
                'apk-btn-3d bg-gradient-to-br from-orange-500 to-amber-600 border-orange-600 text-white';
            } else if (cell.isPoonam) {
              cellBg = 'bg-amber-50/95 border-amber-300 text-amber-950';
            } else if (cell.isAmas) {
              cellBg = 'bg-slate-100 border-slate-300 text-slate-900';
            } else if (cell.isEkadashi) {
              cellBg = 'bg-emerald-50/90 border-emerald-300 text-emerald-950';
            }

            return (
              <button
                key={cell.dateKey}
                onClick={() => setSelectedDateKey(cell.dateKey)}
                className={`min-h-[56px] sm:min-h-[62px] rounded-xl border p-1 flex flex-col items-center justify-between transition relative ${cellBg} ${
                  isToday && !isSelected ? 'ring-2 ring-orange-500 ring-offset-1' : ''
                }`}
              >
                <div className="w-full flex items-center justify-between px-0.5">
                  <span
                    className={`text-xs sm:text-sm font-extrabold tabular-nums leading-none ${
                      isSelected
                        ? 'text-white'
                        : isSunday
                          ? 'text-rose-600'
                          : 'text-stone-900'
                    }`}
                  >
                    {language === 'gu' ? toGujaratiDigits(cell.dayOfMonth) : cell.dayOfMonth}
                  </span>
                  {(cell.hasMajorFestival || cell.isEkadashi || cell.isPoonam || cell.isAmas) && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        isSelected
                          ? 'bg-white'
                          : cell.hasMajorFestival
                            ? 'bg-rose-500'
                            : cell.isEkadashi
                              ? 'bg-emerald-500'
                              : cell.isPoonam
                                ? 'bg-amber-500'
                                : 'bg-slate-600'
                      }`}
                    />
                  )}
                </div>

                <span
                  className={`text-[9px] sm:text-[10px] font-bold leading-tight text-center line-clamp-1 ${
                    isSelected
                      ? 'text-orange-50'
                      : cell.isPoonam
                        ? 'text-amber-700'
                        : cell.isAmas
                          ? 'text-slate-700'
                          : cell.isEkadashi
                            ? 'text-emerald-700'
                            : cell.info.pakshaEn === 'Sud'
                              ? 'text-orange-700'
                              : 'text-stone-500'
                  }`}
                >
                  {language === 'gu' ? cell.shortTithiGu : cell.shortTithiEn}
                </span>
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1 text-[10px] font-semibold text-stone-500 border-t border-stone-100">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            {language === 'gu' ? 'પૂનમ' : 'Poonam'}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-slate-600" />
            {language === 'gu' ? 'અમાસ' : 'Amas'}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            {language === 'gu' ? 'અગિયારસ' : 'Ekadashi'}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-rose-500" />
            {language === 'gu' ? 'તહેવાર' : 'Festival'}
          </span>
        </div>
      </div>

      {/* Selected Day Festivals */}
      <div className="bg-white rounded-3xl p-4 border border-stone-200/80 space-y-2">
        <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wider">{t.festivals}</h3>
        {info.festivals.length === 0 ? (
          <p className="text-sm text-stone-600 flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-orange-500 shrink-0" />
            <span>{t.noFestival}</span>
          </p>
        ) : (
          <div className="space-y-1.5">
            {info.festivals.map((f) => (
              <div
                key={f}
                className="px-3 py-2.5 rounded-2xl bg-orange-50 border border-orange-200 text-orange-900 text-sm font-bold flex items-center space-x-2"
              >
                <Sparkles className="w-4 h-4 text-orange-600 shrink-0" />
                <span>{f}</span>
              </div>
            ))}
          </div>
        )}

        {monthHighlights.length > 0 && (
          <div className="pt-2 border-t border-stone-100 space-y-1.5">
            <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
              {language === 'gu' ? 'આ મહિનાના વ્રત અને તહેવારો' : 'This Month Festivals & Vrats'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {monthHighlights.map((item) => (
                <button
                  key={item.dateKey}
                  onClick={() => setSelectedDateKey(item.dateKey)}
                  className="text-left px-2.5 py-2 rounded-xl bg-stone-50 hover:bg-orange-50 border border-stone-200/60 text-xs flex items-center justify-between gap-2 transition"
                >
                  <span className="font-bold text-stone-800 truncate">
                    {item.info.festivals.join(' · ')}
                  </span>
                  <span className="text-[11px] font-semibold text-orange-600 shrink-0 tabular-nums">
                    {language === 'gu'
                      ? `${toGujaratiDigits(item.dayOfMonth)} ${GREG_MONTHS_GU[viewMonth0].slice(0, 4)}`
                      : `${item.dayOfMonth} ${GREG_MONTHS_EN[viewMonth0].slice(0, 3)}`}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Date Picker */}
      <div className="bg-white rounded-2xl p-3 border border-stone-200/80 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-stone-700 flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-orange-600 shrink-0" />
          <span>{language === 'gu' ? 'કોઈપણ તારીખ પસંદ કરો' : 'Inspect Any Date'}</span>
        </span>
        <input
          type="date"
          value={selectedDateKey}
          onChange={(e) => e.target.value && selectDateAndSyncMonth(e.target.value)}
          className="px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-bold bg-stone-50 max-w-full"
        />
      </div>

      {/* Interactive 12 Gujarati Maas Selector */}
      <div className="bg-white rounded-3xl p-4 border border-stone-200/80 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wider">
            {language === 'gu' ? 'ગુજરાતી ૧૨ માસ (ક્લિક કરી જુઓ)' : '12 Gujarati Maas (Tap to Jump)'}
          </h3>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {GUJARATI_MONTHS.map((m) => {
            const active = m.en === info.gujaratiMonthEn.replace(/^Adhika\s+/, '');
            return (
              <button
                key={m.en}
                onClick={() => handleSelectGujaratiMaas(m.en)}
                className={`p-2.5 rounded-xl text-center text-xs border transition ${
                  active
                    ? 'apk-icon-3d bg-gradient-to-br from-orange-500 to-rose-600 text-white border-orange-500 font-bold'
                    : 'apk-tile-3d bg-stone-50 hover:bg-orange-50 text-stone-700 border-stone-200/80 font-semibold'
                }`}
              >
                <div>{m.gu}</div>
                <div className={`text-[10px] ${active ? 'text-orange-100' : 'text-stone-400'}`}>
                  {m.en}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
