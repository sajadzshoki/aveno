import React, { useMemo } from 'react';
import {
  BadgeCheck,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Phone,
  Receipt,
  ShieldCheck,
  Star,
  ThumbsUp,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../store/AppContext';
import {
  addDaysIso,
  formatJalaliFullFa,
  formatJalaliShortFa,
  formatJalaliSlashFa,
  TODAY_GREGORIAN,
} from '../../utils/jalali';
import {
  formatCompactToman,
  formatPercent,
  formatPhoneFa,
  formatRating,
  formatToman,
  toPersianDigits,
} from '../../utils/persian';
import { Avatar } from '../../components/Avatar';
import { BookingStatusBadge, ModeChip, PaymentStatusBadge } from '../../components/StatusBadge';

export const BusinessHome: React.FC = () => {
  const {
    activeBusiness,
    bookings,
    reviews,
    getBusinessRating,
    setBusinessTab,
    confirmBooking,
    completeBooking,
    settleBookingRemaining,
    openReceipt,
    updateBusinessProfile,
  } = useApp();

  const bizBookings = useMemo(
    () => bookings.filter((b) => b.businessId === activeBusiness.id),
    [bookings, activeBusiness.id]
  );

  const bizReviews = useMemo(
    () => reviews.filter((r) => r.businessId === activeBusiness.id).slice(0, 3),
    [reviews, activeBusiness.id]
  );

  const rating = getBusinessRating(activeBusiness.id);

  const metrics = useMemo(() => {
    const today = bizBookings.filter(
      (b) => b.dateGregorian === TODAY_GREGORIAN && b.status !== 'cancelled'
    );
    const upcoming = bizBookings.filter((b) => b.status === 'upcoming');
    const pending = bizBookings.filter((b) => b.status === 'pending');
    const completed = bizBookings.filter((b) => b.status === 'completed');
    const cancelled = bizBookings.filter((b) => b.status === 'cancelled');

    const totalRevenue = bizBookings
      .filter((b) => b.paymentStatus === 'settled' || b.paymentStatus === 'deposit_paid' || b.paymentStatus === 'cancelled')
      .reduce((s, b) => s + b.paidAmount, 0);

    const depositsReceived = bizBookings
      .filter((b) => b.paymentStatus === 'deposit_paid')
      .reduce((s, b) => s + b.paidAmount, 0);

    const outstanding = bizBookings
      .filter((b) => b.status !== 'cancelled')
      .reduce((s, b) => s + b.remainingAmount, 0);

    return {
      todayCount: today.length,
      upcomingCount: upcoming.length,
      pendingCount: pending.length,
      completedCount: completed.length,
      cancelledCount: cancelled.length,
      totalRevenue,
      depositsReceived,
      outstanding,
    };
  }, [bizBookings]);

  const todaySchedule = useMemo(() => {
    return bizBookings
      .filter((b) => b.dateGregorian === TODAY_GREGORIAN && b.status !== 'cancelled')
      .sort((a, b) => a.timeSlot.localeCompare(b.timeSlot));
  }, [bizBookings]);

  // 7-day subtle activity chart around today (-4 .. +2)
  const chartData = useMemo(() => {
    const offsets = [-5, -4, -3, -2, -1, 0, 1];
    return offsets.map((off) => {
      const iso = addDaysIso(TODAY_GREGORIAN, off);
      const dayBks = bizBookings.filter(
        (b) => b.dateGregorian === iso && b.status !== 'cancelled'
      );
      const revenue = dayBks.reduce((s, b) => s + b.paidAmount, 0);
      return {
        iso,
        label: off === 0 ? 'امروز' : formatJalaliShortFa(iso),
        count: dayBks.length,
        revenue,
        isToday: off === 0,
      };
    });
  }, [bizBookings]);

  const maxChartRev = Math.max(500000, ...chartData.map((d) => d.revenue));

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar
            name={activeBusiness.name}
            tone={activeBusiness.logoTone}
            size="lg"
            shape="rounded"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-lg sm:text-xl font-extrabold text-fg truncate">
                {activeBusiness.name}
              </h1>
              {activeBusiness.isVerified && (
                <BadgeCheck className="w-5 h-5 text-brand shrink-0" />
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-fg-muted mt-0.5 tabular-nums">
              <span>{formatJalaliFullFa(TODAY_GREGORIAN)}</span>
              <span className="inline-flex items-center gap-1 text-brand-ink font-semibold">
                <ThumbsUp className="w-3 h-3" />
                رضایت {formatPercent(rating.satisfaction)}
              </span>
              <span className="inline-flex items-center gap-0.5 font-bold text-fg">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                {formatRating(rating.rating)}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            updateBusinessProfile(activeBusiness.id, {
              isAcceptingBookings: !activeBusiness.isAcceptingBookings,
            })
          }
          className={`self-start sm:self-center inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold transition-colors ${
            activeBusiness.isAcceptingBookings
              ? 'bg-ok-soft text-ok'
              : 'bg-danger-soft text-danger'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              activeBusiness.isAcceptingBookings ? 'bg-ok' : 'bg-danger'
            }`}
          />
          {activeBusiness.isAcceptingBookings ? 'پذیرش نوبت فعال' : 'پذیرش متوقف'}
        </button>
      </div>

      {/* Appointment Status KPI Strip (5 metrics) */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
        {[
          { label: 'نوبت‌های امروز', value: metrics.todayCount, tone: 'text-brand-ink bg-brand-soft/65', span: '' },
          { label: 'پیش‌رو (تأییدشده)', value: metrics.upcomingCount, tone: 'text-fg bg-surface', span: '' },
          { label: 'در انتظار تأیید', value: metrics.pendingCount, tone: metrics.pendingCount > 0 ? 'text-warn bg-warn-soft/75' : 'text-fg bg-surface', span: '' },
          { label: 'انجام‌شده', value: metrics.completedCount, tone: 'text-ok bg-ok-soft/60', span: '' },
          { label: 'لغوشده', value: metrics.cancelledCount, tone: 'text-danger bg-danger-soft/55', span: 'col-span-2 sm:col-span-1' },
        ].map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={() => setBusinessTab('bookings')}
            className={`rounded-2xl p-3.5 sm:p-4 text-right transition-transform hover:-translate-y-0.5 ${kpi.tone} ${kpi.span}`}
            style={{ boxShadow: 'var(--shadow-xs)' }}
          >
            <p className="text-[11px] font-semibold opacity-80">{kpi.label}</p>
            <p className="text-2xl font-extrabold tabular-nums mt-1 leading-none">
              {toPersianDigits(kpi.value)}
            </p>
          </button>
        ))}
      </section>

      {/* Financial Overview Strip (3 metrics) */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => setBusinessTab('finance')}
          className="rounded-2xl bg-brand text-brand-fg p-4 sm:p-5 text-right transition-opacity hover:opacity-95"
        >
          <div className="flex items-center justify-between opacity-85">
            <span className="text-xs font-semibold">کل درآمد دریافتی</span>
            <Wallet className="w-4 h-4" />
          </div>
          <p className="text-xl sm:text-2xl font-extrabold tabular-nums mt-2">
            {formatCompactToman(metrics.totalRevenue)}
          </p>
          <p className="text-[11px] opacity-75 mt-1 tabular-nums">
            {formatToman(metrics.totalRevenue)} (آزمایشی)
          </p>
        </button>

        <button
          type="button"
          onClick={() => setBusinessTab('finance')}
          className="rounded-2xl bg-surface p-4 sm:p-5 text-right hover:bg-surface-elevated transition-colors"
          style={{ boxShadow: 'var(--shadow-xs)' }}
        >
          <span className="text-xs font-semibold text-fg-muted">بیعانه‌های دریافتی (در جریان)</span>
          <p className="text-xl sm:text-2xl font-extrabold text-info tabular-nums mt-2">
            {formatCompactToman(metrics.depositsReceived)}
          </p>
          <p className="text-[11px] text-fg-subtle mt-1 tabular-nums">
            {formatToman(metrics.depositsReceived)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setBusinessTab('finance')}
          className="rounded-2xl bg-surface p-4 sm:p-5 text-right hover:bg-surface-elevated transition-colors"
          style={{ boxShadow: 'var(--shadow-xs)' }}
        >
          <span className="text-xs font-semibold text-fg-muted">مانده‌های پرداخت‌نشده</span>
          <p className="text-xl sm:text-2xl font-extrabold text-accent-ink tabular-nums mt-2">
            {formatCompactToman(metrics.outstanding)}
          </p>
          <p className="text-[11px] text-fg-subtle mt-1 tabular-nums">
            قابل تسویه هنگام مراجعه
          </p>
        </button>
      </section>

      {/* Main split: Today's Schedule + 7-day Trend & Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Today's schedule */}
        <section className="lg:col-span-7 rounded-[24px] bg-surface p-4 sm:p-5 space-y-4" style={{ boxShadow: 'var(--shadow-xs)' }}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Calendar className="w-4.5 h-4.5 text-brand" />
              <h2 className="text-sm sm:text-base font-extrabold text-fg">
                برنامه امروز ({toPersianDigits(todaySchedule.length)})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setBusinessTab('bookings')}
              className="inline-flex items-center gap-0.5 text-xs font-bold text-brand-ink hover:underline"
            >
              همه رزروها
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          </div>

          {todaySchedule.length === 0 ? (
            <div className="rounded-2xl bg-surface-soft p-8 text-center text-xs text-fg-muted">
              برای امروز نوبت فعالی ثبت نشده است.
            </div>
          ) : (
            <div className="space-y-2.5">
              {todaySchedule.map((bk) => (
                <div
                  key={bk.id}
                  className="rounded-2xl bg-surface-soft p-3.5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="px-2.5 py-1.5 rounded-xl bg-brand-soft text-brand-ink text-xs font-extrabold tabular-nums shrink-0">
                        {toPersianDigits(bk.timeSlot)}
                      </div>
                      <div className="min-w-0">
                        {/* Strictly PUBLIC customer name — never casualName */}
                        <p className="text-sm font-bold text-fg truncate">
                          {bk.customer.publicName}
                        </p>
                        <p className="text-[11px] text-fg-muted truncate">
                          {bk.serviceTitle} · {bk.staffName}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <BookingStatusBadge status={bk.status} compact />
                      <PaymentStatusBadge status={bk.paymentStatus} compact />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-fg-subtle pt-1" style={{ borderTop: '1px solid var(--line)' }}>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="inline-flex items-center gap-1 tabular-nums" dir="ltr">
                        <Phone className="w-3 h-3" />
                        {formatPhoneFa(bk.customer.phone)}
                      </span>
                      <span dir="ltr">@{bk.customer.username}</span>
                      <ModeChip mode={bk.mode} compact />
                    </div>

                    <div className="flex items-center gap-1.5">
                      {bk.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => confirmBooking(bk.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand text-brand-fg font-bold"
                        >
                          <Check className="w-3 h-3" /> تأیید
                        </button>
                      )}
                      {bk.status === 'upcoming' && (
                        <button
                          type="button"
                          onClick={() => completeBooking(bk.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-ok text-white font-bold"
                        >
                          <CheckCircle2 className="w-3 h-3" /> انجام شد
                        </button>
                      )}
                      {bk.remainingAmount > 0 && (
                        <button
                          type="button"
                          onClick={() => settleBookingRemaining(bk.id, undefined, undefined, true)}
                          className="px-2.5 py-1 rounded-lg bg-surface text-fg font-bold hover:bg-surface-tint"
                        >
                          ثبت تسویه
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openReceipt({ bookingId: bk.id })}
                        className="p-1.5 rounded-lg bg-surface text-fg-muted hover:text-fg"
                        aria-label="رسید"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center gap-1.5 text-[11px] text-fg-subtle pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-brand shrink-0" />
            <span>مطابق حریم خصوصی آوینو، مشتریان تنها با نام و شناسه عمومی نمایش داده می‌شوند.</span>
          </div>
        </section>

        {/* Right column: 7-day chart + recent reviews */}
        <div className="lg:col-span-5 space-y-5">
          {/* Subtle 7-day Revenue Chart */}
          <section className="rounded-[24px] bg-surface p-4 sm:p-5 space-y-3" style={{ boxShadow: 'var(--shadow-xs)' }}>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-fg">روند ۷ روز اخیر</h2>
              <span className="text-[11px] text-fg-subtle inline-flex items-center gap-1">
                <Clock className="w-3 h-3" /> درآمد ثبت‌شده
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4">
              {chartData.map((d) => {
                const pct = d.revenue > 0 ? Math.max(14, Math.round((d.revenue / maxChartRev) * 100)) : 6;
                return (
                  <div key={d.iso} className="flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[10px] font-bold text-fg-subtle tabular-nums">
                      {d.count > 0 ? toPersianDigits(d.count) : ''}
                    </span>
                    <div
                      className="w-full max-w-[28px] rounded-t-xl transition-all duration-500"
                      style={{
                        height: `${pct}%`,
                        backgroundColor: d.isToday
                          ? 'var(--accent)'
                          : d.revenue > 0
                          ? 'var(--brand)'
                          : 'var(--surface-tint)',
                      }}
                      title={`${d.label}: ${formatToman(d.revenue)} (${toPersianDigits(d.count)} نوبت)`}
                    />
                    <span
                      className={`text-[9px] sm:text-[10px] truncate max-w-full tabular-nums ${
                        d.isToday ? 'font-extrabold text-accent-ink' : 'text-fg-subtle'
                      }`}
                    >
                      {d.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Latest customer reviews */}
          <section className="rounded-[24px] bg-surface p-4 sm:p-5 space-y-3" style={{ boxShadow: 'var(--shadow-xs)' }}>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-fg">آخرین نظرات مشتریان</h2>
              <span className="text-[11px] font-bold text-brand-ink tabular-nums">
                {toPersianDigits(rating.reviewCount)} نظر
              </span>
            </div>

            {bizReviews.length === 0 ? (
              <p className="text-xs text-fg-subtle text-center py-4">هنوز نظری ثبت نشده است.</p>
            ) : (
              <div className="space-y-2.5">
                {bizReviews.map((rev) => (
                  <div key={rev.id} className="rounded-2xl bg-surface-soft p-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-fg truncate">
                        {rev.authorPublicName}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-extrabold text-fg tabular-nums shrink-0">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        {formatRating(rev.rating)}
                      </span>
                    </div>
                    <p className="text-xs text-fg-muted line-clamp-2 leading-relaxed">
                      {rev.comment}
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-fg-subtle">
                      <span className="truncate">{rev.staffName}</span>
                      <span className="tabular-nums shrink-0">{formatJalaliSlashFa(rev.dateJalali)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
