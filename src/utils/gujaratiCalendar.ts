import { GujaratiDateInfo, IndianCity } from '../types';
import {
  formatMin12,
  getIstComponents,
  getSunriseSunset,
  INDIAN_CITIES,
  IST_OFFSET_MS,
} from './choghadiya';

export const GUJARATI_MONTHS = [
  { gu: 'કારતક', en: 'Kartik' },
  { gu: 'માગશર', en: 'Magshar' },
  { gu: 'પોષ', en: 'Posh' },
  { gu: 'મહા', en: 'Maha' },
  { gu: 'ફાગણ', en: 'Fagan' },
  { gu: 'ચૈત્ર', en: 'Chaitra' },
  { gu: 'વૈશાખ', en: 'Vaishakh' },
  { gu: 'જેઠ', en: 'Jeth' },
  { gu: 'અષાઢ', en: 'Ashadh' },
  { gu: 'શ્રાવણ', en: 'Shravan' },
  { gu: 'ભાદરવો', en: 'Bhadarvo' },
  { gu: 'આસો', en: 'Aso' },
];

const NAKSHATRAS_GU = [
  'અશ્વિની', 'ભરણી', 'કૃત્તિકા', 'રોહિણી', 'મૃગશીર્ષ', 'આર્દ્રા',
  'પુનર્વસુ', 'પુષ્ય', 'આશ્લેષા', 'મઘા', 'પૂર્વા ફાલ્ગુની', 'ઉત્તરા ફાલ્ગુની',
  'હસ્ત', 'ચિત્રા', 'સ્વાતિ', 'વિશાખા', 'અનુરાધા', 'જ્યેષ્ઠા',
  'મૂળ', 'પૂર્વાષાઢા', 'ઉત્તરાષાઢા', 'શ્રવણ', 'ધનિષ્ઠા', 'શતભિષા',
  'પૂર્વા ભાદ્રપદ', 'ઉત્તરા ભાદ્રપદ', 'રેવતી',
];

const NAKSHATRAS_EN = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
  'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni',
  'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha',
  'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
];

const TITHI_NAMES_GU = [
  'એકમ', 'બીજ', 'ત્રીજ', 'ચોથ', 'પાંચમ', 'છઠ્ઠ', 'સાતમ', 'આઠમ',
  'નોમ', 'દસમ', 'અગિયારસ', 'બારસ', 'તેરસ', 'ચૌદશ', 'પૂનમ',
];

const TITHI_NAMES_EN = [
  'Ekam', 'Beej', 'Trij', 'Choth', 'Pancham', 'Chhath', 'Satam', 'Aatham',
  'Nom', 'Dasam', 'Agiyaras', 'Baras', 'Teras', 'Chaudas', 'Poonam',
];

const MONTH_BY_RASHI = [
  { gu: 'ચૈત્ર', en: 'Chaitra' },
  { gu: 'વૈશાખ', en: 'Vaishakh' },
  { gu: 'જેઠ', en: 'Jeth' },
  { gu: 'અષાઢ', en: 'Ashadh' },
  { gu: 'શ્રાવણ', en: 'Shravan' },
  { gu: 'ભાદરવો', en: 'Bhadarvo' },
  { gu: 'આસો', en: 'Aso' },
  { gu: 'કારતક', en: 'Kartik' },
  { gu: 'માગશર', en: 'Magshar' },
  { gu: 'પોષ', en: 'Posh' },
  { gu: 'મહા', en: 'Maha' },
  { gu: 'ફાગણ', en: 'Fagan' },
];

const RAD = Math.PI / 180;
const J2000_MS = Date.UTC(2000, 0, 1, 12, 0, 0);

