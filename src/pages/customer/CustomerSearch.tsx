import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  RotateCcw,
  Scale,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { AcademicField, AcademicLevel, CategoryId, ConsultationMode, SearchFilters } from '../../types';
import {
  ACADEMIC_FIELDS,
  ACADEMIC_LEVELS,
  ACADEMIC_SUBJECTS,
  CATEGORIES,
  CATEGORY_MAP,
  CITIES,
  CONSULTATION_MODES,
  getSubcategoryLabel,
} from '../../data/categories';
import { useApp } from '../../store/AppContext';
import { addDaysIso, TODAY_GREGORIAN } from '../../utils/jalali';
import { formatToman, modeLabel, toLatinDigits, toPersianDigits } from '../../utils/persian';
import { CategoryIcon } from '../../components/CategoryIcon';
import { CompareModal } from '../../components/CompareModal';
import { Modal } from '../../components/Modal';
import { ProviderCard } from '../../components/ProviderCard';

export const CustomerSearch: React.FC = () => {
  const {
    businesses,
    searchFilters,
    setSearchFilters,
    resetSearchFilters,
    getBusinessRating,
    getMinServicePrice,
    getAvailableSlots,
    compareIds,
    clearCompare,
  } = useApp();

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [desktopFiltersExpanded, setDesktopFiltersExpanded] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);

  const patchFilter = (patch: Partial<SearchFilters>) => {
    setSearchFilters((prev) => ({ ...prev, ...patch }));
  };

  const activeCategory =
    searchFilters.categoryId !== 'all' ? CATEGORY_MAP[searchFilters.categoryId] : null;

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (searchFilters.city !== 'all') n++;
    if (searchFilters.mode !== 'all') n++;
    if (searchFilters.minPrice !== null) n++;
    if (searchFilters.maxPrice !== null) n++;
    if (searchFilters.minSatisfaction > 0) n++;
    if (searchFilters.availability !== 'all') n++;
    if (searchFilters.academicLevel !== 'all') n++;
    if (searchFilters.academicField !== 'all') n++;
    if (searchFilters.subject !== 'all') n++;
    return n;
  }, [searchFilters]);

  const checkAvailability = (bizId: string, avail: SearchFilters['availability']): boolean => {
    if (avail === 'all') return true;
    const biz = businesses.find((b) => b.id === bizId);
    if (!biz || !biz.isAcceptingBookings) return false;
    const dur = biz.services.find((s) => s.isActive)?.durationMinutes ?? 30;
    const daysToCheck =
      avail === 'today'
        ? [TODAY_GREGORIAN]
        : avail === 'tomorrow'
        ? [addDaysIso(TODAY_GREGORIAN, 1)]
        : Array.from({ length: 7 }, (_, i) => addDaysIso(TODAY_GREGORIAN, i));

    for (const d of daysToCheck) {
      for (const stf of biz.staff) {
        const slots = getAvailableSlots(biz.id, stf.id, d, dur);
        if (slots.length === 0) continue;
        if (avail === 'morning' && slots.some((s) => Number(s.split(':')[0]) < 12)) return true;
        if (avail === 'afternoon' && slots.some((s) => Number(s.split(':')[0]) >= 12)) return true;
        if (avail === 'today' || avail === 'tomorrow' || avail === 'week') return true;
      }
    }
    return false;
  };

  const results = useMemo(() => {
    const q = searchFilters.query.trim().toLowerCase();

    const matched = businesses.filter((biz) => {
      if (searchFilters.categoryId !== 'all' && biz.categoryId !== searchFilters.categoryId) {
        return false;
      }
      if (searchFilters.city !== 'all' && biz.city !== searchFilters.city) {
        return false;
      }

      const activeSrvs = biz.services.filter((s) => s.isActive);

      if (
        searchFilters.subcategoryId !== 'all' &&
        !activeSrvs.some((s) => s.subcategoryId === searchFilters.subcategoryId)
      ) {
        return false;
      }
      if (
        searchFilters.mode !== 'all' &&
        !activeSrvs.some((s) => s.modes.includes(searchFilters.mode as ConsultationMode))
      ) {
        return false;
      }
      if (searchFilters.academicLevel !== 'all') {
        if (
          !activeSrvs.some((s) =>
            s.academicLevels?.includes(searchFilters.academicLevel as AcademicLevel)
          )
        ) {
          return false;
        }
      }
      if (searchFilters.academicField !== 'all') {
        if (!activeSrvs.some((s) => s.academicField === searchFilters.academicField)) {
          return false;
        }
      }
      if (searchFilters.subject !== 'all') {
        if (!activeSrvs.some((s) => s.subject === searchFilters.subject)) {
          return false;
        }
      }

      const minPrice = getMinServicePrice(biz);
      if (searchFilters.minPrice !== null && !activeSrvs.some((s) => s.price >= searchFilters.minPrice!)) {
        return false;
      }
      if (searchFilters.maxPrice !== null && minPrice > searchFilters.maxPrice) {
        return false;
      }

      const rating = getBusinessRating(biz.id);
      if (rating.satisfaction < searchFilters.minSatisfaction) {
        return false;
      }

      if (!checkAvailability(biz.id, searchFilters.availability)) {
        return false;
      }

      if (q) {
        const hay = [
          biz.name,
          biz.city,
          biz.neighborhood,
          CATEGORY_MAP[biz.categoryId].label,
          ...activeSrvs.map((s) => `${s.title} ${s.description} ${s.subject ?? ''}`),
          ...biz.staff.map((st) => `${st.name} ${st.specialty}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    // Sort (default: highest satisfaction!)
    return [...matched].sort((a, b) => {
      const ra = getBusinessRating(a.id);
      const rb = getBusinessRating(b.id);
      switch (searchFilters.sortBy) {
        case 'price_asc':
          return getMinServicePrice(a) - getMinServicePrice(b);
        case 'price_desc':
          return getMinServicePrice(b) - getMinServicePrice(a);
        case 'wait_asc':
          return a.estimatedWaitMinutes - b.estimatedWaitMinutes;
        case 'reviews':
          return rb.reviewCount - ra.reviewCount;
        case 'satisfaction':
        default:
          if (rb.satisfaction !== ra.satisfaction) return rb.satisfaction - ra.satisfaction;
          return rb.rating - ra.rating;
      }
    });
  }, [businesses, searchFilters, getBusinessRating, getMinServicePrice, getAvailableSlots]);

  const FilterFields = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {/* Location */}
      <div>
        <label className="block text-[11px] font-bold text-fg-muted mb-1">شهر</label>
        <select
          value={searchFilters.city}
          onChange={(e) => patchFilter({ city: e.target.value })}
          className="aveno-input text-xs py-2.5"
        >
          <option value="all">همه شهرها</option>
          {CITIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Consultation mode */}
      <div>
        <label className="block text-[11px] font-bold text-fg-muted mb-1">نوع مراجعه</label>
        <select
          value={searchFilters.mode}
          onChange={(e) => patchFilter({ mode: e.target.value as ConsultationMode | 'all' })}
          className="aveno-input text-xs py-2.5"
        >
          <option value="all">همه روش‌ها</option>
          {CONSULTATION_MODES.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      {/* Satisfaction */}
      <div>
        <label className="block text-[11px] font-bold text-fg-muted mb-1">حداقل رضایت</label>
        <select
          value={searchFilters.minSatisfaction}
          onChange={(e) => patchFilter({ minSatisfaction: Number(e.target.value) })}
          className="aveno-input text-xs py-2.5"
        >
          <option value={0}>همه امتیازها</option>
          <option value={90}>بالای ۹۰٪</option>
          <option value={94}>بالای ۹۴٪</option>
          <option value={96}>بالای ۹۶٪</option>
        </select>
      </div>

      {/* Availability */}
      <div>
        <label className="block text-[11px] font-bold text-fg-muted mb-1">زمان آزاد</label>
        <select
          value={searchFilters.availability}
          onChange={(e) =>
            patchFilter({ availability: e.target.value as SearchFilters['availability'] })
          }
          className="aveno-input text-xs py-2.5"
        >
          <option value="all">هر زمان</option>
          <option value="today">امروز</option>
          <option value="tomorrow">فردا</option>
          <option value="week">تا ۷ روز آینده</option>
          <option value="morning">نوبت‌های صبح</option>
          <option value="afternoon">نوبت‌های عصر</option>
        </select>
      </div>

      {/* Price range */}
      <div>
        <label className="block text-[11px] font-bold text-fg-muted mb-1">حداقل قیمت (تومان)</label>
        <input
          type="text"
          inputMode="numeric"
          dir="ltr"
          value={searchFilters.minPrice ?? ''}
          onChange={(e) => {
            const raw = toLatinDigits(e.target.value).replace(/\D/g, '');
            patchFilter({ minPrice: raw ? Number(raw) : null });
          }}
          placeholder="مثلاً 200000"
          className="aveno-input text-xs py-2.5 text-left tabular-nums"
        />
      </div>

      <div>
        <label className="block text-[11px] font-bold text-fg-muted mb-1">حداکثر قیمت (تومان)</label>
        <input
          type="text"
          inputMode="numeric"
          dir="ltr"
          value={searchFilters.maxPrice ?? ''}
          onChange={(e) => {
            const raw = toLatinDigits(e.target.value).replace(/\D/g, '');
            patchFilter({ maxPrice: raw ? Number(raw) : null });
          }}
          placeholder="مثلاً 1000000"
          className="aveno-input text-xs py-2.5 text-left tabular-nums"
        />
      </div>

      {/* Academic Filters (shown whenever education or all is selected) */}
      {(searchFilters.categoryId === 'education' || searchFilters.categoryId === 'all') && (
        <>
          <div>
            <label className="block text-[11px] font-bold text-fg-muted mb-1">مقطع تحصیلی (آموزش)</label>
            <select
              value={searchFilters.academicLevel}
              onChange={(e) =>
                patchFilter({ academicLevel: e.target.value as AcademicLevel | 'all' })
              }
              className="aveno-input text-xs py-2.5"
            >
              <option value="all">همه مقاطع</option>
              {ACADEMIC_LEVELS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-fg-muted mb-1">رشته تحصیلی (آموزش)</label>
            <select
              value={searchFilters.academicField}
              onChange={(e) =>
                patchFilter({ academicField: e.target.value as AcademicField | 'all' })
              }
              className="aveno-input text-xs py-2.5"
            >
              <option value="all">همه رشته‌ها</option>
              {ACADEMIC_FIELDS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
        </>
      )}

      {searchFilters.categoryId === 'education' && (
        <div className="sm:col-span-2 lg:col-span-4">
          <label className="block text-[11px] font-bold text-fg-muted mb-1.5">درس / موضوع آموزشی</label>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => patchFilter({ subject: 'all' })}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                searchFilters.subject === 'all'
                  ? 'bg-brand text-brand-fg'
                  : 'bg-surface-soft text-fg-muted hover:bg-surface-tint'
              }`}
            >
              همه موضوعات
            </button>
            {ACADEMIC_SUBJECTS.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => patchFilter({ subject: sub })}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                  searchFilters.subject === sub
                    ? 'bg-brand text-brand-fg'
                    : 'bg-surface-soft text-fg-muted hover:bg-surface-tint'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-4 sm:space-y-5 animate-fade-up pb-14">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg sm:text-xl font-extrabold text-fg">جستجو و کشف خدمات</h1>
        <span className="text-xs text-fg-subtle tabular-nums">
          {toPersianDigits(results.length)} نتیجه
        </span>
      </div>

      {/* Search bar + Filter & Sort buttons */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-fg-subtle absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchFilters.query}
            onChange={(e) => patchFilter({ query: e.target.value })}
            placeholder="نام خدمت، کسب‌وکار، متخصص یا محله..."
            className="w-full rounded-2xl bg-surface text-fg placeholder:text-fg-subtle text-sm py-3 pr-10 pl-9 focus:outline-none focus:ring-2 focus:ring-brand"
            style={{ boxShadow: 'var(--shadow-xs)' }}
          />
          {searchFilters.query && (
            <button
              type="button"
              onClick={() => patchFilter({ query: '' })}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle hover:text-fg"
              aria-label="پاک کردن جستجو"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Mobile filter button */}
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-3 rounded-2xl bg-surface text-xs font-bold text-fg"
            style={{ boxShadow: 'var(--shadow-xs)' }}
          >
            <SlidersHorizontal className="w-4 h-4 text-brand" />
            فیلترها
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-brand text-brand-fg text-[10px] font-bold inline-flex items-center justify-center tabular-nums">
                {toPersianDigits(activeFilterCount)}
              </span>
            )}
          </button>

          {/* Desktop filter toggle */}
          <button
            type="button"
            onClick={() => setDesktopFiltersExpanded((v) => !v)}
            className={`hidden lg:inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl text-xs font-bold transition-colors ${
              desktopFiltersExpanded || activeFilterCount > 0
                ? 'bg-brand-soft text-brand-ink'
                : 'bg-surface text-fg hover:bg-surface-soft'
            }`}
            style={{ boxShadow: 'var(--shadow-xs)' }}
          >
            <SlidersHorizontal className="w-4 h-4" />
            فیلترهای پیشرفته
            {activeFilterCount > 0 && (
              <span className="min-w-5 h-5 px-1 rounded-full bg-brand text-brand-fg text-[10px] inline-flex items-center justify-center tabular-nums">
                {toPersianDigits(activeFilterCount)}
              </span>
            )}
          </button>

          {/* Sort dropdown */}
          <div
            className="flex-1 sm:flex-none inline-flex items-center gap-1.5 px-3 py-3 rounded-2xl bg-surface text-xs font-bold text-fg"
            style={{ boxShadow: 'var(--shadow-xs)' }}
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-brand shrink-0" />
            <select
              value={searchFilters.sortBy}
              onChange={(e) =>
                patchFilter({ sortBy: e.target.value as SearchFilters['sortBy'] })
              }
              aria-label="مرتب‌سازی"
              className="bg-transparent text-xs font-bold text-fg focus:outline-none cursor-pointer w-full"
            >
              <option value="satisfaction">بیشترین رضایت</option>
              <option value="price_asc">ارزان‌ترین به گران‌ترین</option>
              <option value="price_desc">گران‌ترین به ارزان‌ترین</option>
              <option value="wait_asc">کمترین زمان انتظار</option>
              <option value="reviews">بیشترین نظر</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category pill strip */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        <button
          type="button"
          onClick={() =>
            patchFilter({
              categoryId: 'all',
              subcategoryId: 'all',
              academicLevel: 'all',
              academicField: 'all',
              subject: 'all',
            })
          }
          className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors shrink-0 ${
            searchFilters.categoryId === 'all'
              ? 'bg-brand text-brand-fg'
              : 'bg-surface text-fg-muted hover:text-fg'
          }`}
        >
          همه دسته‌ها
        </button>
        {CATEGORIES.map((cat) => {
          const active = searchFilters.categoryId === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() =>
                patchFilter({
                  categoryId: cat.id as CategoryId,
                  subcategoryId: 'all',
                  ...(cat.id !== 'education'
                    ? { academicLevel: 'all', academicField: 'all', subject: 'all' }
                    : {}),
                })
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors shrink-0 ${
                active ? 'bg-brand text-brand-fg' : 'bg-surface text-fg-muted hover:text-fg'
              }`}
            >
              <CategoryIcon categoryId={cat.id} className="w-3.5 h-3.5" />
              {cat.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Inline subcategories when category chosen */}
      {activeCategory && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 animate-fade-in">
          <button
            type="button"
            onClick={() => patchFilter({ subcategoryId: 'all' })}
            className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
              searchFilters.subcategoryId === 'all'
                ? 'bg-brand-soft text-brand-ink'
                : 'bg-surface-soft text-fg-muted hover:text-fg'
            }`}
          >
            همه {activeCategory.shortLabel}
          </button>
          {activeCategory.subcategories.map((sub) => (
            <button
              key={sub.id}
              type="button"
              onClick={() => patchFilter({ subcategoryId: sub.id })}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                searchFilters.subcategoryId === sub.id
                  ? 'bg-brand-soft text-brand-ink'
                  : 'bg-surface-soft text-fg-muted hover:text-fg'
              }`}
            >
              {sub.label}
            </button>
          ))}
        </div>
      )}

      {/* Contextual inline academic filter bar for Education */}
      {searchFilters.categoryId === 'education' && !desktopFiltersExpanded && (
        <div className="rounded-2xl bg-surface p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5 animate-fade-in" style={{ boxShadow: 'var(--shadow-xs)' }}>
          <select
            value={searchFilters.academicLevel}
            onChange={(e) =>
              patchFilter({ academicLevel: e.target.value as AcademicLevel | 'all' })
            }
            aria-label="مقطع تحصیلی"
            className="aveno-input text-xs py-2"
          >
            <option value="all">مقطع تحصیلی: همه</option>
            {ACADEMIC_LEVELS.map((l) => (
              <option key={l.id} value={l.id}>
                مقطع: {l.label}
              </option>
            ))}
          </select>
          <select
            value={searchFilters.academicField}
            onChange={(e) =>
              patchFilter({ academicField: e.target.value as AcademicField | 'all' })
            }
            aria-label="رشته تحصیلی"
            className="aveno-input text-xs py-2"
          >
            <option value="all">رشته: همه</option>
            {ACADEMIC_FIELDS.map((f) => (
              <option key={f.id} value={f.id}>
                رشته: {f.label}
              </option>
            ))}
          </select>
          <select
            value={searchFilters.subject}
            onChange={(e) => patchFilter({ subject: e.target.value })}
            aria-label="درس یا موضوع"
            className="aveno-input text-xs py-2"
          >
            <option value="all">درس / موضوع: همه</option>
            {ACADEMIC_SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Desktop expandable filters panel */}
      {desktopFiltersExpanded && (
        <div className="hidden lg:block rounded-2xl bg-surface p-5 space-y-4 animate-fade-in" style={{ boxShadow: 'var(--shadow-xs)' }}>
          <FilterFields />
          {activeFilterCount > 0 && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={resetSearchFilters}
                className="inline-flex items-center gap-1 text-xs font-bold text-danger hover:underline"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                پاک کردن همه فیلترها
              </button>
            </div>
          )}
        </div>
      )}

      {/* Active filter summary chips */}
      {(activeFilterCount > 0 || searchFilters.subcategoryId !== 'all') && (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {searchFilters.subcategoryId !== 'all' && activeCategory && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-soft text-brand-ink font-semibold">
              {getSubcategoryLabel(activeCategory.id, searchFilters.subcategoryId)}
              <button type="button" onClick={() => patchFilter({ subcategoryId: 'all' })} aria-label="حذف">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {searchFilters.city !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-soft text-brand-ink font-semibold">
              {searchFilters.city}
              <button type="button" onClick={() => patchFilter({ city: 'all' })} aria-label="حذف">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {searchFilters.mode !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-soft text-brand-ink font-semibold">
              {modeLabel(searchFilters.mode)}
              <button type="button" onClick={() => patchFilter({ mode: 'all' })} aria-label="حذف">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {searchFilters.minSatisfaction > 0 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-soft text-brand-ink font-semibold">
              رضایت بالای {toPersianDigits(searchFilters.minSatisfaction)}٪
              <button type="button" onClick={() => patchFilter({ minSatisfaction: 0 })} aria-label="حذف">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {searchFilters.maxPrice !== null && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-soft text-brand-ink font-semibold">
              تا {formatToman(searchFilters.maxPrice)}
              <button type="button" onClick={() => patchFilter({ maxPrice: null })} aria-label="حذف">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          <button
            type="button"
            onClick={resetSearchFilters}
            className="text-danger font-bold px-2 py-1 hover:underline"
          >
            پاک کردن همه
          </button>
        </div>
      )}

      {/* Results grid */}
      {results.length === 0 ? (
        <div className="rounded-[24px] bg-surface p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-surface-soft text-fg-subtle mx-auto flex items-center justify-center">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-fg">ارائه‌دهنده‌ای با این فیلترها پیدا نشد</h3>
          <p className="text-xs text-fg-muted max-w-xs mx-auto leading-relaxed">
            فیلتر قیمت، شهر یا زمان آزاد را تغییر دهید تا گزینه‌های بیشتری نمایش داده شود.
          </p>
          <button
            type="button"
            onClick={resetSearchFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand text-brand-fg text-xs font-bold hover:bg-brand-hover transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            نمایش همه خدمات
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {results.map((biz) => (
            <ProviderCard key={biz.id} business={biz} showCompare />
          ))}
        </div>
      )}

      {/* Floating Comparison Bar */}
      {compareIds.length > 0 && (
        <div
          className="fixed bottom-20 lg:bottom-6 left-4 right-4 sm:left-6 sm:right-auto lg:left-8 z-30 animate-fade-up"
        >
          <div
            className="rounded-2xl bg-fg text-canvas px-4 py-3 flex items-center justify-between gap-4 sm:min-w-[300px]"
            style={{ boxShadow: 'var(--shadow-float)' }}
          >
            <div className="flex items-center gap-2 text-xs font-bold">
              <Scale className="w-4 h-4 text-accent" />
              <span>{toPersianDigits(compareIds.length)} مورد برای مقایسه</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearCompare}
                className="text-[11px] opacity-75 hover:opacity-100 px-1.5"
              >
                حذف
              </button>
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="px-3.5 py-1.5 rounded-xl bg-brand text-brand-fg text-xs font-bold"
              >
                مقایسه
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Filter Bottom Sheet */}
      <Modal
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="فیلتر نتایج"
        size="md"
        footer={
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                resetSearchFilters();
                setMobileFilterOpen(false);
              }}
              className="px-4 py-2.5 rounded-xl bg-surface-soft text-fg text-xs font-bold"
            >
              پاک کردن
            </button>
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="flex-1 py-2.5 rounded-xl bg-brand text-brand-fg text-sm font-bold"
            >
              مشاهده {toPersianDigits(results.length)} نتیجه
            </button>
          </div>
        }
      >
        <FilterFields />
      </Modal>

      <CompareModal open={compareOpen} onClose={() => setCompareOpen(false)} />
    </div>
  );
};
