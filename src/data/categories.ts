import type { AcademicField, AcademicLevel, CategoryDef, CategoryId, ConsultationMode } from '../types';

export const CATEGORIES: CategoryDef[] = [
  {
    id: 'medical',
    label: 'پزشکی و درمان',
    shortLabel: 'پزشکی',
    icon: 'Stethoscope',
    tintLight: '#E3F4EE',
    tintDark: 'rgba(52, 179, 132, 0.16)',
    accentColor: '#1B7F5C',
    supportsModes: true,
    subcategories: [
      { id: 'clinics', label: 'کلینیک‌ها' },
      { id: 'doctors', label: 'پزشکان عمومی' },
      { id: 'specialists', label: 'متخصصین' },
      { id: 'dental', label: 'دندانپزشکی' },
      { id: 'online_med', label: 'مشاوره آنلاین' },
    ],
  },
  {
    id: 'auto',
    label: 'خودرو و حمل‌ونقل',
    shortLabel: 'خودرو',
    icon: 'Car',
    tintLight: '#E3EFF6',
    tintDark: 'rgba(41, 182, 214, 0.16)',
    accentColor: '#0E7490',
    subcategories: [
      { id: 'car_repair', label: 'تعمیر خودرو' },
      { id: 'car_maintenance', label: 'سرویس و نگهداری' },
      { id: 'transport', label: 'حمل‌ونقل و امداد' },
      { id: 'vehicle_services', label: 'خدمات خودرویی' },
    ],
  },
  {
    id: 'education',
    label: 'آموزش',
    shortLabel: 'آموزش',
    icon: 'GraduationCap',
    tintLight: '#EDE8F8',
    tintDark: 'rgba(163, 134, 242, 0.16)',
    accentColor: '#6D50B8',
    supportsAcademicFilters: true,
    supportsModes: true,
    subcategories: [
      { id: 'academic', label: 'آموزش تحصیلی' },
      { id: 'music', label: 'موسیقی' },
      { id: 'cooking', label: 'آشپزی' },
      { id: 'art', label: 'هنر' },
      { id: 'sewing', label: 'خیاطی و مد' },
      { id: 'languages', label: 'زبان‌ها' },
      { id: 'skills', label: 'مهارت‌های حرفه‌ای' },
    ],
  },
  {
    id: 'legal',
    label: 'مشاوره حقوقی',
    shortLabel: 'حقوقی',
    icon: 'Scale',
    tintLight: '#F7EFE5',
    tintDark: 'rgba(238, 147, 82, 0.16)',
    accentColor: '#B56224',
    supportsModes: true,
    subcategories: [
      { id: 'legal_general', label: 'مشاوره حقوقی' },
      { id: 'legal_online', label: 'مشاوره آنلاین' },
      { id: 'legal_in_person', label: 'مشاوره حضوری' },
    ],
  },
  {
    id: 'photography',
    label: 'عکاسی',
    shortLabel: 'عکاسی',
    icon: 'Camera',
    tintLight: '#FBEAE6',
    tintDark: 'rgba(242, 130, 108, 0.16)',
    accentColor: '#D05A45',
    subcategories: [
      { id: 'portrait', label: 'عکاسی پرتره' },
      { id: 'wedding', label: 'عکاسی عروسی' },
      { id: 'events', label: 'رویدادها' },
      { id: 'commercial', label: 'عکاسی تبلیغاتی' },
    ],
  },
  {
    id: 'fitness',
    label: 'ورزش و سلامت',
    shortLabel: 'ورزش',
    icon: 'HeartPulse',
    tintLight: '#E1F5F0',
    tintDark: 'rgba(45, 212, 175, 0.16)',
    accentColor: '#0D9478',
    supportsModes: true,
    subcategories: [
      { id: 'personal_training', label: 'مربی خصوصی' },
      { id: 'fitness_general', label: 'تناسب اندام' },
      { id: 'nutrition', label: 'مشاوره تغذیه' },
      { id: 'wellness', label: 'خدمات تندرستی' },
    ],
  },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryDef> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
) as Record<CategoryId, CategoryDef>;

export const ACADEMIC_LEVELS: { id: AcademicLevel; label: string }[] = [
  { id: 'elementary', label: 'ابتدایی' },
  { id: 'middle', label: 'متوسطه اول' },
  { id: 'high', label: 'متوسطه دوم' },
  { id: 'konkur', label: 'کنکور' },
  { id: 'university', label: 'دانشگاهی' },
];

export const ACADEMIC_FIELDS: { id: AcademicField; label: string }[] = [
  { id: 'math', label: 'ریاضی و فیزیک' },
  { id: 'science', label: 'علوم تجربی' },
  { id: 'humanities', label: 'علوم انسانی' },
  { id: 'art', label: 'هنر و موسیقی' },
  { id: 'languages', label: 'زبان‌های خارجی' },
  { id: 'technical', label: 'فنی و مهارتی' },
];

export const ACADEMIC_SUBJECTS: string[] = [
  'ریاضی و فیزیک',
  'زیست و شیمی',
  'زبان انگلیسی (آیلتس)',
  'پیانو و سه‌تار',
  'نقاشی آبرنگ',
  'آشپزی ملل',
  'طراحی دوخت و خیاطی',
  'برنامه‌نویسی وب',
];

export const CONSULTATION_MODES: { id: ConsultationMode; label: string }[] = [
  { id: 'in_person', label: 'نوبت حضوری' },
  { id: 'phone', label: 'مشاوره تلفنی' },
  { id: 'text', label: 'مشاوره متنی' },
  { id: 'online', label: 'مشاوره آنلاین' },
];

export const CITIES: string[] = [
  'تهران',
  'اصفهان',
  'شیراز',
  'مشهد',
  'کرج',
];

export const REVIEW_TAGS: string[] = [
  'خوش‌برخورد',
  'وقت‌شناس',
  'کیفیت بالا',
  'محیط تمیز و آرام',
  'قیمت منصفانه',
  'توضیحات دقیق',
  'پاسخ‌گویی سریع',
];

export function getSubcategoryLabel(categoryId: CategoryId, subId: string): string {
  const cat = CATEGORY_MAP[categoryId];
  return cat?.subcategories.find((s) => s.id === subId)?.label ?? subId;
}