function norm360(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

// Meeus Ch. 47 Table 47.A principal periodic longitude terms: [D, M, M', F, coeff (0.000001 deg)]
const MOON_LONG_TERMS: ReadonlyArray<[number, number, number, number, number]> = [
  [0, 0, 1, 0, 6288774],
  [2, 0, -1, 0, 1274027],
  [2, 0, 0, 0, 658314],
  [0, 0, 2, 0, 213618],
  [0, 1, 0, 0, -185116],
  [0, 0, 0, 2, -114332],
  [2, 0, -2, 0, 58793],
  [2, -1, -1, 0, 57066],
  [2, 0, 1, 0, 53322],
  [2, -1, 0, 0, 45758],
  [0, 1, -1, 0, -40923],
  [1, 0, 0, 0, -34720],
  [0, 1, 1, 0, -30383],
  [2, 0, 0, -2, 15327],
  [0, 0, 1, 2, -12528],
  [0, 0, 1, -2, 10980],
  [4, 0, -1, 0, 10675],
  [0, 0, 3, 0, 10034],
  [4, 0, -2, 0, 8548],
  [2, 1, -1, 0, -7888],
  [2, 1, 0, 0, -6766],
  [1, 0, -1, 0, -5163],
  [1, 1, 0, 0, 4987],
  [2, -1, 1, 0, 4036],
  [2, 0, 2, 0, 3994],
  [4, 0, 0, 0, 3861],
  [2, 0, -3, 0, 3665],
  [0, 1, -2, 0, -2689],
  [2, 0, -1, 2, -2602],
  [2, -1, -2, 0, 2390],
  [1, 0, 1, 0, -2348],
  [2, -2, 0, 0, 2236],
  [0, 1, 2, 0, -2120],
  [0, 2, 0, 0, -2069],
  [2, -2, -1, 0, 2048],
  [2, 0, 1, -2, -1773],
];

interface AstroPositions {
  sunLong: number;
  moonLong: number;
  ayanamsha: number;
  siderealSun: number;
  siderealMoon: number;
  elongation: number;
}

// High-precision apparent tropical & Lahiri sidereal longitudes for UTC ms
function computePositions(utcMs: number): AstroPositions {
  const d = (utcMs - J2000_MS) / 86400000;
  const T = d / 36525;
  const T2 = T * T;
  const T3 = T2 * T;
  const T4 = T3 * T;

  // Nutation in longitude & lunar node
  const omega = (125.04452 - 1934.136261 * T) * RAD;
  const deltaPsiDeg = (-17.20 * Math.sin(omega) - 1.32 * Math.sin(2 * (280.4665 + 36000.7698 * T) * RAD)) / 3600;

  // Apparent Solar Ecliptic Longitude (Meeus Ch. 25)
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T2;
  const M = (357.52911 + 35999.05029 * T - 0.0001537 * T2) * RAD;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T2) * Math.sin(M) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * M) +
    0.000289 * Math.sin(3 * M);
  const sunLong = norm360(L0 + C - 0.00569 + deltaPsiDeg);

  // Apparent Lunar Ecliptic Longitude (Meeus Ch. 47)
  const Lprime = 218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000;
  const D = (297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000) * RAD;
  const MMoon = (134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000) * RAD;
  const F = (93.2720950 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000) * RAD;
  const E = 1 - 0.002516 * T - 0.0000074 * T2;
  const A1 = (119.75 + 131.849 * T) * RAD;
  const A2 = (53.09 + 479264.290 * T) * RAD;

  let sigmaL = 0;
  for (const [dCoeff, mCoeff, mpCoeff, fCoeff, amp] of MOON_LONG_TERMS) {
    const arg = dCoeff * D + mCoeff * M + mpCoeff * MMoon + fCoeff * F;
    let factor = 1;
    const absM = Math.abs(mCoeff);
    if (absM === 1) factor = E;
    else if (absM === 2) factor = E * E;
    sigmaL += amp * factor * Math.sin(arg);
  }
  sigmaL += 3958 * Math.sin(A1) + 1962 * Math.sin(Lprime * RAD - F) + 318 * Math.sin(A2);

  const moonLong = norm360(Lprime + sigmaL / 1000000 + deltaPsiDeg);

  // Chitrapaksha (Lahiri) Ayanamsha (true Spica 180° frame at J2000 = 23.8570° + nutation)
  const ayanamsha = 23.8570 + 1.396888 * T + deltaPsiDeg;
  const siderealSun = norm360(sunLong - ayanamsha);
  const siderealMoon = norm360(moonLong - ayanamsha);
  const elongation = norm360(moonLong - sunLong);

  return { sunLong, moonLong, ayanamsha, siderealSun, siderealMoon, elongation };
}

