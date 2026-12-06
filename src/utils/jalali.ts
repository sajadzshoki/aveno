import { toPersianDigits } from './persian';

export const JALALI_MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
];

export const JALALI_WEEKDAYS = [
  'شنبه',
  'یکشنبه',
  'دوشنبه',
  'سه‌شنبه',
  'چهارشنبه',
  'پنج‌شنبه',
  'جمعه',
];

export const JALALI_WEEKDAYS_SHORT = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];

/** Current reference date: Saturday 2026-12-05 (شنبه ۱۴ آذر ۱۴۰۵) */
export const TODAY_GREGORIAN = '2026-12-05';

export interface JalaliDate {
  jy: number;
  jm: number;
  jd: number;
}

/** Standard Borkowski Gregorian -> Jalali conversion */
export function gregorianToJalali(gy: number, gm: number, gd: number): JalaliDate {
  const gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let jy: number;
  let y = gy;
  if (y > 1600) {
    jy = 979;
    y -= 1600;
  } else {
    jy = 0;
    y -= 621;
  }
  const gy2 = gm > 2 ? y + 1 : y;
  let days =
    365 * y +
    Math.floor((gy2 + 3) / 4) -
    Math.floor((gy2 + 99) / 100) +
    Math.floor((gy2 + 399) / 400) -
    80 +
    gd +
    gdm[gm - 1];
  jy += 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  const jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return { jy, jm, jd };
}

