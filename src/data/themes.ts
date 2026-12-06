import type { BusinessThemeId, CustomerThemeId } from '../types';

export interface ThemeOption<T extends string> {
  id: T;
  labelFa: string;
  labelEn: string;
  swatchPrimary: string;
  swatchSecondary: string;
  swatchCanvas: string;
}

export const CUSTOMER_THEMES: ThemeOption<CustomerThemeId>[] = [
  {
    id: 'botanical',
    labelFa: 'سبز گیاهی',
    labelEn: 'Botanical Green',
    swatchPrimary: '#1b7f5c',
    swatchSecondary: '#e07a5f',
    swatchCanvas: '#f5f9f6',
  },
  {
    id: 'ocean',
    labelFa: 'آبی اقیانوسی',
    labelEn: 'Ocean Blue',
    swatchPrimary: '#0e7490',
    swatchSecondary: '#22a086',
    swatchCanvas: '#f3f8fb',
  },
  {
    id: 'mint',
    labelFa: 'نعنایی تازه',
    labelEn: 'Fresh Mint',
    swatchPrimary: '#0d9478',
    swatchSecondary: '#3b82f6',
    swatchCanvas: '#f2fbf8',
  },
  {
    id: 'lavender',
    labelFa: 'اسطوخودوس',
    labelEn: 'Lavender',
    swatchPrimary: '#6d50b8',
    swatchSecondary: '#2ea08a',
    swatchCanvas: '#f7f5fb',
  },
  {
    id: 'coral',
    labelFa: 'مرجانی',
    labelEn: 'Coral',
    swatchPrimary: '#d95d47',
    swatchSecondary: '#1d8a72',
    swatchCanvas: '#fcf6f4',
  },
  {
    id: 'sunset',
    labelFa: 'غروب گرم',
    labelEn: 'Warm Sunset',
    swatchPrimary: '#c96a2b',
    swatchSecondary: '#2b7a69',
    swatchCanvas: '#fbf7f2',
  },
];

export const BUSINESS_THEMES: ThemeOption<BusinessThemeId>[] = [
  {
    id: 'pine',
    labelFa: 'سرو اقیانوسی',
    labelEn: 'Deep Pine',
    swatchPrimary: '#0f4c5c',
    swatchSecondary: '#c8643a',
    swatchCanvas: '#eef2f4',
  },
  {
    id: 'indigo',
    labelFa: 'لاجوردی کلاسیک',
    labelEn: 'Slate Indigo',
    swatchPrimary: '#2b3f73',
    swatchSecondary: '#c77d2e',
    swatchCanvas: '#f0f1f6',
  },
  {
    id: 'cedar',
    labelFa: 'زیتون سنگی',
    labelEn: 'Stone Cedar',
    swatchPrimary: '#48593c',
    swatchSecondary: '#b85d3b',
    swatchCanvas: '#f3f2ee',
  },
];

export const AVATAR_TONES: Record<string, { bg: string; fg: string; label: string }> = {
  sage: { bg: 'linear-gradient(135deg, #2d8a6a 0%, #185e47 100%)', fg: '#ffffff', label: 'سبز مریم‌گلی' },
  ocean: { bg: 'linear-gradient(135deg, #1b8aa8 0%, #0e586e 100%)', fg: '#ffffff', label: 'آبی دریا' },
  coral: { bg: 'linear-gradient(135deg, #e0725c 0%, #b54531 100%)', fg: '#ffffff', label: 'مرجانی' },
  lavender: { bg: 'linear-gradient(135deg, #7e61c7 0%, #503794 100%)', fg: '#ffffff', label: 'اسطوخودوس' },
  amber: { bg: 'linear-gradient(135deg, #d48238 0%, #9c5319 100%)', fg: '#ffffff', label: 'کهربایی' },
  mint: { bg: 'linear-gradient(135deg, #1aa589 0%, #0d6e5a 100%)', fg: '#ffffff', label: 'نعنایی' },
  pine: { bg: 'linear-gradient(135deg, #186275 0%, #0c3945 100%)', fg: '#ffffff', label: 'سرو تیره' },
  rose: { bg: 'linear-gradient(135deg, #c9647a 0%, #8f394c 100%)', fg: '#ffffff', label: 'رز طبیعی' },
  olive: { bg: 'linear-gradient(135deg, #6b7d4e 0%, #42502e 100%)', fg: '#ffffff', label: 'زیتونی' },
  clay: { bg: 'linear-gradient(135deg, #b86a4c 0%, #7d3e28 100%)', fg: '#ffffff', label: 'سفالی' },
};

export const AVATAR_TONE_KEYS = Object.keys(AVATAR_TONES);
