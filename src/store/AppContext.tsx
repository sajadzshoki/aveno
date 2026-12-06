import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  Booking,
  Business,
  BusinessOwnerAccount,
  BusinessTab,
  BusinessThemeId,
  CategoryId,
  ColorMode,
  ConsultationMode,
  CustomerAccount,
  CustomerPublicIdentity,
  CustomerTab,
  CustomerThemeId,
  Review,
  SearchFilters,
  ServiceItem,
  StaffMember,
  ToastMessage,
  Transaction,
  UsageStats,
  UserRole,
} from '../types';
import {
  DEFAULT_BUSINESS_OWNER,
  DEFAULT_CUSTOMER_ACCOUNT,
  INITIAL_BOOKINGS,
  INITIAL_BUSINESSES,
  INITIAL_REVIEWS,
  INITIAL_TRANSACTIONS,
  INITIAL_USAGE_STATS,
} from '../data/seed';
import { clearPersistedState, loadPersistedState, savePersistedState } from '../services/storage';
import {
  addDaysIso,
  generateTimeSlots,
  getPersianWeekdayIndex,
  isoToJalaliSlash,
  TODAY_GREGORIAN,
  TODAY_JALALI_SLASH,
} from '../utils/jalali';
import { generateSimRefCode, generateTrackingCode } from '../utils/persian';

export const DEFAULT_SEARCH_FILTERS: SearchFilters = {
  query: '',
  categoryId: 'all',
  subcategoryId: 'all',
  city: 'all',
  mode: 'all',
  academicLevel: 'all',
  academicField: 'all',
  subject: 'all',
  minPrice: null,
  maxPrice: null,
  minSatisfaction: 0,
  availability: 'all',
  sortBy: 'satisfaction',
};

interface PersistedState {
  role: UserRole;
  isAuthenticated: boolean;
  needsCasualNameSetup: boolean;
  customerTheme: CustomerThemeId;
  businessTheme: BusinessThemeId;
  colorMode: ColorMode;
  customerAccount: CustomerAccount;
  businessOwner: BusinessOwnerAccount;
  businesses: Business[];
  bookings: Booking[];
  transactions: Transaction[];
  reviews: Review[];
  usageStats: UsageStats;
  selectedCity: string;
}

export interface ComputedRating {
  rating: number;
  satisfaction: number;
  reviewCount: number;
}

export interface BookingCreateInput {
  businessId: string;
  serviceId: string;
  staffId: string;
  mode: ConsultationMode;
  dateGregorian: string;
  timeSlot: string;
  note?: string;
  referenceCode: string;
  paymentTime: string;
  payFull?: boolean;
}

interface AppContextValue {
  // Core state
  role: UserRole;
  isAuthenticated: boolean;
  needsCasualNameSetup: boolean;
  customerTheme: CustomerThemeId;
  businessTheme: BusinessThemeId;
  colorMode: ColorMode;
  customerAccount: CustomerAccount;
  businessOwner: BusinessOwnerAccount;
  activeBusiness: Business;
  businesses: Business[];
  bookings: Booking[];
  transactions: Transaction[];
  reviews: Review[];
  usageStats: UsageStats;
  selectedCity: string;

  // Navigation & overlays
  customerTab: CustomerTab;
  businessTab: BusinessTab;
  selectedBusinessId: string | null;
  searchFilters: SearchFilters;
  compareIds: string[];
  toasts: ToastMessage[];
  activeReceiptBookingId: string | null;
  activeReceiptTxId: string | null;

  // Role & theme setters (instant visual switch!)
  setRole: (role: UserRole) => void;
  setCustomerTheme: (theme: CustomerThemeId) => void;
  setBusinessTheme: (theme: BusinessThemeId) => void;
  setColorMode: (mode: ColorMode) => void;
  toggleColorMode: () => void;
  setSelectedCity: (city: string) => void;

  // Auth
  loginAsCustomer: (input: {
    phone: string;
    username: string;
    email: string;
    publicName?: string;
    city?: string;
    birthYear?: string;
    isNewRegistration?: boolean;
    skipCasualPrompt?: boolean;
  }) => void;
  loginAsBusiness: (input: {
    phone: string;
    username: string;
    email: string;
    businessId?: string;
    newBusinessName?: string;
    categoryId?: CategoryId;
  }) => void;
  completeCasualNameSetup: (casualName: string) => void;
  logout: () => void;
  updateCustomerProfile: (patch: Partial<CustomerAccount>) => void;
  setActiveBusinessId: (businessId: string) => void;

  // Navigation helpers
  setCustomerTab: (tab: CustomerTab) => void;
  setBusinessTab: (tab: BusinessTab) => void;
  openBusinessProfile: (businessId: string) => void;
  closeBusinessProfile: () => void;
  navigateToSearch: (patch?: Partial<SearchFilters>) => void;
  setSearchFilters: React.Dispatch<React.SetStateAction<SearchFilters>>;
  resetSearchFilters: () => void;
  toggleCompare: (businessId: string) => void;
  clearCompare: () => void;
  openReceipt: (opts: { bookingId?: string; txId?: string }) => void;
  closeReceipt: () => void;