/** Standard Jalali -> Gregorian conversion */
export function jalaliToGregorian(jy: number, jm: number, jd: number): { gy: number; gm: number; gd: number } {
  let y = jy;
  let gy: number;
  if (y > 979) {
    gy = 1600;
    y -= 979;
  } else {
    gy = 621;
  }
  let days =
    365 * y +
    Math.floor(y / 33) * 8 +
    Math.floor(((y % 33) + 3) / 4) +
    78 +
    jd +
    (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
  gy += 400 * Math.floor(days / 146097);
  days %= 146097;
  if (days > 36524) {
    gy += 100 * Math.floor(--days / 36524);
    days %= 36524;
    if (days >= 365) days++;
  }
  gy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    gy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  let gd = days + 1;
  const salA = [
    0,
    31,
    (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0 ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];
  let gm = 0;
  for (gm = 1; gm <= 12 && gd > salA[gm]; gm++) {
    gd -= salA[gm];
  }
  return { gy, gm, gd };
}

export function isJalaliLeap(jy: number): boolean {
  const breaks = [1, 5, 9, 13, 17, 22, 26, 30];
  return breaks.includes(jy % 33);
}

export function jalaliMonthLength(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isJalaliLeap(jy) ? 30 : 29;
}

export function toIsoDate(gy: number, gm: number, gd: number): string {
  return `${gy}-${String(gm).padStart(2, '0')}-${String(gd).padStart(2, '0')}`;
}

export function parseIsoDate(iso: string): { gy: number; gm: number; gd: number } {
  const [gy, gm, gd] = iso.split('-').map(Number);
  return { gy, gm, gd };
}

export function addDaysIso(iso: string, offset: number): string {
  const { gy, gm, gd } = parseIsoDate(iso);
  const d = new Date(Date.UTC(gy, gm - 1, gd + offset));
  return toIsoDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
}

/** 0 = شنبه (Sat), 1 = یکشنبه (Sun), ..., 6 = جمعه (Fri) */
export function getPersianWeekdayIndex(iso: string): number {
  const { gy, gm, gd } = parseIsoDate(iso);
  const jsDay = new Date(Date.UTC(gy, gm - 1, gd)).getUTCDay(); // 0=Sun..6=Sat
  return (jsDay + 1) % 7;
}

export function isoToJalaliSlash(iso: string): string {
  const { gy, gm, gd } = parseIsoDate(iso);
  const { jy, jm, jd } = gregorianToJalali(gy, gm, gd);
  return `${jy}/${String(jm).padStart(2, '0')}/${String(jd).padStart(2, '0')}`;
}

export function formatJalaliSlashFa(jalaliSlash: string): string {
  return toPersianDigits(jalaliSlash);
}

/** e.g. "شنبه ۱۴ آذر ۱۴۰۵" */
export function formatJalaliFullFa(iso: string, includeYear = true): string {
  const { gy, gm, gd } = parseIsoDate(iso);
  const { jy, jm, jd } = gregorianToJalali(gy, gm, gd);
  const wd = JALALI_WEEKDAYS[getPersianWeekdayIndex(iso)];
  const base = `${wd} ${toPersianDigits(jd)} ${JALALI_MONTHS[jm - 1]}`;
  return includeYear ? `${base} ${toPersianDigits(jy)}` : base;
}

/** e.g. "۱۴ آذر" */
export function formatJalaliShortFa(iso: string): string {
  const { gy, gm, gd } = parseIsoDate(iso);
  const { jm, jd } = gregorianToJalali(gy, gm, gd);
  return `${toPersianDigits(jd)} ${JALALI_MONTHS[jm - 1]}`;
}

/** Relative label for upcoming days */
export function getRelativeDayLabel(iso: string): string {
  if (iso === TODAY_GREGORIAN) return 'امروز';
  if (iso === addDaysIso(TODAY_GREGORIAN, 1)) return 'فردا';
  if (iso === addDaysIso(TODAY_GREGORIAN, 2)) return 'پس‌فردا';
  return formatJalaliShortFa(iso);
}

export interface CalendarCell {
  jy: number;
  jm: number;
  jd: number;
  iso: string;
  weekdayIndex: number;
  isToday: boolean;
  isPast: boolean;
  isFriday: boolean;
}

/** Build a Jalali month grid with leading nulls for weekday offset */
export function buildJalaliMonthGrid(jy: number, jm: number): (CalendarCell | null)[] {
  const len = jalaliMonthLength(jy, jm);
  const firstG = jalaliToGregorian(jy, jm, 1);
  const firstIso = toIsoDate(firstG.gy, firstG.gm, firstG.gd);
  const offset = getPersianWeekdayIndex(firstIso);

  const cells: (CalendarCell | null)[] = Array.from({ length: offset }, () => null);
  for (let jd = 1; jd <= len; jd++) {
    const g = jalaliToGregorian(jy, jm, jd);
    const iso = toIsoDate(g.gy, g.gm, g.gd);
    const weekdayIndex = getPersianWeekdayIndex(iso);
    cells.push({
      jy,
      jm,
      jd,
      iso,
      weekdayIndex,
      isToday: iso === TODAY_GREGORIAN,
      isPast: iso < TODAY_GREGORIAN,
      isFriday: weekdayIndex === 6,
    });
  }
  return cells;
}

/** Generate half-hour or hour time slots for a staff member's working hours */
export function generateTimeSlots(startHour: number, endHour: number, durationMinutes: number): string[] {
  const step = durationMinutes >= 90 ? 60 : durationMinutes >= 45 ? 45 : 30;
  const slots: string[] = [];
  let cursor = startHour * 60;
  const end = endHour * 60 - Math.min(durationMinutes, 60);
  while (cursor <= end) {
    const h = Math.floor(cursor / 60);
    const m = cursor % 60;
    // Skip lunch break 13:30-14:30 if working full day
    if (!(startHour <= 10 && endHour >= 17 && cursor >= 13 * 60 + 30 && cursor < 14 * 60 + 30)) {
      slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
    }
    cursor += step;
  }
  return slots;
}

export function groupSlotsByPeriod(slots: string[]): {
  morning: string[];
  afternoon: string[];
  evening: string[];
} {
  const morning: string[] = [];
  const afternoon: string[] = [];
  const evening: string[] = [];
  for (const s of slots) {
    const h = Number(s.split(':')[0]);
    if (h < 12) morning.push(s);
    else if (h < 17) afternoon.push(s);
    else evening.push(s);
  }
  return { morning, afternoon, evening };
}

export const TODAY_JALALI = gregorianToJalali(2026, 12, 5);
export const TODAY_JALALI_SLASH = isoToJalaliSlash(TODAY_GREGORIAN);
