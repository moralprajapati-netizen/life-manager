import { ChoghadiyaQuality, ChoghadiyaSlot, IndianCity } from '../types';

export const INDIAN_CITIES: IndianCity[] = [
  { id: 'ahmedabad', name: 'Ahmedabad', nameGujarati: 'અમદાવાદ', state: 'Gujarat', lat: 23.0225, lng: 72.5714, sunriseDefault: '06:38', sunsetDefault: '18:08' },
  { id: 'surat', name: 'Surat', nameGujarati: 'સુરત', state: 'Gujarat', lat: 21.1702, lng: 72.8311, sunriseDefault: '06:36', sunsetDefault: '18:10' },
  { id: 'vadodara', name: 'Vadodara', nameGujarati: 'વડોદરા', state: 'Gujarat', lat: 22.3072, lng: 73.1812, sunriseDefault: '06:35', sunsetDefault: '18:07' },
  { id: 'rajkot', name: 'Rajkot', nameGujarati: 'રાજકોટ', state: 'Gujarat', lat: 22.3039, lng: 70.8022, sunriseDefault: '06:44', sunsetDefault: '18:16' },
  { id: 'bhavnagar', name: 'Bhavnagar', nameGujarati: 'ભાવનગર', state: 'Gujarat', lat: 21.7645, lng: 72.1519, sunriseDefault: '06:39', sunsetDefault: '18:12' },
  { id: 'jamnagar', name: 'Jamnagar', nameGujarati: 'જામનગર', state: 'Gujarat', lat: 22.4707, lng: 70.0577, sunriseDefault: '06:47', sunsetDefault: '18:19' },
  { id: 'junagadh', name: 'Junagadh', nameGujarati: 'જૂનાગઢ', state: 'Gujarat', lat: 21.5222, lng: 70.4579, sunriseDefault: '06:45', sunsetDefault: '18:18' },
  { id: 'mumbai', name: 'Mumbai', nameGujarati: 'મુંબઈ', state: 'Maharashtra', lat: 19.0760, lng: 72.8777, sunriseDefault: '06:34', sunsetDefault: '18:13' },
  { id: 'delhi', name: 'New Delhi', nameGujarati: 'દિલ્હી', state: 'Delhi', lat: 28.6139, lng: 77.2090, sunriseDefault: '06:28', sunsetDefault: '17:42' },
];

export const IST_OFFSET_MS = 330 * 60 * 1000;

export interface IstComponents {
  year: number;
  month: number; // 0..11
  day: number; // 1..31
  weekday: number; // 0..6 (Sun..Sat)
  hours: number;
  minutes: number;
  minutesOfDay: number;
  dateKey: string; // YYYY-MM-DD in IST
}

export function getIstComponents(date: Date = new Date()): IstComponents {
  const ist = new Date(date.getTime() + IST_OFFSET_MS);
  const year = ist.getUTCFullYear();
  const month = ist.getUTCMonth();
  const day = ist.getUTCDate();
  const weekday = ist.getUTCDay();
  const hours = ist.getUTCHours();
  const minutes = ist.getUTCMinutes();
  const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return {
    year,
    month,
    day,
    weekday,
    hours,
    minutes,
    minutesOfDay: hours * 60 + minutes,
    dateKey,
  };
}

export function getIstDateKey(date: Date = new Date()): string {
  return getIstComponents(date).dateKey;
}

export function parseDateKeyToIstNoon(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return new Date();
  // 06:30 UTC === 12:00 IST, immune to browser timezone offsets
  return new Date(Date.UTC(y, m - 1, d, 6, 30, 0));
}

const CYCLE = ['Udveg', 'Char', 'Labh', 'Amrut', 'Kal', 'Shubh', 'Rog'] as const;
// Day Choghadiya advances +1 mod 7 through CYCLE:
// Sun: Udveg, Mon: Amrut, Tue: Rog, Wed: Labh, Thu: Shubh, Fri: Char, Sat: Kal
const DAY_START_INDEX = [0, 3, 6, 2, 5, 1, 4]; // Sun..Sat
// Night Choghadiya advances +5 (-2) mod 7 through CYCLE (Shubh->Amrut->Char->Rog->Kal->Labh->Udveg):
// Sun: Shubh, Mon: Char, Tue: Kal, Wed: Udveg, Thu: Amrut, Fri: Rog, Sat: Labh
const NIGHT_START_INDEX = [5, 1, 4, 0, 3, 6, 2]; // Sun..Sat