  // Toast helpers
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Dynamic rating & slot helpers
  getBusinessRating: (businessId: string) => ComputedRating;
  getStaffRating: (businessId: string, staffId: string) => ComputedRating;
  getAvailableSlots: (businessId: string, staffId: string, dateIso: string, durationMinutes: number) => string[];
  getBookedSlots: (businessId: string, staffId: string, dateIso: string) => string[];
  getNextAvailableSlot: (business: Business) => { dateIso: string; slot: string; staffName: string } | null;
  getMinServicePrice: (business: Business) => number;
  getMaxServicePrice: (business: Business) => number;

  // Booking & Transaction actions
  createBooking: (input: BookingCreateInput) => { booking: Booking; transaction: Transaction };
  settleBookingRemaining: (bookingId: string, refCode?: string, time?: string, byBusiness?: boolean) => Transaction | null;
  cancelBooking: (bookingId: string, reason: string, refundDeposit: boolean) => void;
  confirmBooking: (bookingId: string) => void;
  completeBooking: (bookingId: string) => void;

  // Reviews
  submitReview: (input: {
    bookingId: string;
    rating: number;
    staffRating: number;
    comment: string;
    tags: string[];
  }) => Review | null;

  // Business management CRUD
  updateBusinessProfile: (businessId: string, patch: Partial<Business>) => void;
  addService: (businessId: string, service: Omit<ServiceItem, 'id' | 'popularityCount'>) => void;
  updateService: (businessId: string, serviceId: string, patch: Partial<ServiceItem>) => void;
  deleteService: (businessId: string, serviceId: string) => void;
  addStaff: (
    businessId: string,
    staff: Omit<StaffMember, 'id' | 'baseRating' | 'baseSatisfaction' | 'baseReviewCount'>
  ) => void;
  updateStaff: (businessId: string, staffId: string, patch: Partial<StaffMember>) => void;
  deleteStaff: (businessId: string, staffId: string) => void;

