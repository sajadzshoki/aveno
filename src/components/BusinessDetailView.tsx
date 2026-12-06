import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Scale,
  ShieldAlert,
  Star,
  ThumbsUp,
  Users,
} from 'lucide-react';
import type { StaffMember } from '../types';
import { CATEGORY_MAP, getSubcategoryLabel } from '../data/categories';
import { useApp } from '../store/AppContext';
import { formatJalaliSlashFa, getRelativeDayLabel } from '../utils/jalali';
import {
  formatDurationFa,
  formatPercent,
  formatPhoneFa,
  formatRating,
  formatToman,
  toPersianDigits,
} from '../utils/persian';
import { Avatar } from './Avatar';
import { BookingFlowModal } from './BookingFlowModal';
import { StaffProfileModal } from './StaffProfileModal';
import { ModeChip } from './StatusBadge';

type DetailTab = 'services' | 'staff' | 'reviews' | 'info';

export const BusinessDetailView: React.FC = () => {
  const {
    selectedBusinessId,
    closeBusinessProfile,
    businesses,
    reviews,
    getBusinessRating,
    getStaffRating,
    getNextAvailableSlot,
    compareIds,
    toggleCompare,
  } = useApp();

  const business = businesses.find((b) => b.id === selectedBusinessId);

  const [tab, setTab] = useState<DetailTab>('services');
  const [bookingOpen, setBookingOpen] = useState(false);
  const [preServiceId, setPreServiceId] = useState<string | undefined>();
  const [preStaffId, setPreStaffId] = useState<string | undefined>();
  const [viewingStaff, setViewingStaff] = useState<StaffMember | null>(null);

  const activeServices = useMemo(
    () => (business ? business.services.filter((s) => s.isActive) : []),
    [business]
  );

  const bizReviews = useMemo(
    () => (business ? reviews.filter((r) => r.businessId === business.id) : []),
    [business, reviews]
  );

  if (!business) return null;

  const rating = getBusinessRating(business.id);
  const nextSlot = getNextAvailableSlot(business);
  const cat = CATEGORY_MAP[business.categoryId];
  const isCompared = compareIds.includes(business.id);

  const launchBooking = (serviceId?: string, staffId?: string) => {
    setPreServiceId(serviceId);
    setPreStaffId(staffId);
    setBookingOpen(true);
  };

  return (
    <div className="animate-fade-up pb-12">
      {/* Top back bar */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <button
          type="button"
          onClick={closeBusinessProfile}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface hover:bg-surface-soft text-sm font-semibold text-fg transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
          بازگشت
        </button>

        <button
          type="button"
          onClick={() => toggleCompare(business.id)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
            isCompared
              ? 'bg-brand text-brand-fg'
              : 'bg-surface hover:bg-surface-soft text-fg-muted hover:text-fg'
          }`}
        >
          <Scale className="w-3.5 h-3.5" />
          {isCompared ? 'در لیست مقایسه' : 'افزودن به مقایسه'}
        </button>
      </div>

      {/* Hero banner */}
      <div className="rounded-[26px] overflow-hidden bg-surface" style={{ boxShadow: 'var(--shadow-sm)' }}>
        <div className="relative h-48 sm:h-64 md:h-72 overflow-hidden">
          <img
            src={business.coverImage}
            alt={business.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
          <div className="absolute top-3.5 right-3.5 flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-white/90 text-[#14221b] text-xs font-bold backdrop-blur-sm">
              {cat.label}
            </span>
            {!business.isAcceptingBookings && (
              <span className="px-3 py-1 rounded-full bg-danger text-white text-xs font-bold">
                پذیرش متوقف
              </span>
            )}
          </div>
          <div className="absolute bottom-4 right-4 left-4 flex items-end justify-between gap-4 text-white">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar
                name={business.name}
                tone={business.logoTone}
                size="lg"
                shape="rounded"
                className="ring-2 ring-white/40 hidden sm:flex"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h1 className="text-lg sm:text-2xl font-extrabold leading-tight truncate">
                    {business.name}
                  </h1>
                  {business.isVerified && (
                    <BadgeCheck className="w-5 h-5 text-emerald-300 shrink-0" />
                  )}
                </div>
                <p className="text-xs sm:text-sm text-white/85 flex items-center gap-1.5 mt-1 truncate">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  {business.city}، {business.neighborhood}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Clean metric strip */}
        <div className="px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm">
            <div className="flex items-center gap-1.5">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="font-extrabold text-fg tabular-nums">{formatRating(rating.rating)}</span>
              <span className="text-fg-subtle text-xs tabular-nums">
                ({toPersianDigits(rating.reviewCount)} نظر)
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-brand-ink font-bold tabular-nums">
              <ThumbsUp className="w-4 h-4" />
              رضایت {formatPercent(rating.satisfaction)}
            </div>
            <div className="flex items-center gap-1.5 text-fg-muted tabular-nums">
              <Clock className="w-4 h-4 text-fg-subtle" />
              انتظار{' '}
              {business.estimatedWaitMinutes === 0
                ? 'بدون معطلی'
                : `${toPersianDigits(business.estimatedWaitMinutes)} دقیقه`}
            </div>
            {nextSlot && (
              <div className="flex items-center gap-1.5 text-ok font-semibold tabular-nums">
                <Calendar className="w-4 h-4" />
                اولین نوبت: {getRelativeDayLabel(nextSlot.dateIso)} {toPersianDigits(nextSlot.slot)}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={!business.isAcceptingBookings || activeServices.length === 0}
            onClick={() => launchBooking()}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-40 text-brand-fg text-sm font-bold transition-colors shrink-0"
          >
            رزرو سریع نوبت
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar mt-6 mb-5 pb-1">
        {(
          [
            { id: 'services', label: `خدمات (${toPersianDigits(activeServices.length)})` },
            { id: 'staff', label: `متخصصین (${toPersianDigits(business.staff.length)})` },
            { id: 'reviews', label: `نظرات (${toPersianDigits(bizReviews.length)})` },
            { id: 'info', label: 'اطلاعات و ساعات کاری' },
          ] as { id: DetailTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
              tab === t.id
                ? 'bg-brand text-brand-fg'
                : 'bg-surface text-fg-muted hover:text-fg hover:bg-surface-soft'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* SERVICES TAB */}
      {tab === 'services' && (
        <div className="space-y-2.5 animate-fade-in">
          {activeServices.length === 0 ? (
            <div className="rounded-2xl bg-surface p-8 text-center text-sm text-fg-muted">
              هنوز خدمت فعالی ثبت نشده است.
            </div>
          ) : (
            activeServices.map((srv) => {
              const deposit = Math.round((srv.price * srv.depositPercent) / 100 / 1000) * 1000;
              const srvStaff = business.staff.filter(
                (st) => st.isAvailable && st.serviceIds.includes(srv.id)
              );
              return (
                <div
                  key={srv.id}
                  className="rounded-2xl bg-surface p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors hover:bg-surface-elevated"
                  style={{ boxShadow: 'var(--shadow-xs)' }}
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-semibold text-brand-ink bg-brand-soft px-2 py-0.5 rounded-full">
                        {getSubcategoryLabel(business.categoryId, srv.subcategoryId)}
                      </span>
                      {srv.modes.map((m) => (
                        <ModeChip key={m} mode={m} compact />
                      ))}
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-fg">{srv.title}</h3>
                    <p className="text-xs text-fg-muted leading-relaxed">{srv.description}</p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-fg-subtle pt-1 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {formatDurationFa(srv.durationMinutes)}
                      </span>
                      <span>
                        بیعانه: {toPersianDigits(srv.depositPercent)}٪ ({formatToman(deposit)})
                      </span>
                      {srvStaff.length > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" />
                          {toPersianDigits(srvStaff.length)} متخصص فعال
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-line">
                    <div className="text-right sm:text-left">
                      <p className="text-base font-extrabold text-fg tabular-nums">
                        {formatToman(srv.price)}
                      </p>
                      <p className="text-[11px] text-fg-subtle tabular-nums">
                        مانده: {formatToman(srv.price - deposit)}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={!business.isAcceptingBookings || srvStaff.length === 0}
                      onClick={() => launchBooking(srv.id)}
                      className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-40 text-brand-fg text-xs font-bold transition-colors"
                    >
                      انتخاب و رزرو
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* STAFF TAB */}
      {tab === 'staff' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 animate-fade-in">
          {business.staff.map((stf) => {
            const stfRating = getStaffRating(business.id, stf.id);
            const srvCount = business.services.filter(
              (s) => s.isActive && stf.serviceIds.includes(s.id)
            ).length;
            return (
              <div
                key={stf.id}
                className="rounded-2xl bg-surface p-4 flex flex-col gap-3.5"
                style={{ boxShadow: 'var(--shadow-xs)' }}
              >
                <div className="flex items-start gap-3.5">
                  <Avatar name={stf.name} tone={stf.avatarTone} imageUrl={stf.avatarUrl} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm sm:text-base font-bold text-fg truncate">{stf.name}</h3>
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-fg tabular-nums shrink-0">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {formatRating(stfRating.rating)}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-brand-ink mt-0.5 truncate">{stf.specialty}</p>
                    <p className="text-xs text-fg-muted mt-1.5 line-clamp-2 leading-relaxed">{stf.bio}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px] text-fg-subtle bg-surface-soft rounded-xl px-3 py-2 tabular-nums">
                  <span className="text-brand-ink font-semibold">
                    رضایت {formatPercent(stfRating.satisfaction)} ({toPersianDigits(stfRating.reviewCount)} نظر)
                  </span>
                  <span>{toPersianDigits(srvCount)} خدمت</span>
                </div>

                <div className="flex items-center gap-2 mt-auto">
                  <button
                    type="button"
                    onClick={() => setViewingStaff(stf)}
                    className="flex-1 py-2.5 rounded-xl bg-surface-soft hover:bg-surface-tint text-fg text-xs font-bold transition-colors"
                  >
                    مشاهده پروفایل و نظرات
                  </button>
                  <button
                    type="button"
                    disabled={!stf.isAvailable || !business.isAcceptingBookings || srvCount === 0}
                    onClick={() => launchBooking(stf.serviceIds[0], stf.id)}
                    className="flex-1 py-2.5 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-40 text-brand-fg text-xs font-bold transition-colors"
                  >
                    {stf.isAvailable ? 'رزرو با این متخصص' : 'در دسترس نیست'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* REVIEWS TAB */}
      {tab === 'reviews' && (
        <div className="space-y-4 animate-fade-in">
          <div className="rounded-2xl bg-surface p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-3xl font-extrabold text-fg tabular-nums leading-none">
                  {formatRating(rating.rating)}
                </p>
                <div className="flex items-center gap-0.5 mt-1.5 justify-center" dir="ltr">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i <= Math.round(rating.rating)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-fg-subtle/30'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="h-10 w-px bg-line" />
              <div>
                <p className="text-base font-extrabold text-brand-ink tabular-nums">
                  {formatPercent(rating.satisfaction)} رضایت مشتریان
                </p>
                <p className="text-xs text-fg-muted mt-0.5 tabular-nums">
                  بر اساس {toPersianDigits(rating.reviewCount)} نظر متصل به نوبت‌های انجام‌شده
                </p>
              </div>
            </div>
          </div>

          {bizReviews.length === 0 ? (
            <div className="rounded-2xl bg-surface p-8 text-center text-sm text-fg-muted">
              هنوز نظر متنی ثبت نشده است.
            </div>
          ) : (
            <div className="space-y-2.5">
              {bizReviews.map((rev) => (
                <div key={rev.id} className="rounded-2xl bg-surface p-4 sm:p-5 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar name={rev.authorPublicName} tone="sage" size="sm" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-sm font-bold text-fg truncate">
                            {rev.authorPublicName}
                          </span>
                          {rev.isVerifiedBooking && (
                            <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-ok bg-ok-soft px-2 py-0.5 rounded-full">
                              <CheckCircle2 className="w-3 h-3" />
                              مراجعه‌کننده واقعی
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-fg-subtle mt-0.5 truncate">
                          {rev.serviceTitle} · {rev.staffName}
                        </p>
                      </div>
                    </div>
                    <div className="text-left shrink-0">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-soft text-xs font-extrabold text-fg tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {formatRating(rev.rating)}
                      </span>
                      <p className="text-[10px] text-fg-subtle mt-1 tabular-nums">
                        {formatJalaliSlashFa(rev.dateJalali)}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-fg-muted leading-relaxed">{rev.comment}</p>
                  {rev.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {rev.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-0.5 rounded-full bg-surface-soft text-[11px] font-medium text-fg-muted"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* INFO TAB */}
      {tab === 'info' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
          <div className="rounded-2xl bg-surface p-5 space-y-3.5">
            <h3 className="text-sm font-bold text-fg">اطلاعات تماس و نشانی</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brand mt-1 shrink-0" />
                <span className="text-fg-muted leading-relaxed">{business.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-brand shrink-0" />
                <span className="text-fg font-semibold tabular-nums" dir="ltr">
                  {formatPhoneFa(business.phone)}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-brand shrink-0" />
                <span className="text-fg-muted" dir="ltr">
                  {business.email}
                </span>
              </div>
            </div>

            <div className="pt-3.5 space-y-1.5" style={{ borderTop: '1px solid var(--line)' }}>
              <div className="flex items-center gap-1.5 text-xs font-bold text-fg">
                <ShieldAlert className="w-4 h-4 text-warn" />
                قوانین لغو و بازپرداخت
              </div>
              <p className="text-xs text-fg-muted leading-relaxed">
                {business.cancellationPolicy}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-surface p-5 space-y-3">
            <h3 className="text-sm font-bold text-fg">ساعات کاری هفتگی</h3>
            <div className="divide-y divide-line text-sm">
              {business.workingHours.map((d) => (
                <div key={d.dayIndex} className="flex items-center justify-between py-2.5">
                  <span className={`font-medium ${d.dayIndex === 6 ? 'text-danger' : 'text-fg'}`}>
                    {d.dayName}
                  </span>
                  {d.isOpen ? (
                    <span className="text-fg-muted tabular-nums text-xs sm:text-sm">
                      {toPersianDigits(d.openTime)} تا {toPersianDigits(d.closeTime)}
                    </span>
                  ) : (
                    <span className="text-xs font-semibold text-fg-subtle">تعطیل</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <BookingFlowModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        business={business}
        initialServiceId={preServiceId}
        initialStaffId={preStaffId}
      />

      <StaffProfileModal
        open={Boolean(viewingStaff)}
        onClose={() => setViewingStaff(null)}
        business={business}
        staff={viewingStaff}
        onBookWithStaff={(stfId, srvId) => launchBooking(srvId, stfId)}
      />
    </div>
  );
};