const INFO: Record<string, { gu: string; lord: string; quality: ChoghadiyaQuality; qGu: string }> = {
  Amrut: { gu: 'અમૃત', lord: 'ચંદ્ર (Moon)', quality: 'Best', qGu: 'સર્વોત્તમ / શ્રેષ્ઠ' },
  Shubh: { gu: 'શુભ', lord: 'ગુરુ (Jupiter)', quality: 'Good', qGu: 'શુભ / ઉત્તમ' },
  Labh: { gu: 'લાભ', lord: 'બુધ (Mercury)', quality: 'Gain', qGu: 'લાભકારી' },
  Char: { gu: 'ચલ', lord: 'શુક્ર (Venus)', quality: 'Neutral', qGu: 'સામાન્ય / ચંચળ' },
  Udveg: { gu: 'ઉદ્વેગ', lord: 'સૂર્ય (Sun)', quality: 'Bad', qGu: 'અશુભ / ચિંતા' },
  Kal: { gu: 'કાળ', lord: 'શનિ (Saturn)', quality: 'Bad', qGu: 'અશુભ / કષ્ટ' },
  Rog: { gu: 'રોગ', lord: 'મંગળ (Mars)', quality: 'Bad', qGu: 'અશુભ / નુકસાન' },
};

export function formatMin12(totalMinutes: number): string {
  const norm = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(norm / 60);
  const m = norm % 60;
  const ampm = h >= 12 ? 'PM' : 'AM';
  const dh = h % 12 === 0 ? 12 : h % 12;
  return `${String(dh).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
}

// Compute NOAA astronomical sunrise/sunset in IST (+05:30) including Equation of Time & atmospheric refraction (90.833°)
export function getSunriseSunset(city: IndianCity, date: Date = new Date()): { sunriseMin: number; sunsetMin: number; sunriseStr: string; sunsetStr: string } {
  const { year, month, day } = getIstComponents(date);
  const jan1Ms = Date.UTC(year, 0, 1);
  const dayMs = Date.UTC(year, month, day);
  const daysInYear = Math.round((Date.UTC(year + 1, 0, 1) - jan1Ms) / 86400000);
  const dayOfYear = Math.floor((dayMs - jan1Ms) / 86400000) + 1;
  const rad = Math.PI / 180;
  const gamma = ((2 * Math.PI) / daysInYear) * (dayOfYear - 1);

  // Equation of time (minutes)
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  // Solar declination (radians)
  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const latRad = city.lat * rad;
  const zenithRad = 90.833 * rad;
  const cosH = Math.cos(zenithRad) / (Math.cos(latRad) * Math.cos(decl)) - Math.tan(latRad) * Math.tan(decl);
  const clamped = Math.max(-1, Math.min(1, cosH));
  const hourAngleDeg = Math.acos(clamped) / rad;

  // IST = UTC + 330 min (82.5° E)
  const solarNoonMin = 720 - 4 * city.lng - eqTime + 330;
  const halfDayMin = hourAngleDeg * 4;
  const sunriseMin = Math.round(solarNoonMin - halfDayMin);
  const sunsetMin = Math.round(solarNoonMin + halfDayMin);
  return {
    sunriseMin,
    sunsetMin,
    sunriseStr: formatMin12(sunriseMin),
    sunsetStr: formatMin12(sunsetMin),
  };
}

export function getChoghadiyaForDate(city: IndianCity, date: Date = new Date()): {
  daySlots: ChoghadiyaSlot[];
  nightSlots: ChoghadiyaSlot[];
  sunriseStr: string;
  sunsetStr: string;
  sunriseMin: number;
  sunsetMin: number;
  nextSunriseMin: number;
} {
  const { weekday } = getIstComponents(date);
  const { sunriseMin, sunsetMin, sunriseStr, sunsetStr } = getSunriseSunset(city, date);
  const nextDate = new Date(date.getTime() + 86400000);
  const nextSunriseMin = getSunriseSunset(city, nextDate).sunriseMin;

  const dayDuration = sunsetMin - sunriseMin;
  const daySlotLen = dayDuration / 8;
  const nightDuration = 1440 - sunsetMin + nextSunriseMin;
  const nightSlotLen = nightDuration / 8;

  const dayStart = DAY_START_INDEX[weekday];
  const nightStart = NIGHT_START_INDEX[weekday];

  const daySlots: ChoghadiyaSlot[] = Array.from({ length: 8 }, (_, i) => {
    const name = CYCLE[(dayStart + i) % 7];
    const meta = INFO[name];
    const s = sunriseMin + i * daySlotLen;
    const e = s + daySlotLen;
    return {
      name,
      nameGujarati: meta.gu,
      lord: meta.lord,
      quality: meta.quality,
      qualityGujarati: meta.qGu,
      startTime: formatMin12(s),
      endTime: formatMin12(e),
      isDay: true,
      index: i,
    };
  });

  const nightSlots: ChoghadiyaSlot[] = Array.from({ length: 8 }, (_, i) => {
    // Night Choghadiya progresses by +5 (-2) mod 7 through CYCLE
    const name = CYCLE[(nightStart + i * 5) % 7];
    const meta = INFO[name];
    const s = sunsetMin + i * nightSlotLen;
    const e = s + nightSlotLen;
    return {
      name,
      nameGujarati: meta.gu,
      lord: meta.lord,
      quality: meta.quality,
      qualityGujarati: meta.qGu,
      startTime: formatMin12(s),
      endTime: formatMin12(e),
      isDay: false,
      index: i,
    };
  });

  return { daySlots, nightSlots, sunriseStr, sunsetStr, sunriseMin, sunsetMin, nextSunriseMin };
}

export function getCurrentChoghadiya(city: IndianCity, now: Date = new Date()): {
  currentSlot: ChoghadiyaSlot;
  isDay: boolean;
  remainingMinutes: number;
  progressPercent: number;
  sunriseStr: string;
  sunsetStr: string;
  todayDateKey: string;
  slotDateKey: string;
} {
  const istNow = getIstComponents(now);
  const nowMin = istNow.minutesOfDay;
  const todaySun = getSunriseSunset(city, now);

  // If before today's IST sunrise, the active night slot belongs to yesterday's Panchang day
  const calcDate = nowMin < todaySun.sunriseMin ? new Date(now.getTime() - 86400000) : now;
  const slotDateKey = getIstDateKey(calcDate);
  const data = getChoghadiyaForDate(city, calcDate);

  if (nowMin >= todaySun.sunriseMin && nowMin < todaySun.sunsetMin) {
    const slotLen = (todaySun.sunsetMin - todaySun.sunriseMin) / 8;
    const elapsed = nowMin - todaySun.sunriseMin;
    const idx = Math.min(7, Math.max(0, Math.floor(elapsed / slotLen)));
    const slotStart = todaySun.sunriseMin + idx * slotLen;
    const slotEnd = todaySun.sunriseMin + (idx + 1) * slotLen;
    const remainingMinutes = Math.max(1, Math.round(slotEnd - nowMin));
    const progressPercent = Math.min(100, Math.max(0, Math.round(((nowMin - slotStart) / slotLen) * 100)));
    return {
      currentSlot: data.daySlots[idx],
      isDay: true,
      remainingMinutes,
      progressPercent,
      sunriseStr: todaySun.sunriseStr,
      sunsetStr: todaySun.sunsetStr,
      todayDateKey: istNow.dateKey,
      slotDateKey,
    };
  }

  // Night time (either after today's sunset or before today's sunrise)
  const nightElapsed = nowMin >= data.sunsetMin ? nowMin - data.sunsetMin : nowMin + (1440 - data.sunsetMin);
  const nightTotal = 1440 - data.sunsetMin + data.nextSunriseMin;
  const slotLen = nightTotal / 8;
  const idx = Math.min(7, Math.max(0, Math.floor(nightElapsed / slotLen)));
  const slotStart = idx * slotLen;
  const slotEnd = (idx + 1) * slotLen;
  const remainingMinutes = Math.max(1, Math.round(slotEnd - nightElapsed));
  const progressPercent = Math.min(100, Math.max(0, Math.round(((nightElapsed - slotStart) / slotLen) * 100)));

  return {
    currentSlot: data.nightSlots[idx],
    isDay: false,
    remainingMinutes,
    progressPercent,
    sunriseStr: todaySun.sunriseStr,
    sunsetStr: todaySun.sunsetStr,
    todayDateKey: istNow.dateKey,
    slotDateKey,
  };
}