  // Usage tracking & reset
  trackCategoryVisit: (categoryId: CategoryId) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function buildDefaultState(): PersistedState {
  return {
    role: 'customer',
    isAuthenticated: false,
    needsCasualNameSetup: false,
    customerTheme: 'botanical',
    businessTheme: 'pine',
    colorMode: 'light',
    customerAccount: DEFAULT_CUSTOMER_ACCOUNT,
    businessOwner: DEFAULT_BUSINESS_OWNER,
    businesses: INITIAL_BUSINESSES,
    bookings: INITIAL_BOOKINGS,
    transactions: INITIAL_TRANSACTIONS,
    reviews: INITIAL_REVIEWS,
    usageStats: INITIAL_USAGE_STATS,
    selectedCity: 'همه شهرها',
  };
}

/** Extract strictly public identity — strips private casualName! */
function toPublicIdentity(account: CustomerAccount): CustomerPublicIdentity {
  return {
    id: account.id,
    publicName: account.publicName,
    username: account.username,
    phone: account.phone,
    email: account.email,
    avatarTone: account.avatarTone,
    avatarUrl: account.avatarUrl,
  };
}

function nowTimeStr(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo<PersistedState>(() => {
    const saved = loadPersistedState<PersistedState>();
    if (saved && Array.isArray(saved.businesses) && saved.businesses.length > 0) {
      return { ...buildDefaultState(), ...saved };
    }
    return buildDefaultState();
  }, []);

  const [role, setRoleState] = useState<UserRole>(initial.role);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(initial.isAuthenticated);
  const [needsCasualNameSetup, setNeedsCasualNameSetup] = useState<boolean>(initial.needsCasualNameSetup);
  const [customerTheme, setCustomerTheme] = useState<CustomerThemeId>(initial.customerTheme);
  const [businessTheme, setBusinessTheme] = useState<BusinessThemeId>(initial.businessTheme);
  const [colorMode, setColorMode] = useState<ColorMode>(initial.colorMode);
  const [customerAccount, setCustomerAccount] = useState<CustomerAccount>(initial.customerAccount);
  const [businessOwner, setBusinessOwner] = useState<BusinessOwnerAccount>(initial.businessOwner);
  const [businesses, setBusinesses] = useState<Business[]>(initial.businesses);
  const [bookings, setBookings] = useState<Booking[]>(initial.bookings);
  const [transactions, setTransactions] = useState<Transaction[]>(initial.transactions);
  const [reviews, setReviews] = useState<Review[]>(initial.reviews);
  const [usageStats, setUsageStats] = useState<UsageStats>(initial.usageStats);
  const [selectedCity, setSelectedCity] = useState<string>(initial.selectedCity);

  // Ephemeral UI state
  const [customerTab, setCustomerTab] = useState<CustomerTab>('home');
  const [businessTab, setBusinessTab] = useState<BusinessTab>('home');
  const [selectedBusinessId, setSelectedBusinessId] = useState<string | null>(null);
  const [searchFilters, setSearchFilters] = useState<SearchFilters>(DEFAULT_SEARCH_FILTERS);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [activeReceiptBookingId, setActiveReceiptBookingId] = useState<string | null>(null);
  const [activeReceiptTxId, setActiveReceiptTxId] = useState<string | null>(null);

  // Apply theme tokens immediately on <html> whenever role, theme, or mode changes
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-role', role);
    root.setAttribute('data-theme', role === 'customer' ? customerTheme : businessTheme);
    root.setAttribute('data-mode', colorMode);
  }, [role, customerTheme, businessTheme, colorMode]);

  // Persist state locally
  useEffect(() => {
    savePersistedState<PersistedState>({
      role,
      isAuthenticated,
      needsCasualNameSetup,
      customerTheme,
      businessTheme,
      colorMode,
      customerAccount,
      businessOwner,
      businesses,
      bookings,
      transactions,
      reviews,
      usageStats,
      selectedCity,
    });
  }, [
    role,
    isAuthenticated,
    needsCasualNameSetup,
    customerTheme,
    businessTheme,
    colorMode,
    customerAccount,
    businessOwner,
    businesses,
    bookings,
    transactions,
    reviews,
    usageStats,
    selectedCity,
  ]);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-1), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const setRole = useCallback((nextRole: UserRole) => {
    setRoleState(nextRole);
    setSelectedBusinessId(null);
  }, []);

  const toggleColorMode = useCallback(() => {
    setColorMode((m) => (m === 'light' ? 'dark' : 'light'));
  }, []);

  const activeBusiness = useMemo(() => {
    return (
      businesses.find((b) => b.id === businessOwner.activeBusinessId) ??
      businesses[0]
    );
  }, [businesses, businessOwner.activeBusinessId]);

  // Auth flows
  const loginAsCustomer = useCallback(
    (input: {
      phone: string;
      username: string;
      email: string;
      publicName?: string;
      city?: string;
      birthYear?: string;
      isNewRegistration?: boolean;
      skipCasualPrompt?: boolean;
    }) => {
      const cleanUsername = input.username.trim().replace(/^@/, '') || 'sara_mohammadi';
      const isDefaultDemo =
        cleanUsername === DEFAULT_CUSTOMER_ACCOUNT.username && input.skipCasualPrompt;

      if (isDefaultDemo) {
        setCustomerAccount((prev) => ({
          ...prev,
          hasSetCasualName: true,
        }));
        setRoleState('customer');
        setIsAuthenticated(true);
        setNeedsCasualNameSetup(false);
        setCustomerTab('home');
        pushToast({
          type: 'success',
          title: `خوش برگشتی ${customerAccount.casualName || 'دوست عزیز'}`,
          detail: 'ورود آزمایشی به حساب کاربری انجام شد.',
        });
        return;
      }

      const nextAccount: CustomerAccount = {
        ...customerAccount,
        phone: input.phone,
        username: cleanUsername,
        email: input.email.trim(),
        publicName: input.publicName?.trim() || customerAccount.publicName,
        city: input.city?.trim() || customerAccount.city,
        birthYear: input.birthYear?.trim() || customerAccount.birthYear,
        hasSetCasualName: input.skipCasualPrompt ? true : false,
        casualName: input.skipCasualPrompt ? customerAccount.casualName : '',
      };

      setCustomerAccount(nextAccount);
      setRoleState('customer');
      setIsAuthenticated(true);
      setNeedsCasualNameSetup(!input.skipCasualPrompt);
      setCustomerTab('home');
    },
    [customerAccount, pushToast]
  );

  const completeCasualNameSetup = useCallback(
    (casualName: string) => {
      const trimmed = casualName.trim();
      if (!trimmed) return;
      setCustomerAccount((prev) => ({
        ...prev,
        casualName: trimmed,
        hasSetCasualName: true,
      }));
      setNeedsCasualNameSetup(false);
      pushToast({
        type: 'success',
        title: `سلام ${trimmed}!`,
        detail: 'اسم خودمونی شما به‌صورت کاملاً خصوصی ذخیره شد.',
      });
    },
    [pushToast]
  );

  const loginAsBusiness = useCallback(
    (input: {
      phone: string;
      username: string;
      email: string;
      businessId?: string;
      newBusinessName?: string;
      categoryId?: CategoryId;
    }) => {
      const targetId = input.businessId || businessOwner.activeBusinessId || 'biz-aria-clinic';
      if (input.newBusinessName?.trim()) {
        setBusinesses((prev) =>
          prev.map((b) =>
            b.id === targetId
              ? {
                  ...b,
                  name: input.newBusinessName!.trim(),
                  categoryId: input.categoryId || b.categoryId,
                  phone: input.phone || b.phone,
                  email: input.email || b.email,
                }
              : b
          )
        );
      }
      setBusinessOwner((prev) => ({
        ...prev,
        phone: input.phone || prev.phone,
        username: input.username.trim().replace(/^@/, '') || prev.username,
        email: input.email.trim() || prev.email,
        activeBusinessId: targetId,
      }));
      setRoleState('business');
      setIsAuthenticated(true);
      setNeedsCasualNameSetup(false);
      setBusinessTab('home');
      pushToast({
        type: 'success',
        title: 'ورود به پنل کسب‌وکار انجام شد',
        detail: 'می‌توانید نوبت‌ها، خدمات، کارکنان و امور مالی را مدیریت کنید.',
      });
    },
    [businessOwner.activeBusinessId, pushToast]
  );

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    setNeedsCasualNameSetup(false);
    setSelectedBusinessId(null);
    pushToast({
      type: 'info',
      title: 'از حساب خود خارج شدید',
    });
  }, [pushToast]);

  const updateCustomerProfile = useCallback(
    (patch: Partial<CustomerAccount>) => {
      setCustomerAccount((prev) => {
        const updated = { ...prev, ...patch };
        // Also sync public identity on customer's bookings (NEVER casualName!)
        if (
          patch.publicName !== undefined ||
          patch.username !== undefined ||
          patch.phone !== undefined ||
          patch.email !== undefined ||
          patch.avatarTone !== undefined
        ) {
          const pub = toPublicIdentity(updated);
          setBookings((bks) =>
            bks.map((b) => (b.customer.id === updated.id ? { ...b, customer: pub } : b))
          );
        }
        return updated;
      });
      pushToast({ type: 'success', title: 'تغییرات پروفایل ذخیره شد' });
    },
    [pushToast]
  );

  const setActiveBusinessId = useCallback((businessId: string) => {
    setBusinessOwner((prev) => ({ ...prev, activeBusinessId: businessId }));
  }, []);

  // Navigation helpers
  const openBusinessProfile = useCallback(
    (businessId: string) => {
      setSelectedBusinessId(businessId);
      const biz = businesses.find((b) => b.id === businessId);
      if (biz) {
        setUsageStats((prev) => ({
          ...prev,
          categoryCounts: {
            ...prev.categoryCounts,
            [biz.categoryId]: (prev.categoryCounts[biz.categoryId] || 0) + 1,
          },
        }));
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [businesses]
  );

  const closeBusinessProfile = useCallback(() => {
    setSelectedBusinessId(null);
  }, []);

  const navigateToSearch = useCallback((patch?: Partial<SearchFilters>) => {
    setSelectedBusinessId(null);
    setSearchFilters({
      ...DEFAULT_SEARCH_FILTERS,
      ...(patch || {}),
    });
    setCustomerTab('search');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const resetSearchFilters = useCallback(() => {
    setSearchFilters(DEFAULT_SEARCH_FILTERS);
  }, []);

  const toggleCompare = useCallback(
    (businessId: string) => {
      setCompareIds((prev) => {
        if (prev.includes(businessId)) {
          return prev.filter((id) => id !== businessId);
        }
        if (prev.length >= 3) {
          pushToast({
            type: 'warning',
            title: 'حداکثر ۳ ارائه‌دهنده قابل مقایسه هستند',
            detail: 'برای افزودن مورد جدید، یکی را حذف کنید.',
          });
          return prev;
        }
        return [...prev, businessId];
      });
    },
    [pushToast]
  );

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const openReceipt = useCallback((opts: { bookingId?: string; txId?: string }) => {
    setActiveReceiptBookingId(opts.bookingId ?? null);
    setActiveReceiptTxId(opts.txId ?? null);
  }, []);

  const closeReceipt = useCallback(() => {
    setActiveReceiptBookingId(null);
    setActiveReceiptTxId(null);
  }, []);

  // Seed review IDs set so newly submitted user reviews dynamically adjust rating
  const seedReviewIds = useMemo(() => new Set(INITIAL_REVIEWS.map((r) => r.id)), []);

  const getBusinessRating = useCallback(
    (businessId: string): ComputedRating => {
      const biz = businesses.find((b) => b.id === businessId);
      if (!biz) return { rating: 4.5, satisfaction: 90, reviewCount: 0 };
      const addedReviews = reviews.filter(
        (r) => r.businessId === businessId && !seedReviewIds.has(r.id)
      );
      if (addedReviews.length === 0) {
        return {
          rating: biz.baseRating,
          satisfaction: biz.baseSatisfaction,
          reviewCount: biz.baseReviewCount,
        };
      }
      const totalCount = biz.baseReviewCount + addedReviews.length;
      const sumRating =
        biz.baseRating * biz.baseReviewCount +
        addedReviews.reduce((acc, r) => acc + r.rating, 0);
      const sumSat =
        biz.baseSatisfaction * biz.baseReviewCount +
        addedReviews.reduce((acc, r) => acc + r.rating * 20, 0);
      return {
        rating: Number((sumRating / totalCount).toFixed(1)),
        satisfaction: Math.round(sumSat / totalCount),
        reviewCount: totalCount,
      };
    },
    [businesses, reviews, seedReviewIds]
  );

  const getStaffRating = useCallback(
    (businessId: string, staffId: string): ComputedRating => {
      const biz = businesses.find((b) => b.id === businessId);
      const stf = biz?.staff.find((s) => s.id === staffId);
      if (!stf) return { rating: 4.7, satisfaction: 94, reviewCount: 0 };
      const addedReviews = reviews.filter(
        (r) => r.staffId === staffId && !seedReviewIds.has(r.id)
      );
      if (addedReviews.length === 0) {
        return {
          rating: stf.baseRating,
          satisfaction: stf.baseSatisfaction,
          reviewCount: stf.baseReviewCount,
        };
      }
      const totalCount = stf.baseReviewCount + addedReviews.length;
      const sumRating =
        stf.baseRating * stf.baseReviewCount +
        addedReviews.reduce((acc, r) => acc + r.staffRating, 0);
      const sumSat =
        stf.baseSatisfaction * stf.baseReviewCount +
        addedReviews.reduce((acc, r) => acc + r.staffRating * 20, 0);
      return {
        rating: Number((sumRating / totalCount).toFixed(1)),
        satisfaction: Math.round(sumSat / totalCount),
        reviewCount: totalCount,
      };
    },
    [businesses, reviews, seedReviewIds]
  );

  const getBookedSlots = useCallback(
    (businessId: string, staffId: string, dateIso: string): string[] => {
      return bookings
        .filter(
          (b) =>
            b.businessId === businessId &&
            b.staffId === staffId &&
            b.dateGregorian === dateIso &&
            b.status !== 'cancelled'
        )
        .map((b) => b.timeSlot);
    },
    [bookings]
  );

  const getAvailableSlots = useCallback(
    (businessId: string, staffId: string, dateIso: string, durationMinutes: number): string[] => {
      const biz = businesses.find((b) => b.id === businessId);
      const stf = biz?.staff.find((s) => s.id === staffId);
      if (!biz || !stf || !biz.isAcceptingBookings || !stf.isAvailable) return [];
      if (dateIso < TODAY_GREGORIAN) return [];
      const wd = getPersianWeekdayIndex(dateIso);
      const bizDay = biz.workingHours.find((d) => d.dayIndex === wd);
      if (!bizDay?.isOpen) return [];
      if (!stf.workingDays.includes(wd)) return [];
      const all = generateTimeSlots(stf.startHour, stf.endHour, durationMinutes);
      const booked = new Set(getBookedSlots(businessId, staffId, dateIso));
      return all.filter((slot) => !booked.has(slot));
    },
    [businesses, getBookedSlots]
  );

  const getNextAvailableSlot = useCallback(
    (business: Business): { dateIso: string; slot: string; staffName: string } | null => {
      if (!business.isAcceptingBookings) return null;
      const activeServices = business.services.filter((s) => s.isActive);
      const duration = activeServices[0]?.durationMinutes ?? 30;
      for (let offset = 0; offset < 10; offset++) {
        const iso = addDaysIso(TODAY_GREGORIAN, offset);
        for (const stf of business.staff) {
          if (!stf.isAvailable) continue;
          const slots = getAvailableSlots(business.id, stf.id, iso, duration);
          if (slots.length > 0) {
            return { dateIso: iso, slot: slots[0], staffName: stf.name };
          }
        }
      }
      return null;
    },
    [getAvailableSlots]
  );

  const getMinServicePrice = useCallback((business: Business): number => {
    const active = business.services.filter((s) => s.isActive);
    if (active.length === 0) return 0;
    return Math.min(...active.map((s) => s.price));
  }, []);

  const getMaxServicePrice = useCallback((business: Business): number => {
    const active = business.services.filter((s) => s.isActive);
    if (active.length === 0) return 0;
    return Math.max(...active.map((s) => s.price));
  }, []);

  // Create booking (strictly public customer identity stored!)
  const createBooking = useCallback(
    (input: BookingCreateInput) => {
      const biz = businesses.find((b) => b.id === input.businessId)!;
      const srv = biz.services.find((s) => s.id === input.serviceId)!;
      const stf = biz.staff.find((s) => s.id === input.staffId)!;

      const depositAmount = Math.round((srv.price * srv.depositPercent) / 100 / 1000) * 1000;
      const paidAmount = input.payFull ? srv.price : depositAmount;
      const remainingAmount = srv.price - paidAmount;
      const trackingCode = generateTrackingCode();
      const bookingId = `bk-${Date.now()}`;
      const pubCustomer = toPublicIdentity(customerAccount);

      const newBooking: Booking = {
        id: bookingId,
        trackingCode,
        businessId: biz.id,
        businessName: biz.name,
        categoryId: biz.categoryId,
        serviceId: srv.id,
        serviceTitle: srv.title,
        staffId: stf.id,
        staffName: stf.name,
        staffSpecialty: stf.specialty,
        customer: pubCustomer,
        mode: input.mode,
        dateGregorian: input.dateGregorian,
        dateJalali: isoToJalaliSlash(input.dateGregorian),
        timeSlot: input.timeSlot,
        durationMinutes: srv.durationMinutes,
        estimatedWaitMinutes: biz.estimatedWaitMinutes,
        totalPrice: srv.price,
        depositAmount,
        paidAmount,
        remainingAmount,
        refundedAmount: 0,
        status: 'upcoming',
        paymentStatus: input.payFull ? 'settled' : 'deposit_paid',
        note: input.note?.trim() || undefined,
        cancellationPolicy: biz.cancellationPolicy,
        createdAt: `${TODAY_JALALI_SLASH} - ${input.paymentTime}`,
      };

      const newTx: Transaction = {
        id: `tx-${Date.now()}`,
        referenceCode: input.referenceCode,
        bookingId,
        trackingCode,
        businessId: biz.id,
        businessName: biz.name,
        serviceTitle: srv.title,
        staffName: stf.name,
        customerPublicName: pubCustomer.publicName,
        customerUsername: pubCustomer.username,
        customerPhone: pubCustomer.phone,
        type: input.payFull ? 'settlement' : 'deposit',
        status: input.payFull ? 'settled' : 'deposit_paid',
        amount: paidAmount,
        dateJalali: TODAY_JALALI_SLASH,
        time: input.paymentTime,
        methodLabel: 'درگاه آزمایشی آوینو (شبیه‌سازی‌شده)',
        isSimulated: true,
      };

      setBookings((prev) => [newBooking, ...prev]);
      setTransactions((prev) => [newTx, ...prev]);
      setUsageStats((prev) => ({
        categoryCounts: {
          ...prev.categoryCounts,
          [biz.categoryId]: (prev.categoryCounts[biz.categoryId] || 0) + 3,
        },
        serviceCounts: {
          ...prev.serviceCounts,
          [srv.id]: (prev.serviceCounts[srv.id] || 0) + 2,
        },
      }));
      setBusinesses((prev) =>
        prev.map((b) =>
          b.id === biz.id
            ? {
                ...b,
                services: b.services.map((s) =>
                  s.id === srv.id ? { ...s, popularityCount: s.popularityCount + 1 } : s
                ),
              }
            : b
        )
      );

      return { booking: newBooking, transaction: newTx };
    },
    [businesses, customerAccount]
  );

  const settleBookingRemaining = useCallback(
    (bookingId: string, refCode?: string, time?: string, byBusiness = false): Transaction | null => {
      const target = bookings.find((b) => b.id === bookingId);
      if (!target || target.remainingAmount <= 0 || target.status === 'cancelled') return null;

      const settledTx: Transaction = {
        id: `tx-${Date.now()}`,
        referenceCode: refCode || generateSimRefCode(),
        bookingId: target.id,
        trackingCode: target.trackingCode,
        businessId: target.businessId,
        businessName: target.businessName,
        serviceTitle: target.serviceTitle,
        staffName: target.staffName,
        customerPublicName: target.customer.publicName,
        customerUsername: target.customer.username,
        customerPhone: target.customer.phone,
        type: 'settlement',
        status: 'settled',
        amount: target.remainingAmount,
        dateJalali: TODAY_JALALI_SLASH,
        time: time || nowTimeStr(),
        methodLabel: byBusiness
          ? 'ثبت تسویه حضوری توسط کسب‌وکار (آزمایشی)'
          : 'تسویه آنلاین آزمایشی (شبیه‌سازی‌شده)',
        isSimulated: true,
      };

      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                paidAmount: b.totalPrice,
                remainingAmount: 0,
                paymentStatus: 'settled',
              }
            : b
        )
      );
      setTransactions((prev) => [settledTx, ...prev]);
      pushToast({
        type: 'success',
        title: 'تسویه حساب آزمایشی ثبت شد',
        detail: 'وضعیت مالی نوبت به «تسویه‌شده» تغییر یافت.',
      });
      return settledTx;
    },
    [bookings, pushToast]
  );

  const cancelBooking = useCallback(
    (bookingId: string, reason: string, refundDeposit: boolean) => {
      const target = bookings.find((b) => b.id === bookingId);
      if (!target || target.status === 'cancelled') return;

      const refundAmt = refundDeposit ? target.paidAmount : 0;
      const nextPayStatus = refundDeposit && refundAmt > 0 ? 'refunded' : 'cancelled';

      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: 'cancelled',
                paymentStatus: nextPayStatus,
                refundedAmount: refundAmt,
                paidAmount: refundDeposit ? 0 : b.paidAmount,
                remainingAmount: 0,
                cancelledAt: TODAY_JALALI_SLASH,
                cancelReason: reason.trim() || 'لغو توسط کاربر',
              }
            : b
        )
      );

      if (refundDeposit && refundAmt > 0) {
        const refundTx: Transaction = {
          id: `tx-${Date.now()}`,
          referenceCode: generateSimRefCode(),
          bookingId: target.id,
          trackingCode: target.trackingCode,
          businessId: target.businessId,
          businessName: target.businessName,
          serviceTitle: target.serviceTitle,
          staffName: target.staffName,
          customerPublicName: target.customer.publicName,
          customerUsername: target.customer.username,
          customerPhone: target.customer.phone,
          type: 'refund',
          status: 'refunded',
          amount: refundAmt,
          dateJalali: TODAY_JALALI_SLASH,
          time: nowTimeStr(),
          methodLabel: 'بازپرداخت آزمایشی بیعانه (شبیه‌سازی‌شده)',
          isSimulated: true,
        };
        setTransactions((prev) => [refundTx, ...prev]);
      } else {
        setTransactions((prev) =>
          prev.map((t) => (t.bookingId === bookingId ? { ...t, status: 'cancelled' } : t))
        );
      }

      pushToast({
        type: 'info',
        title: 'نوبت لغو شد',
        detail:
          refundDeposit && refundAmt > 0
            ? 'بیعانه به‌صورت آزمایشی بازپرداخت شد و زمان نوبت آزاد گردید.'
            : 'زمان نوبت دوباره در تقویم آزاد شد.',
      });
    },
    [bookings, pushToast]
  );

  const confirmBooking = useCallback(
    (bookingId: string) => {
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: 'upcoming' } : b))
      );
      pushToast({ type: 'success', title: 'نوبت تأیید شد' });
    },
    [pushToast]
  );

  const completeBooking = useCallback(
    (bookingId: string) => {
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: 'completed' } : b))
      );
      pushToast({
        type: 'success',
        title: 'نوبت به وضعیت «انجام‌شده» تغییر یافت',
        detail: 'اکنون مشتری می‌تواند نظر و امتیاز خود را ثبت کند.',
      });
    },
    [pushToast]
  );

  // Reviews (strictly uses publicName + username, NEVER casualName!)
  const submitReview = useCallback(
    (input: {
      bookingId: string;
      rating: number;
      staffRating: number;
      comment: string;
      tags: string[];
    }): Review | null => {
      const target = bookings.find((b) => b.id === input.bookingId);
      if (!target || target.status !== 'completed' || target.reviewId) return null;

      const review: Review = {
        id: `rev-${Date.now()}`,
        bookingId: target.id,
        businessId: target.businessId,
        staffId: target.staffId,
        staffName: target.staffName,
        serviceTitle: target.serviceTitle,
        authorPublicName: customerAccount.publicName,
        authorUsername: customerAccount.username,
        rating: input.rating,
        staffRating: input.staffRating,
        comment: input.comment.trim(),
        tags: input.tags,
        dateJalali: TODAY_JALALI_SLASH,
        isVerifiedBooking: true,
      };

      setReviews((prev) => [review, ...prev]);
      setBookings((prev) =>
        prev.map((b) => (b.id === target.id ? { ...b, reviewId: review.id } : b))
      );
      pushToast({
        type: 'success',
        title: 'نظر شما با موفقیت ثبت شد',
        detail: 'امتیاز رضایت کسب‌وکار و متخصص به‌روزرسانی شد.',
      });
      return review;
    },
    [bookings, customerAccount.publicName, customerAccount.username, pushToast]
  );

  // Business CRUD
  const updateBusinessProfile = useCallback(
    (businessId: string, patch: Partial<Business>) => {
      setBusinesses((prev) =>
        prev.map((b) => (b.id === businessId ? { ...b, ...patch } : b))
      );
      if (patch.name) {
        setBookings((prev) =>
          prev.map((bk) => (bk.businessId === businessId ? { ...bk, businessName: patch.name! } : bk))
        );
      }
      pushToast({ type: 'success', title: 'اطلاعات کسب‌وکار ذخیره شد' });
    },
    [pushToast]
  );

  const addService = useCallback(
    (businessId: string, service: Omit<ServiceItem, 'id' | 'popularityCount'>) => {
      const newSrv: ServiceItem = {
        ...service,
        id: `srv-${Date.now()}`,
        popularityCount: 1,
      };
      setBusinesses((prev) =>
        prev.map((b) =>
          b.id === businessId ? { ...b, services: [...b.services, newSrv] } : b
        )
      );
      pushToast({ type: 'success', title: 'خدمت جدید اضافه شد' });
    },
    [pushToast]
  );

  const updateService = useCallback(
    (businessId: string, serviceId: string, patch: Partial<ServiceItem>) => {
      setBusinesses((prev) =>
        prev.map((b) =>
          b.id === businessId
            ? {
                ...b,
                services: b.services.map((s) => (s.id === serviceId ? { ...s, ...patch } : s)),
              }
            : b
        )
      );
      pushToast({ type: 'success', title: 'خدمت به‌روزرسانی شد' });
    },
    [pushToast]
  );

  const deleteService = useCallback(
    (businessId: string, serviceId: string) => {
      setBusinesses((prev) =>
        prev.map((b) =>
          b.id === businessId
            ? {
                ...b,
                services: b.services.filter((s) => s.id !== serviceId),
                staff: b.staff.map((st) => ({
                  ...st,
                  serviceIds: st.serviceIds.filter((id) => id !== serviceId),
                })),
              }
            : b
        )
      );
      pushToast({ type: 'info', title: 'خدمت حذف شد' });
    },
    [pushToast]
  );

  const addStaff = useCallback(
    (
      businessId: string,
      staff: Omit<StaffMember, 'id' | 'baseRating' | 'baseSatisfaction' | 'baseReviewCount'>
    ) => {
      const newStaff: StaffMember = {
        ...staff,
        id: `stf-${Date.now()}`,
        baseRating: 5.0,
        baseSatisfaction: 100,
        baseReviewCount: 0,
      };
      setBusinesses((prev) =>
        prev.map((b) =>
          b.id === businessId ? { ...b, staff: [...b.staff, newStaff] } : b
        )
      );
      pushToast({ type: 'success', title: 'عضو جدید تیم اضافه شد' });
    },
    [pushToast]
  );

  const updateStaff = useCallback(
    (businessId: string, staffId: string, patch: Partial<StaffMember>) => {
      setBusinesses((prev) =>
        prev.map((b) =>
          b.id === businessId
            ? {
                ...b,
                staff: b.staff.map((s) => (s.id === staffId ? { ...s, ...patch } : s)),
              }
            : b
        )
      );
      pushToast({ type: 'success', title: 'پروفایل کارمند به‌روزرسانی شد' });
    },
    [pushToast]
  );

  const deleteStaff = useCallback(
    (businessId: string, staffId: string) => {
      setBusinesses((prev) =>
        prev.map((b) =>
          b.id === businessId
            ? { ...b, staff: b.staff.filter((s) => s.id !== staffId) }
            : b
        )
      );
      pushToast({ type: 'info', title: 'کارمند حذف شد' });
    },
    [pushToast]
  );

  const trackCategoryVisit = useCallback((categoryId: CategoryId) => {
    setUsageStats((prev) => ({
      ...prev,
      categoryCounts: {
        ...prev.categoryCounts,
        [categoryId]: (prev.categoryCounts[categoryId] || 0) + 1,
      },
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    clearPersistedState();
    const def = buildDefaultState();
    setBusinesses(def.businesses);
    setBookings(def.bookings);
    setTransactions(def.transactions);
    setReviews(def.reviews);
    setUsageStats(def.usageStats);
    setCustomerAccount(def.customerAccount);
    setBusinessOwner(def.businessOwner);
    setSelectedCity(def.selectedCity);
    setCustomerTheme('botanical');
    setBusinessTheme('pine');
    setColorMode('light');
    setCompareIds([]);
    setSelectedBusinessId(null);
    pushToast({
      type: 'info',
      title: 'داده‌های نمونه بازنشانی شدند',
    });
  }, [pushToast]);

  const value: AppContextValue = {
    role,
    isAuthenticated,
    needsCasualNameSetup,
    customerTheme,
    businessTheme,
    colorMode,
    customerAccount,
    businessOwner,
    activeBusiness,
    businesses,
    bookings,
    transactions,
    reviews,
    usageStats,
    selectedCity,
    customerTab,
    businessTab,
    selectedBusinessId,
    searchFilters,
    compareIds,
    toasts,
    activeReceiptBookingId,
    activeReceiptTxId,
    setRole,
    setCustomerTheme,
    setBusinessTheme,
    setColorMode,
    toggleColorMode,
    setSelectedCity,
    loginAsCustomer,
    loginAsBusiness,
    completeCasualNameSetup,
    logout,
    updateCustomerProfile,
    setActiveBusinessId,
    setCustomerTab,
    setBusinessTab,
    openBusinessProfile,
    closeBusinessProfile,
    navigateToSearch,
    setSearchFilters,
    resetSearchFilters,
    toggleCompare,
    clearCompare,
    openReceipt,
    closeReceipt,
    pushToast,
    dismissToast,
    getBusinessRating,
    getStaffRating,
    getAvailableSlots,
    getBookedSlots,
    getNextAvailableSlot,
    getMinServicePrice,
    getMaxServicePrice,
    createBooking,
    settleBookingRemaining,
    cancelBooking,
    confirmBooking,
    completeBooking,
    submitReview,
    updateBusinessProfile,
    addService,
    updateService,
    deleteService,
    addStaff,
    updateStaff,
    deleteStaff,
    trackCategoryVisit,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
