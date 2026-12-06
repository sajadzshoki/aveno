export type UserRole = 'customer' | 'business';

export type CustomerThemeId =
  | 'botanical'
  | 'ocean'
  | 'mint'
  | 'lavender'
  | 'coral'
  | 'sunset';

export type BusinessThemeId = 'pine' | 'indigo' | 'cedar';

export type ColorMode = 'light' | 'dark';

export type CategoryId =
  | 'auto'
  | 'education'
  | 'legal'
  | 'medical'
  | 'photography'
  | 'fitness';

export type ConsultationMode = 'in_person' | 'phone' | 'text' | 'online';

export type AcademicLevel =
  | 'elementary'
  | 'middle'
  | 'high'
  | 'konkur'
  | 'university';

export type AcademicField =
  | 'math'
  | 'science'
  | 'humanities'
  | 'art'
  | 'languages'
  | 'technical';

export type BookingStatus = 'pending' | 'upcoming' | 'completed' | 'cancelled';

/** Exact required Persian financial statuses */
export type PaymentStatus =
  | 'deposit_paid' // بیعانه پرداخت‌شده
  | 'settled'      // تسویه‌شده
  | 'cancelled'    // لغوشده
  | 'refunded';    // بازپرداخت‌شده

export interface CustomerPublicIdentity {
  id: string;
  publicName: string;
  username: string;
  phone: string;
  email: string;
  avatarTone: string;
  avatarUrl?: string;
}

/** Private casualName exists ONLY on the authenticated customer's private account */
export interface CustomerAccount extends CustomerPublicIdentity {
  casualName: string; // Strictly visible ONLY to account owner
  city?: string;
  birthYear?: string;
  hasSetCasualName: boolean;
}

export interface BusinessOwnerAccount {
  id: string;
  username: string;
  phone: string;
  email: string;
  activeBusinessId: string;
}

export interface SubcategoryDef {
  id: string;
  label: string;
}

export interface CategoryDef {
  id: CategoryId;
  label: string;
  shortLabel: string;
  icon: string;
  tintLight: string;
  tintDark: string;
  accentColor: string;
  subcategories: SubcategoryDef[];
  supportsModes?: boolean;
  supportsAcademicFilters?: boolean;
}

export interface WorkingDay {
  dayIndex: number; // 0 = شنبه ... 6 = جمعه
  dayName: string;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  subcategoryId: string;
  description: string;
  durationMinutes: number;
  price: number; // Toman
  depositPercent: number; // e.g. 20, 30
  modes: ConsultationMode[];
  isActive: boolean;
  // Optional academic metadata for education category
  academicLevels?: AcademicLevel[];
  academicField?: AcademicField;
  subject?: string;
  popularityCount: number;
}

export interface StaffMember {
  id: string;
  name: string;
  specialty: string;
  bio: string;
  avatarTone: string;
  avatarUrl?: string;
  serviceIds: string[];
  workingDays: number[]; // 0 = شنبه ... 6 = جمعه
  startHour: number;
  endHour: number;
  isAvailable: boolean;
  baseRating: number;
  baseSatisfaction: number; // 0-100
  baseReviewCount: number;
}

export interface Business {
  id: string;
  name: string;
  username: string;
  categoryId: CategoryId;
  city: string;
  neighborhood: string;
  address: string;
  phone: string;
  email: string;
  coverImage: string;
  logoTone: string;
  isVerified: boolean;
  isAcceptingBookings: boolean;
  estimatedWaitMinutes: number;
  cancellationPolicy: string;
  freeCancelHours: number;
  baseRating: number;
  baseSatisfaction: number;
  baseReviewCount: number;
  workingHours: WorkingDay[];
  services: ServiceItem[];
  staff: StaffMember[];
}

export interface Booking {
  id: string;
  trackingCode: string;
  businessId: string;
  businessName: string;
  categoryId: CategoryId;
  serviceId: string;
  serviceTitle: string;
  staffId: string;
  staffName: string;
  staffSpecialty: string;
  /** Strictly public customer identity — casualName is NEVER stored on bookings */
  customer: CustomerPublicIdentity;
  mode: ConsultationMode;
  dateGregorian: string; // YYYY-MM-DD
  dateJalali: string;    // e.g. 1405/09/14
  timeSlot: string;      // e.g. "10:30"
  durationMinutes: number;
  estimatedWaitMinutes: number;
  totalPrice: number;
  depositAmount: number;
  paidAmount: number;
  remainingAmount: number;
  refundedAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  note?: string;
  cancellationPolicy: string;
  cancelledAt?: string;
  cancelReason?: string;
  createdAt: string;
  reviewId?: string;
}

export interface Transaction {
  id: string;
  referenceCode: string;
  bookingId: string;
  trackingCode: string;
  businessId: string;
  businessName: string;
  serviceTitle: string;
  staffName: string;
  /** Strictly public identity — never casualName */
  customerPublicName: string;
  customerUsername: string;
  customerPhone: string;
  type: 'deposit' | 'settlement' | 'refund';
  status: PaymentStatus;
  amount: number;
  dateJalali: string;
  time: string;
  methodLabel: string;
  isSimulated: true;
}

export interface Review {
  id: string;
  bookingId: string;
  businessId: string;
  staffId: string;
  staffName: string;
  serviceTitle: string;
  /** Strictly public name & username — never casualName */
  authorPublicName: string;
  authorUsername: string;
  rating: number; // 1-5
  staffRating: number; // 1-5
  comment: string;
  tags: string[];
  dateJalali: string;
  isVerifiedBooking: boolean;
}

export interface SearchFilters {
  query: string;
  categoryId: CategoryId | 'all';
  subcategoryId: string | 'all';
  city: string | 'all';
  mode: ConsultationMode | 'all';
  academicLevel: AcademicLevel | 'all';
  academicField: AcademicField | 'all';
  subject: string | 'all';
  minPrice: number | null;
  maxPrice: number | null;
  minSatisfaction: number; // 0, 85, 90, 95
  availability: 'all' | 'today' | 'tomorrow' | 'week' | 'morning' | 'afternoon';
  sortBy: 'satisfaction' | 'price_asc' | 'price_desc' | 'wait_asc' | 'reviews';
}

export type CustomerTab = 'home' | 'search' | 'bookings' | 'profile';
export type BusinessTab = 'home' | 'bookings' | 'services' | 'finance' | 'profile';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  detail?: string;
}

export interface UsageStats {
  categoryCounts: Record<CategoryId, number>;
  serviceCounts: Record<string, number>;
}