// Find exact UTC ms of nearest New Moon (elongation === 0) around an initial estimate
function findNewMoonMs(approxUtcMs: number): number {
  let t = approxUtcMs;
  for (let i = 0; i < 6; i++) {
    let e = computePositions(t).elongation;
    if (e > 180) e -= 360; // signed (-180..+180]
    if (Math.abs(e) < 0.0005) break;
    // Mean synodic speed ~ 12.19075 deg/day; secant step with local derivative
    const dt = 3600000; // 1 hour
    let e2 = computePositions(t + dt).elongation;
    if (e2 > 180) e2 -= 360;
    const ratePerDay = ((e2 - e) * 24) || 12.19075;
    t -= (e / ratePerDay) * 86400000;
  }
  return t;
}

// Find when a monotonic angular quantity (elongation or siderealMoon) next reaches targetDeg
function findCrossingTimeStr(startUtcMs: number, currentVal: number, targetDeg: number, approxRateDegPerDay: number): string {
  const delta = norm360(targetDeg - currentVal);
  if (delta <= 0) return formatUtcMsAsIst12(startUtcMs);
  let t = startUtcMs + (delta / approxRateDegPerDay) * 86400000;
  const isElongation = approxRateDegPerDay < 12.7;
  for (let i = 0; i < 5; i++) {
    const pos = computePositions(t);
    const val = isElongation ? pos.elongation : pos.siderealMoon;
    let err = targetDeg - val;
    if (err > 180) err -= 360;
    if (err < -180) err += 360;
    if (Math.abs(err) < 0.002) break;
    t += (err / approxRateDegPerDay) * 86400000;
  }
  return formatUtcMsAsIst12(t);
}

function formatUtcMsAsIst12(utcMs: number): string {
  const ist = new Date(utcMs + IST_OFFSET_MS);
  const mins = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  return formatMin12(mins);
}

