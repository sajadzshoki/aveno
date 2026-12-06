import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  ChevronLeft,
  Clock,
  Lock,
  MapPin,
  Search,
  Star,
  ThumbsUp,
  TrendingUp,
} from 'lucide-react';
import type { CategoryId, ConsultationMode } from '../../types';
import {
  ACADEMIC_FIELDS,
  ACADEMIC_LEVELS,
  CATEGORIES,
  CATEGORY_MAP,
  CITIES,
} from '../../data/categories';
import { useApp } from '../../store/AppContext';
import { formatJalaliFullFa, getRelativeDayLabel, TODAY_GREGORIAN } from '../../utils/jalali';
import {
  formatPercent,
  formatRating,
  formatToman,
  modeLabel,
  toPersianDigits,
} from '../../utils/persian';
import { CategoryIcon } from '../../components/CategoryIcon';
import { ProviderCard } from '../../components/ProviderCard';
import { PaymentStatusBadge } from '../../components/StatusBadge';

export const CustomerHome: React.FC = () => {
  const {
    customerAccount,
    selectedCity,
    setSelectedCity,
    businesses,
    bookings,
    usageStats,
    colorMode,
    navigateToSearch,
    openBusinessProfile,
    setCustomerTab,
    openReceipt,
    getBusinessRating,
    trackCategoryVisit,
  } = useApp();

  const [quickQuery, setQuickQuery] = useState('');
  const [expandedCategory, setExpandedCategory] = useState<CategoryId | null>(null);

  const cityFilter = selectedCity === 'همه شهرها' ? 'all' : selectedCity;

  const filteredBusinesses = useMemo(() => {
    if (cityFilter === 'all') return businesses;
    return businesses.filter((b) => b.city === cityFilter);
  }, [businesses, cityFilter]);

  // Next upcoming appointment for this customer
  const nextBooking = useMemo(() => {
    return bookings
      .filter(
        (b) =>
          b.customer.id === customerAccount.id &&
          (b.status === 'upcoming' || b.status === 'pending')
      )
      .sort((a, b) =>
        `${a.dateGregorian} ${a.timeSlot}`.localeCompare(`${b.dateGregorian} ${b.timeSlot}`)
      )[0];
  }, [bookings, customerAccount.id]);

  // 1. Dynamic Most Frequently Used Services & Categories
  const frequentCategories = useMemo(() => {
    return [...CATEGORIES]
      .sort((a, b) => (usageStats.categoryCounts[b.id] || 0) - (usageStats.categoryCounts[a.id] || 0))
      .slice(0, 3);
  }, [usageStats.categoryCounts]);

  const frequentServices = useMemo(() => {
    const items = filteredBusinesses.flatMap((biz) =>
      biz.services
        .filter((s) => s.isActive)
        .map((srv) => ({
          business: biz,
          service: srv,
          score: (usageStats.serviceCounts[srv.id] || 0) * 50 + srv.popularityCount,
          userUses: usageStats.serviceCounts[srv.id] || 0,
        }))
    );
    return items.sort((a, b) => b.score - a.score).slice(0, 4);
  }, [filteredBusinesses, usageStats.serviceCounts]);

  // 2. Dynamic Highest Customer Satisfaction Categories & Services
  const topSatisfactionCategories = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const catBiz = businesses.filter((b) => b.categoryId === cat.id);
      const avgSat =
        catBiz.length > 0
          ? Math.round(
              catBiz.reduce((sum, b) => sum + getBusinessRating(b.id).satisfaction, 0) /
                catBiz.length
            )
          : 0;
      return { cat, avgSat };
    })
      .sort((a, b) => b.avgSat - a.avgSat)
      .slice(0, 3);
  }, [businesses, getBusinessRating]);

  const topSatisfactionProviders = useMemo(() => {
    return [...filteredBusinesses]
      .sort((a, b) => {
        const ra = getBusinessRating(a.id);
        const rb = getBusinessRating(b.id);
        if (rb.satisfaction !== ra.satisfaction) return rb.satisfaction - ra.satisfaction;
        return rb.rating - ra.rating;
      })
      .slice(0, 4);
  }, [filteredBusinesses, getBusinessRating]);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigateToSearch({ query: quickQuery.trim(), city: cityFilter });
  };

  const handleCategoryClick = (catId: CategoryId) => {
    trackCategoryVisit(catId);
    setExpandedCategory((prev) => (prev === catId ? null : catId));
  };

  const activeCatDef = expandedCategory ? CATEGORY_MAP[expandedCategory] : null;

  return (
    <div className="space-y-7 sm:space-y-8 animate-fade-up">
      {/* Greeting + City Selector + Search (calm, compact, minimal) */}
      <section className="space-y-4">
        <div className="flex items-start sm:items-center justify-between gap-3 flex-wrap">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold text-fg tracking-tight">
                سلام {customerAccount.casualName || customerAccount.publicName}
              </h1>
              {customerAccount.casualName && (
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-soft text-fg-subtle text-[10px] font-medium"
                  title="اسم خودمونی شما فقط برای خودتان نمایش داده می‌شود"
                >
                  <Lock className="w-2.5 h-2.5 text-brand" />
                  خصوصی
                </span>
              )}
            </div>
            <p className="text-xs text-fg-subtle mt-1 tabular-nums">
              {formatJalaliFullFa(TODAY_GREGORIAN)}
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-xs font-semibold text-fg" style={{ boxShadow: 'var(--shadow-xs)' }}>
            <MapPin className="w-3.5 h-3.5 text-brand shrink-0" />
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              aria-label="انتخاب شهر"
              className="bg-transparent text-xs font-bold text-fg focus:outline-none cursor-pointer pr-0.5"
            >
              <option value="همه شهرها">همه شهرها</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Search input */}
        <form onSubmit={handleQuickSearch} className="relative">
          <Search className="w-4.5 h-4.5 text-fg-subtle absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={quickQuery}
            onChange={(e) => setQuickQuery(e.target.value)}
            placeholder="جستجوی خدمت، کسب‌وکار یا متخصص (مثلاً پوست، پیلاتس، تعویض روغن...)"
            className="w-full rounded-2xl bg-surface text-fg placeholder:text-fg-subtle text-sm py-3.5 pr-11 pl-24 focus:outline-none focus:ring-2 focus:ring-brand transition-shadow"
            style={{ boxShadow: 'var(--shadow-sm)' }}
          />
          <button
            type="submit"
            className="absolute left-2 top-1/2 -translate-y-1/2 px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-xs font-bold transition-colors"
          >
            جستجو
          </button>
        </form>

        {/* Compact next upcoming appointment strip */}
        {nextBooking && (
          <div
            className="rounded-2xl bg-brand-soft/80 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
          >
            <button
              type="button"
              onClick={() => setCustomerTab('bookings')}
              className="flex items-center gap-3 text-right min-w-0 flex-1"
            >
              <span className="w-10 h-10 rounded-xl bg-brand text-brand-fg flex items-center justify-center shrink-0">
                <Calendar className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold text-brand-ink">
                    نوبت بعدی · {getRelativeDayLabel(nextBooking.dateGregorian)} ساعت{' '}
                    {toPersianDigits(nextBooking.timeSlot)}
                  </span>
                  <PaymentStatusBadge status={nextBooking.paymentStatus} compact />
                </div>
                <p className="text-xs sm:text-sm font-bold text-fg truncate mt-0.5">
                  {nextBooking.serviceTitle} — {nextBooking.businessName}
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => openReceipt({ bookingId: nextBooking.id })}
              className="px-3 py-1.5 rounded-xl bg-surface text-xs font-bold text-fg hover:bg-surface-elevated transition-colors shrink-0"
            >
              رسید
            </button>
          </div>
        )}
      </section>

      {/* ===================================================
          MAIN CATEGORIES (6 categories, tight & clean)
         =================================================== */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-fg">دسته‌بندی خدمات</h2>
          <button
            type="button"
            onClick={() => navigateToSearch({ city: cityFilter })}
            className="inline-flex items-center gap-1 text-xs font-bold text-brand-ink hover:underline"
          >
            مشاهده همه
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 sm:gap-3">
          {CATEGORIES.map((cat) => {
            const isOpen = expandedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryClick(cat.id)}
                className={`group flex flex-col items-center justify-center gap-2 py-3.5 px-2 rounded-2xl transition-all duration-200 ${
                  isOpen
                    ? 'bg-brand text-brand-fg shadow-sm scale-[1.01]'
                    : 'bg-surface hover:bg-surface-soft text-fg'
                }`}
                style={isOpen ? undefined : { boxShadow: 'var(--shadow-xs)' }}
              >
                <span
                  className="w-11 h-11 rounded-2xl flex items-center justify-center transition-transform duration-200 group-hover:scale-105"
                  style={{
                    backgroundColor: isOpen
                      ? 'rgba(255,255,255,0.2)'
                      : colorMode === 'dark'
                      ? cat.tintDark
                      : cat.tintLight,
                    color: isOpen ? 'var(--brand-fg)' : cat.accentColor,
                  }}
                >
                  <CategoryIcon categoryId={cat.id} className="w-5 h-5" />
                </span>
                <span className="text-[11px] sm:text-xs font-bold text-center leading-tight line-clamp-2">
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Inline Subcategories drawer (smooth, contextual, zero bloat) */}
        {activeCatDef && (
          <div className="rounded-2xl bg-surface p-4 space-y-3 animate-fade-in" style={{ boxShadow: 'var(--shadow-xs)' }}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-fg">
                زیردسته‌های {activeCatDef.label}
              </span>
              <button
                type="button"
                onClick={() =>
                  navigateToSearch({ categoryId: activeCatDef.id, city: cityFilter })
                }
                className="inline-flex items-center gap-1 text-xs font-bold text-brand-ink hover:underline"
              >
                همه {activeCatDef.shortLabel}
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {activeCatDef.subcategories.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() =>
                    navigateToSearch({
                      categoryId: activeCatDef.id,
                      subcategoryId: sub.id,
                      city: cityFilter,
                    })
                  }
                  className="px-3.5 py-1.5 rounded-full bg-surface-soft hover:bg-brand hover:text-brand-fg text-xs font-semibold text-fg transition-colors"
                >
                  {sub.label}
                </button>
              ))}
            </div>

            {/* Medical / Legal consultation mode shortcuts */}
            {(activeCatDef.id === 'medical' || activeCatDef.id === 'legal') && (
              <div className="flex flex-wrap items-center gap-1.5 pt-2" style={{ borderTop: '1px solid var(--line)' }}>
                <span className="text-[11px] text-fg-subtle ml-1">نوع ویزیت:</span>
                {(['in_person', 'phone', 'text', 'online'] as ConsultationMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() =>
                      navigateToSearch({
                        categoryId: activeCatDef.id,
                        mode: m,
                        city: cityFilter,
                      })
                    }
                    className="px-2.5 py-1 rounded-full bg-brand-soft text-brand-ink hover:bg-brand hover:text-brand-fg text-[11px] font-bold transition-colors"
                  >
                    {modeLabel(m)}
                  </button>
                ))}
              </div>
            )}

            {/* Education academic level & field shortcuts */}
            {activeCatDef.supportsAcademicFilters && (
              <div className="flex flex-wrap items-center gap-1.5 pt-2" style={{ borderTop: '1px solid var(--line)' }}>
                <span className="text-[11px] text-fg-subtle ml-1">فیلتر سریع تحصیلی:</span>
                {ACADEMIC_LEVELS.map((lvl) => (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() =>
                      navigateToSearch({
                        categoryId: 'education',
                        academicLevel: lvl.id,
                        city: cityFilter,
                      })
                    }
                    className="px-2.5 py-1 rounded-full bg-brand-soft text-brand-ink hover:bg-brand hover:text-brand-fg text-[11px] font-bold transition-colors"
                  >
                    {lvl.label}
                  </button>
                ))}
                {ACADEMIC_FIELDS.slice(0, 3).map((fld) => (
                  <button
                    key={fld.id}
                    type="button"
                    onClick={() =>
                      navigateToSearch({
                        categoryId: 'education',
                        academicField: fld.id,
                        city: cityFilter,
                      })
                    }
                    className="px-2.5 py-1 rounded-full bg-accent-soft text-accent-ink text-[11px] font-bold hover:opacity-85 transition-opacity"
                  >
                    {fld.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* ===================================================
          RECOMMENDATION GROUP 1: MOST FREQUENTLY USED
         =================================================== */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4.5 h-4.5 text-brand" />
            <h2 className="text-base font-extrabold text-fg">پرتکرارترین خدمات و دسته‌ها</h2>
          </div>
          <span className="text-[11px] text-fg-subtle hidden sm:inline">بر اساس استفاده شما</span>
        </div>

        {/* Frequent category quick pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {frequentCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                trackCategoryVisit(cat.id);
                navigateToSearch({ categoryId: cat.id, city: cityFilter });
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-surface hover:bg-brand-soft hover:text-brand-ink text-xs font-bold text-fg whitespace-nowrap transition-colors shrink-0"
              style={{ boxShadow: 'var(--shadow-xs)' }}
            >
              <CategoryIcon categoryId={cat.id} className="w-3.5 h-3.5 text-brand" />
              {cat.label}
              <span className="text-[10px] font-semibold text-fg-subtle tabular-nums">
                {toPersianDigits(usageStats.categoryCounts[cat.id] || 0)}×
              </span>
            </button>
          ))}
        </div>

        {/* Frequent services compact list */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {frequentServices.map(({ business, service, userUses }) => {
            const r = getBusinessRating(business.id);
            return (
              <button
                key={service.id}
                type="button"
                onClick={() => openBusinessProfile(business.id)}
                className="group flex items-center gap-3.5 p-3 rounded-2xl bg-surface hover:bg-surface-elevated text-right transition-all hover:-translate-y-0.5"
                style={{ boxShadow: 'var(--shadow-xs)' }}
              >
                <img
                  src={business.coverImage}
                  alt={business.name}
                  className="w-16 h-16 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-brand-ink truncate">
                      {business.name}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-fg tabular-nums shrink-0">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      {formatRating(r.rating)}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-fg truncate mt-0.5 group-hover:text-brand-ink transition-colors">
                    {service.title}
                  </p>
                  <div className="flex items-center justify-between gap-2 mt-1.5 text-[11px]">
                    <span className="font-extrabold text-fg tabular-nums">
                      {formatToman(service.price)}
                    </span>
                    <span className="text-fg-subtle inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3" />
                      {userUses > 0
                        ? `${toPersianDigits(userUses)} بار رزرو/بازدید`
                        : `${toPersianDigits(service.popularityCount)} رزرو`}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ===================================================
          RECOMMENDATION GROUP 2: HIGHEST CUSTOMER SATISFACTION
         =================================================== */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ThumbsUp className="w-4.5 h-4.5 text-brand" />
            <h2 className="text-base font-extrabold text-fg">بالاترین رضایت مشتریان</h2>
          </div>
          <button
            type="button"
            onClick={() => navigateToSearch({ sortBy: 'satisfaction', city: cityFilter })}
            className="inline-flex items-center gap-1 text-xs font-bold text-brand-ink hover:underline"
          >
            همه برترها
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Highest satisfaction category chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {topSatisfactionCategories.map(({ cat, avgSat }) => (
            <button
              key={cat.id}
              type="button"
              onClick={() =>
                navigateToSearch({ categoryId: cat.id, sortBy: 'satisfaction', city: cityFilter })
              }
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-brand-soft/75 hover:bg-brand hover:text-brand-fg text-xs font-bold text-brand-ink whitespace-nowrap transition-colors shrink-0"
            >
              <CategoryIcon categoryId={cat.id} className="w-3.5 h-3.5" />
              {cat.label}
              <span className="tabular-nums opacity-85">{formatPercent(avgSat)}</span>
            </button>
          ))}
        </div>

        {/* Top satisfaction providers grid */}
        {topSatisfactionProviders.length === 0 ? (
          <div className="rounded-2xl bg-surface p-6 text-center text-sm text-fg-muted">
            در شهر «{selectedCity}» کسب‌وکاری یافت نشد.{' '}
            <button
              type="button"
              onClick={() => setSelectedCity('همه شهرها')}
              className="text-brand-ink font-bold underline"
            >
              نمایش همه شهرها
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {topSatisfactionProviders.map((biz) => (
              <ProviderCard key={biz.id} business={biz} showCompare />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
