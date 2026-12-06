import React from 'react';
import { BadgeCheck, Calendar, Clock, MapPin, Scale, Star, ThumbsUp } from 'lucide-react';
import type { Business } from '../types';
import { CATEGORY_MAP } from '../data/categories';
import { useApp } from '../store/AppContext';
import { getRelativeDayLabel } from '../utils/jalali';
import { formatPercent, formatRating, formatToman, modeLabel, toPersianDigits } from '../utils/persian';

interface ProviderCardProps {
  business: Business;
  showCompare?: boolean;
  compact?: boolean;
}

export const ProviderCard: React.FC<ProviderCardProps> = ({
  business,
  showCompare = false,
  compact = false,
}) => {
  const {
    getBusinessRating,
    getMinServicePrice,
    getNextAvailableSlot,
    openBusinessProfile,
    compareIds,
    toggleCompare,
  } = useApp();

  const rating = getBusinessRating(business.id);
  const minPrice = getMinServicePrice(business);
  const next = getNextAvailableSlot(business);
  const cat = CATEGORY_MAP[business.categoryId];
  const isCompared = compareIds.includes(business.id);
  const modes = Array.from(new Set(business.services.flatMap((s) => s.modes)));

  return (
    <article
      onClick={() => openBusinessProfile(business.id)}
      className="group rounded-[22px] bg-surface overflow-hidden flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-0.5 text-right"
      style={{ boxShadow: 'var(--shadow-xs)' }}
    >
      <div className={`relative overflow-hidden ${compact ? 'h-32' : 'h-40 sm:h-44'}`}>
        <img
          src={business.coverImage}
          alt={business.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15" />

        {/* Category pill */}
        <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-white/90 text-[#13231c] text-[11px] font-bold backdrop-blur-xs">
          {cat.shortLabel}
        </span>

        {/* Satisfaction pill */}
        <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/55 text-white text-[11px] font-bold backdrop-blur-xs tabular-nums">
          <ThumbsUp className="w-3 h-3 text-emerald-300" />
          {formatPercent(rating.satisfaction)}
        </span>

        {/* Next available slot overlay */}
        {next && (
          <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/92 text-[#0f563d] text-[11px] font-bold backdrop-blur-xs tabular-nums">
            <Calendar className="w-3 h-3" />
            {getRelativeDayLabel(next.dateIso)} · {toPersianDigits(next.slot)}
          </span>
        )}
      </div>

      <div className={`flex-1 flex flex-col ${compact ? 'p-3.5 gap-2' : 'p-4 gap-2.5'}`}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <h3 className="text-sm sm:text-[15px] font-bold text-fg leading-snug truncate group-hover:text-brand-ink transition-colors">
                {business.name}
              </h3>
              {business.isVerified && (
                <BadgeCheck className="w-4 h-4 text-brand shrink-0" />
              )}
            </div>
            <p className="text-xs text-fg-muted flex items-center gap-1 mt-0.5 truncate">
              <MapPin className="w-3.5 h-3.5 text-fg-subtle shrink-0" />
              {business.city}، {business.neighborhood}
            </p>
          </div>

          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-surface-soft text-xs font-extrabold text-fg tabular-nums shrink-0">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {formatRating(rating.rating)}
          </div>
        </div>

        {!compact && (
          <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-[11px] text-fg-subtle tabular-nums">
            <span>{toPersianDigits(rating.reviewCount)} نظر</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3" />
              انتظار{' '}
              {business.estimatedWaitMinutes === 0
                ? 'ندارد'
                : `${toPersianDigits(business.estimatedWaitMinutes)} دق`}
            </span>
            {modes.length > 1 && (
              <span className="text-brand-ink font-medium">
                {modes.slice(0, 3).map(modeLabel).join(' · ')}
              </span>
            )}
          </div>
        )}

        <div
          className="mt-auto pt-2.5 flex items-center justify-between gap-2"
          style={{ borderTop: '1px solid var(--line)' }}
        >
          <div className="min-w-0">
            <span className="text-[10px] text-fg-subtle block leading-none">شروع از</span>
            <span className="text-xs sm:text-sm font-extrabold text-fg tabular-nums whitespace-nowrap">
              {formatToman(minPrice)}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {showCompare && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleCompare(business.id);
                }}
                className={`p-2 rounded-xl text-xs font-semibold transition-colors ${
                  isCompared
                    ? 'bg-brand text-brand-fg'
                    : 'bg-surface-soft text-fg-muted hover:text-fg hover:bg-surface-tint'
                }`}
                title={isCompared ? 'حذف از مقایسه' : 'افزودن به مقایسه'}
                aria-label={isCompared ? 'حذف از مقایسه' : 'افزودن به مقایسه'}
              >
                <Scale className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openBusinessProfile(business.id);
              }}
              className="px-3 py-1.5 rounded-xl bg-brand-soft text-brand-ink group-hover:bg-brand group-hover:text-brand-fg text-xs font-bold whitespace-nowrap transition-colors"
            >
              رزرو نوبت
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