export function getGujaratiDateInfo(
  date: Date = new Date(),
  city: IndianCity = INDIAN_CITIES[0]
): GujaratiDateInfo {
  const ist = getIstComponents(date);
  const { sunriseMin, sunriseStr } = getSunriseSunset(city, date);

  // Evaluate Panchang at exact local sunrise in IST (e.g. ~07:17 IST in Dec, ~05:54 IST in Jun)
  const sunriseUtcMs = Date.UTC(ist.year, ist.month, ist.day, 0, sunriseMin, 0) - IST_OFFSET_MS;
  const pos = computePositions(sunriseUtcMs);

  // 1. Tithi (12 deg per tithi)
  const diff = pos.elongation;
  const rawTithi = Math.min(30, Math.max(1, Math.floor(diff / 12) + 1));
  const isSud = rawTithi <= 15;
  const tithiNum = isSud ? rawTithi : rawTithi - 15;
  const tithiEndTarget = (rawTithi * 12) % 360;
  const tithiEndsAt = findCrossingTimeStr(sunriseUtcMs, diff, tithiEndTarget, 12.19075);

  const paksha = isSud ? 'સુદ' : 'વદ';
  const pakshaEn = isSud ? 'Sud' : 'Vad';

  const tithi = tithiNum === 15 ? (isSud ? 'પૂનમ' : 'અમાસ') : TITHI_NAMES_GU[tithiNum - 1];
  const tithiEn = tithiNum === 15 ? (isSud ? 'Poonam' : 'Amas') : TITHI_NAMES_EN[tithiNum - 1];

  // 2. Nakshatra (13°20' = 360/27 deg per nakshatra)
  const nakSpan = 360 / 27;
  const nakshatraIndex = Math.min(26, Math.max(0, Math.floor(pos.siderealMoon / nakSpan)));
  const nakshatra = NAKSHATRAS_GU[nakshatraIndex];
  const nakshatraEn = NAKSHATRAS_EN[nakshatraIndex];
  const nakEndTarget = ((nakshatraIndex + 1) * nakSpan) % 360;
  const nakshatraEndsAt = findCrossingTimeStr(sunriseUtcMs, pos.siderealMoon, nakEndTarget, 13.176396);

  // 3. Amanta Gujarati Month using exact New Moon boundaries N1 and N2
  const synodicMonthMs = 29.530588853 * 86400000;
  const n1Ms = findNewMoonMs(sunriseUtcMs - (diff / 360) * synodicMonthMs);
  const n2Ms = findNewMoonMs(n1Ms + synodicMonthMs);

  const sunSiderealAtN1 = computePositions(n1Ms).siderealSun;
  const sunSiderealAtN2 = computePositions(n2Ms).siderealSun;
  const rashi1 = Math.min(11, Math.max(0, Math.floor(sunSiderealAtN1 / 30)));
  const rashi2 = Math.min(11, Math.max(0, Math.floor(sunSiderealAtN2 / 30)));
  const isAdhika = rashi1 === rashi2;
  const monthIdx = isAdhika ? (rashi2 + 1) % 12 : rashi2;
  const baseMonth = MONTH_BY_RASHI[monthIdx];
  const monthObj = isAdhika
    ? { gu: `અધિક ${baseMonth.gu}`, en: `Adhika ${baseMonth.en}` }
    : baseMonth;

  // 4. Gujarati Kartikadi Vikram Samvat (transitions on Kartik Sud 1)
  const isNewYearQuarter =
    ist.month >= 9 &&
    (baseMonth.en === 'Kartik' || baseMonth.en === 'Magshar' || baseMonth.en === 'Posh');
  const vs = isNewYearQuarter ? ist.year + 57 : ist.year + 56;

  // 5. Festivals & Vrats
  const festivals: string[] = [];
  if (!isAdhika) {
    if (baseMonth.en === 'Aso' && !isSud) {
      if (tithiNum === 12) festivals.push('વાઘ બારસ');
      if (tithiNum === 13) festivals.push('ધનતેરસ / લક્ષ્મી પૂજન');
      if (tithiNum === 14) festivals.push('કાળી ચૌદશ / હનુમાન પૂજન');
      if (tithiNum === 15) festivals.push('દિવાળી / ચોપડા પૂજન');
    } else if (baseMonth.en === 'Kartik' && isSud) {
      if (tithiNum === 1) festivals.push('બેસતું વર્ષ / નૂતન વર્ષાભિનંદન');
      if (tithiNum === 2) festivals.push('ભાઈબીજ');
      if (tithiNum === 5) festivals.push('લાભ પાંચમ');
      if (tithiNum === 11) festivals.push('દેવઉઠી એકાદશી / તુલસી વિવાહ');
      if (tithiNum === 15) festivals.push('દેવ દિવાળી');
    } else if (baseMonth.en === 'Maha' && isSud && tithiNum === 5) {
      festivals.push('વસંત પંચમી');
    } else if (baseMonth.en === 'Maha' && !isSud && tithiNum === 14) {
      festivals.push('મહાશિવરાત્રી');
    } else if (baseMonth.en === 'Fagan' && isSud && tithiNum === 15) {
      festivals.push('હોળી');
    } else if (baseMonth.en === 'Chaitra' && isSud && tithiNum === 1) {
      festivals.push('ગુડી પડવો / ચૈત્રી નવરાત્રી પ્રારંભ');
    } else if (baseMonth.en === 'Chaitra' && isSud && tithiNum === 9) {
      festivals.push('રામ નવમી');
    } else if (baseMonth.en === 'Shravan' && isSud && tithiNum === 15) {
      festivals.push('રક્ષાબંધન');
    } else if (baseMonth.en === 'Shravan' && !isSud && tithiNum === 8) {
      festivals.push('જન્માષ્ટમી');
    } else if (baseMonth.en === 'Bhadarvo' && isSud && tithiNum === 4) {
      festivals.push('ગણેશ ચતુર્થી');
    }
  }

  if (tithiNum === 11) {
    festivals.push(isSud ? 'સુદ અગિયારસ (એકાદશી)' : 'વદ અગિયારસ (એકાદશી)');
  } else if (tithiNum === 15 && isSud && !festivals.some((f) => f.includes('પૂનમ'))) {
    festivals.push('પૂનમ વ્રત');
  } else if (tithiNum === 15 && !isSud && baseMonth.en !== 'Aso') {
    festivals.push('અમાસ');
  }

  return {
    gregorianDate: date,
    vikramSamvat: vs,
    gujaratiMonth: monthObj.gu,
    gujaratiMonthEn: monthObj.en,
    paksha,
    pakshaEn,
    tithi,
    tithiEn,
    tithiNumber: tithiNum,
    tithiEndsAt,
    nakshatra,
    nakshatraEn,
    nakshatraEndsAt,
    sunriseStr,
    festivals,
  };
}

