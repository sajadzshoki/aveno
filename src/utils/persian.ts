const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

/** Convert all ASCII/Arabic digits in a string or number to Persian numerals */
export function toPersianDigits(input: string | number): string {
  return String(input)
    .replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)])
    .replace(/[٠-٩]/g, (d) => PERSIAN_DIGITS[ARABIC_DIGITS.indexOf(d)]);
}

/** Convert Persian/Arabic numerals to ASCII Latin digits for parsing/validation */
export function toLatinDigits(input: string): string {
  let out = input;
  PERSIAN_DIGITS.forEach((pd, i) => {
    out = out.split(pd).join(String(i));
  });
  ARABIC_DIGITS.forEach((ad, i) => {
    out = out.split(ad).join(String(i));
  });
  return out;
}

/** Format an integer Toman amount with Persian thousand separators (٬) */
export function formatNumberFa(amount: number): string {
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? '−' : '';
  const abs = Math.abs(rounded).toString();
  const grouped = abs.replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
  return sign + toPersianDigits(grouped);
}

export function formatToman(amount: number, showUnit = true): string {
  const formatted = formatNumberFa(amount);
  return showUnit ? `${formatted} تومان` : formatted;
}

/** Format compact Toman for KPI cards (e.g. ۱۲٫۴ میلیون تومان) */
export function formatCompactToman(amount: number): string {
  if (amount >= 1_000_000) {
    const m = amount / 1_000_000;
    const str = m % 1 === 0 ? String(m) : m.toFixed(1).replace('.', '٫');
    return `${toPersianDigits(str)} میلیون تومان`;
  }
  return formatToman(amount);
}

/** Format rating with Persian decimal mark (٫) */
export function formatRating(rating: number): string {
  return toPersianDigits(rating.toFixed(1).replace('.', '٫'));
}

/** Format percentage with Persian digits */
export function formatPercent(value: number): string {
  return `${toPersianDigits(Math.round(value))}٪`;
}

/** Normalize Iranian mobile phone to 09XXXXXXXXX (Latin digits) */
export function normalizeIranPhone(raw: string): string {
  const clean = toLatinDigits(raw).replace(/[\s\-()]/g, '');
  if (clean.startsWith('+989') && clean.length === 13) return '0' + clean.slice(3);
  if (clean.startsWith('00989') && clean.length === 14) return '0' + clean.slice(4);
  if (clean.startsWith('989') && clean.length === 12) return '0' + clean.slice(2);
  if (clean.startsWith('9') && clean.length === 10) return '0' + clean;
  return clean;
}

/** Validate Iranian mobile phone number (09XXXXXXXXX) */
export function isValidIranPhone(raw: string): boolean {
  const normalized = normalizeIranPhone(raw);
  return /^09\d{9}$/.test(normalized);
}

/** Display phone nicely with Persian digits: ۰۹۱۲ ۳۴۵ ۶۷۸۹ */
export function formatPhoneFa(raw: string): string {
  const n = normalizeIranPhone(raw);
  if (n.length === 11) {
    return toPersianDigits(`${n.slice(0, 4)} ${n.slice(4, 7)} ${n.slice(7)}`);
  }
  return toPersianDigits(raw);
}

/** Validate basic email */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/** Validate username (latin letters, numbers, underscore, 3-24 chars) */
export function isValidUsername(username: string): boolean {
  const clean = username.trim().replace(/^@/, '');
  return /^[a-zA-Z0-9_.]{3,24}$/.test(clean);
}

/** Format duration nicely in Persian */
export function formatDurationFa(minutes: number): string {
  if (minutes < 60) return `${toPersianDigits(minutes)} دقیقه`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (m === 0) return `${toPersianDigits(h)} ساعت`;
  return `${toPersianDigits(h)} ساعت و ${toPersianDigits(m)} دقیقه`;
}

/** Generate Persian-friendly booking tracking code */
export function generateTrackingCode(): string {
  const num = Math.floor(100000 + Math.random() * 899999);
  return `AV-${num}`;
}

/** Generate simulated payment gateway reference code */
export function generateSimRefCode(): string {
  const num = Math.floor(10000000 + Math.random() * 89999999);
  return `SIM-${num}`;
}

/** Extract clean 1-2 character Persian initials for avatars */
export function getInitials(name: string): string {
  const clean = name
    .replace(
      /^(دکتر|مهندس|استاد|وکیل|کلینیک تخصصی|کلینیک|مرکز تخصصی خودرو|مرکز دندانپزشکی|مرکز|استودیو عکاسی و نورپردازی|استودیو تندرستی و تغذیه|استودیو یوگا و آرامش|استودیو|آتلیه عکاسی|آتلیه|موسسه حقوقی|موسسه|آکادمی آموزش و موسیقی|آکادمی|آموزشگاه مهارتی و تحصیلی|آموزشگاه|دفتر وکالت و داوری|دفتر|اتوسرویس و حمل‌ونقل|اتوسرویس)\s+/g,
      ''
    )
    .trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'آ';
  if (parts.length === 1) return parts[0].slice(0, 2);
  return `${parts[0][0]}‌${parts[1][0]}`;
}

/** Format consultation mode label in Persian */
export function modeLabel(mode: string): string {
  switch (mode) {
    case 'in_person':
      return 'حضوری';
    case 'phone':
      return 'تلفنی';
    case 'text':
      return 'متنی';
    case 'online':
      return 'آنلاین';
    default:
      return mode;
  }
}

/** Exact required payment status labels */
export function paymentStatusLabel(status: string): string {
  switch (status) {
    case 'deposit_paid':
      return 'بیعانه پرداخت‌شده';
    case 'settled':
      return 'تسویه‌شده';
    case 'cancelled':
      return 'لغوشده';
    case 'refunded':
      return 'بازپرداخت‌شده';
    default:
      return status;
  }
}

export function bookingStatusLabel(status: string): string {
  switch (status) {
    case 'pending':
      return 'در انتظار تأیید';
    case 'upcoming':
      return 'پیش‌رو';
    case 'completed':
      return 'انجام‌شده';
    case 'cancelled':
      return 'لغوشده';
    default:
      return status;
  }
}