export interface MonthCalendarCell {
  dateKey: string;
  dayOfMonth: number;
  weekday: number;
  info: GujaratiDateInfo;
  shortTithiGu: string;
  shortTithiEn: string;
  isEkadashi: boolean;
  isPoonam: boolean;
  isAmas: boolean;
  hasMajorFestival: boolean;
}

const GUJARATI_DIGITS = ['૦', '૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯'];

export function toGujaratiDigits(num: number | string): string {
  return String(num).replace(/\d/g, (d) => GUJARATI_DIGITS[Number(d)] ?? d);
}

export function getMonthCalendarCells(
  year: number,
  month0: number,
  city: IndianCity = INDIAN_CITIES[0]
): MonthCalendarCell[] {
  const daysInMonth = new Date(Date.UTC(year, month0 + 1, 0)).getUTCDate();
  const cells: MonthCalendarCell[] = [];

  for (let d = 1; d <= daysInMonth; d++) {
    // 06:30 UTC === 12:00 IST
    const noonIstUtc = new Date(Date.UTC(year, month0, d, 6, 30, 0));
    const ist = getIstComponents(noonIstUtc);
    const info = getGujaratiDateInfo(noonIstUtc, city);
    const isPoonam = info.pakshaEn === 'Sud' && info.tithiNumber === 15;
    const isAmas = info.pakshaEn === 'Vad' && info.tithiNumber === 15;
    const isEkadashi = info.tithiNumber === 11;
    const shortTithiGu = isPoonam
      ? 'પૂનમ'
      : isAmas
        ? 'અમાસ'
        : `${info.paksha} ${toGujaratiDigits(info.tithiNumber)}`;
    const shortTithiEn = isPoonam
      ? 'Poonam'
      : isAmas
        ? 'Amas'
        : `${info.pakshaEn} ${info.tithiNumber}`;
    const hasMajorFestival = info.festivals.some(
      (f) => !f.includes('અગિયારસ') && f !== 'પૂનમ વ્રત' && f !== 'અમાસ'
    );

    cells.push({
      dateKey: ist.dateKey,
      dayOfMonth: d,
      weekday: ist.weekday,
      info,
      shortTithiGu,
      shortTithiEn,
      isEkadashi,
      isPoonam,
      isAmas,
      hasMajorFestival,
    });
  }

  return cells;
}

export function findGujaratiMonthStartDateKey(
  guMonthEn: string,
  refYear: number,
  city: IndianCity = INDIAN_CITIES[0]
): string {
  const cleanTarget = guMonthEn.replace(/^Adhika\s+/, '');
  // Search around refYear (spanning ~13 months forward/back from Jan 1 of refYear)
  const baseMs = Date.UTC(refYear, 0, 1, 6, 30, 0);
  let fallbackKey = `${refYear}-01-01`;
  for (let offset = -60; offset <= 395; offset++) {
    const dt = new Date(baseMs + offset * 86400000);
    const info = getGujaratiDateInfo(dt, city);
    const baseName = info.gujaratiMonthEn.replace(/^Adhika\s+/, '');
    if (baseName === cleanTarget && !info.gujaratiMonthEn.startsWith('Adhika')) {
      if (info.pakshaEn === 'Sud' && info.tithiNumber === 1) {
        return getIstComponents(dt).dateKey;
      }
      if (fallbackKey === `${refYear}-01-01`) {
        fallbackKey = getIstComponents(dt).dateKey;
      }
    }
  }
  return fallbackKey;
}

