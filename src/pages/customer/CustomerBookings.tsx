import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  FlaskConical,
  Loader2,
  Receipt,
  Star,
  Wallet,
  XCircle,
} from 'lucide-react';
import type { Booking } from '../../types';
import { processSimulatedPayment } from '../../services/api';
import { useApp } from '../../store/AppContext';
import { formatJalaliFullFa, formatJalaliSlashFa, TODAY_GREGORIAN } from '../../utils/jalali';
import { formatDurationFa, formatToman, toPersianDigits } from '../../utils/persian';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Modal } from '../../components/Modal';
import { ReviewModal } from '../../components/ReviewModal';
import { BookingStatusBadge, ModeChip, PaymentStatusBadge } from '../../components/StatusBadge';

type FilterTab = 'upcoming' | 'completed' | 'cancelled' | 'all';

export const CustomerBookings: React.FC = () => {
  const {
    bookings,
    customerAccount,
    openReceipt,
    openBusinessProfile,
    settleBookingRemaining,
    cancelBooking,
    navigateToSearch,
    reviews,
  } = useApp();

  const [tab, setTab] = useState<FilterTab>('upcoming');
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [settleTarget, setSettleTarget] = useState<Booking | null>(null);
  const [settling, setSettling] = useState(false);
  const [reviewTarget, setReviewTarget] = useState<Booking | null>(null);

  const myBookings = useMemo(() => {
    return bookings.filter((b) => b.customer.id === customerAccount.id);
  }, [bookings, customerAccount.id]);

  const counts = useMemo(
    () => ({
      upcoming: myBookings.filter((b) => b.status === 'upcoming' || b.status === 'pending').length,
      completed: myBookings.filter((b) => b.status === 'completed').length,
      cancelled: myBookings.filter((b) => b.status === 'cancelled').length,
      all: myBookings.length,
    }),
    [myBookings]
  );

  const visibleBookings = useMemo(() => {
    if (tab === 'upcoming') {
      return myBookings.filter((b) => b.status === 'upcoming' || b.status === 'pending');
    }
    if (tab === 'completed') return myBookings.filter((b) => b.status === 'completed');
    if (tab === 'cancelled') return myBookings.filter((b) => b.status === 'cancelled');
    return myBookings;
  }, [myBookings, tab]);

  const handleConfirmSettle = async () => {
    if (!settleTarget) return;
    setSettling(true);
    try {
      const res = await processSimulatedPayment({ amount: settleTarget.remainingAmount });
      if (res.ok && res.referenceCode) {
        settleBookingRemaining(settleTarget.id, res.referenceCode, res.timestamp, false);
        const bid = settleTarget.id;
        setSettleTarget(null);
        openReceipt({ bookingId: bid });
      }
    } finally {
      setSettling(false);
    }
  };

  const canRefundCancel = (bk: Booking) => bk.dateGregorian > TODAY_GREGORIAN && bk.paidAmount > 0;

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg sm:text-xl font-extrabold text-fg">نوبت‌های من</h1>
        <button
          type="button"
          onClick={() => navigateToSearch()}
          className="px-3.5 py-2 rounded-xl bg-brand text-brand-fg text-xs font-bold hover:bg-brand-hover transition-colors"
        >
          رزرو نوبت جدید
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {(
          [
            { id: 'upcoming', label: 'پیش‌رو', count: counts.upcoming },
            { id: 'completed', label: 'انجام‌شده', count: counts.completed },
            { id: 'cancelled', label: 'لغوشده', count: counts.cancelled },
            { id: 'all', label: 'همه', count: counts.all },
          ] as { id: FilterTab; label: string; count: number }[]
        ).map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors ${
                active ? 'bg-brand text-brand-fg' : 'bg-surface text-fg-muted hover:text-fg'
              }`}
            >
              {t.label}
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] tabular-nums ${
                  active ? 'bg-white/20 text-brand-fg' : 'bg-surface-soft text-fg-subtle'
                }`}
              >
                {toPersianDigits(t.count)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bookings list */}
      {visibleBookings.length === 0 ? (
        <div className="rounded-[24px] bg-surface p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-surface-soft text-fg-subtle mx-auto flex items-center justify-center">
            <Calendar className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-fg">نوبتی در این بخش ثبت نشده است</p>
          <button
            type="button"
            onClick={() => navigateToSearch()}
            className="px-4 py-2 rounded-xl bg-brand-soft text-brand-ink text-xs font-bold hover:bg-brand hover:text-brand-fg transition-colors"
          >
            جستجو و رزرو خدمت
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleBookings.map((bk) => {
            const linkedReview = bk.reviewId
              ? reviews.find((r) => r.id === bk.reviewId)
              : undefined;
            const isUpcoming = bk.status === 'upcoming' || bk.status === 'pending';

            return (
              <div
                key={bk.id}
                className="rounded-[22px] bg-surface p-4 sm:p-5 space-y-3.5"
                style={{ boxShadow: 'var(--shadow-xs)' }}
              >
                {/* Top row: status badges + tracking code */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <BookingStatusBadge status={bk.status} compact />
                    <PaymentStatusBadge status={bk.paymentStatus} compact />
                    <ModeChip mode={bk.mode} compact />
                  </div>
                  <span className="text-[11px] font-bold text-fg-subtle tabular-nums" dir="ltr">
                    {toPersianDigits(bk.trackingCode)}
                  </span>
                </div>

                {/* Main title + metadata */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <h3 className="text-sm sm:text-base font-extrabold text-fg leading-snug">
                      {bk.serviceTitle}
                    </h3>
                    <button
                      type="button"
                      onClick={() => openBusinessProfile(bk.businessId)}
                      className="text-xs font-semibold text-brand-ink hover:underline"
                    >
                      {bk.businessName}
                    </button>
                    <p className="text-xs text-fg-muted">
                      متخصص: <span className="font-medium text-fg">{bk.staffName}</span> ({bk.staffSpecialty})
                    </p>
                  </div>

                  <div className="rounded-xl bg-surface-soft px-3.5 py-2.5 text-xs space-y-1 shrink-0 tabular-nums">
                    <div className="flex items-center gap-1.5 font-bold text-fg">
                      <Calendar className="w-3.5 h-3.5 text-brand" />
                      {formatJalaliFullFa(bk.dateGregorian, false)} ({formatJalaliSlashFa(bk.dateJalali)})
                    </div>
                    <div className="flex items-center gap-1.5 text-fg-muted">
                      <Clock className="w-3.5 h-3.5 text-fg-subtle" />
                      ساعت {toPersianDigits(bk.timeSlot)} · {formatDurationFa(bk.durationMinutes)}
                    </div>
                  </div>
                </div>

                {/* Financial summary row */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 rounded-xl bg-surface-soft/75 p-3 text-xs tabular-nums">
                  <div>
                    <span className="text-[10px] text-fg-subtle block">مبلغ کل</span>
                    <span className="font-bold text-fg">{formatToman(bk.totalPrice)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-fg-subtle block">
                      {bk.paymentStatus === 'refunded' ? 'بازپرداخت‌شده' : 'پرداخت‌شده'}
                    </span>
                    <span
                      className={`font-bold ${
                        bk.paymentStatus === 'refunded' ? 'text-warn' : 'text-ok'
                      }`}
                    >
                      {bk.paymentStatus === 'refunded'
                        ? formatToman(bk.refundedAmount)
                        : formatToman(bk.paidAmount)}
                    </span>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <span className="text-[10px] text-fg-subtle block">مانده حساب</span>
                    <span
                      className={`font-bold ${
                        bk.remainingAmount > 0 ? 'text-brand-ink' : 'text-fg-subtle'
                      }`}
                    >
                      {bk.remainingAmount > 0 ? formatToman(bk.remainingAmount) : '۰ تومان'}
                    </span>
                  </div>
                </div>

                {bk.cancelReason && bk.status === 'cancelled' && (
                  <p className="text-xs text-fg-muted bg-danger-soft/50 rounded-xl px-3 py-2">
                    دلیل لغو: {bk.cancelReason}
                  </p>
                )}

                {linkedReview && (
                  <div className="rounded-xl bg-ok-soft/50 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                    <span className="text-fg-muted truncate">
                      نظر ثبت‌شده شما: «{linkedReview.comment}»
                    </span>
                    <span className="inline-flex items-center gap-0.5 font-bold text-fg shrink-0 tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {toPersianDigits(linkedReview.rating)}
                    </span>
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => openReceipt({ bookingId: bk.id })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-soft hover:bg-surface-tint text-fg text-xs font-bold transition-colors"
                  >
                    <Receipt className="w-3.5 h-3.5" />
                    جزئیات و رسید
                  </button>

                  {isUpcoming && bk.remainingAmount > 0 && (
                    <button
                      type="button"
                      onClick={() => setSettleTarget(bk)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-xs font-bold transition-colors"
                    >
                      <Wallet className="w-3.5 h-3.5" />
                      تسویه مانده (آزمایشی)
                    </button>
                  )}

                  {bk.status === 'completed' && !bk.reviewId && (
                    <button
                      type="button"
                      onClick={() => setReviewTarget(bk)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-xs font-bold transition-colors"
                    >
                      <Star className="w-3.5 h-3.5" />
                      ثبت نظر و امتیاز
                    </button>
                  )}

                  {isUpcoming && (
                    <button
                      type="button"
                      onClick={() => {
                        setCancelTarget(bk);
                        setCancelReason('');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-danger-soft/75 hover:bg-danger-soft text-danger text-xs font-bold transition-colors mr-auto"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      لغو نوبت
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel confirmation dialog */}
      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (!cancelTarget) return;
          cancelBooking(
            cancelTarget.id,
            cancelReason || 'لغو توسط مشتری',
            canRefundCancel(cancelTarget)
          );
        }}
        title="لغو نوبت"
        description={
          cancelTarget
            ? canRefundCancel(cancelTarget)
              ? `آیا از لغو نوبت «${cancelTarget.serviceTitle}» مطمئن هستید؟ مبلغ ${formatToman(
                  cancelTarget.paidAmount
                )} به‌صورت آزمایشی بازپرداخت می‌شود.`
              : `آیا از لغو نوبت «${cancelTarget.serviceTitle}» مطمئن هستید؟ با توجه به نزدیکی زمان نوبت، بیعانه قابل بازپرداخت نیست.`
            : ''
        }
        confirmLabel="بله، نوبت لغو شود"
        cancelLabel="انصراف"
        danger
      >
        {cancelTarget && (
          <div className="space-y-2">
            <p className="text-[11px] text-fg-subtle leading-relaxed bg-surface-soft rounded-xl p-2.5">
              قانون کسب‌وکار: {cancelTarget.cancellationPolicy}
            </p>
            <input
              type="text"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="دلیل لغو (اختیاری)"
              className="aveno-input text-xs"
            />
          </div>
        )}
      </ConfirmDialog>

      {/* Simulated Remaining Balance Settlement Modal */}
      <Modal
        open={Boolean(settleTarget)}
        onClose={() => !settling && setSettleTarget(null)}
        hideClose={settling}
        size="sm"
        title="تسویه مانده حساب"
        subtitle="درگاه آزمایشی (شبیه‌سازی‌شده)"
      >
        {settleTarget && (
          <div className="space-y-4">
            <div className="flex items-start gap-2 rounded-xl bg-warn-soft text-warn p-3 text-xs leading-relaxed">
              <FlaskConical className="w-4 h-4 shrink-0 mt-0.5" />
              <span>این پرداخت آزمایشی است و وجه واقعی از حساب شما برداشت نمی‌شود.</span>
            </div>

            <div className="rounded-2xl bg-surface-soft p-4 space-y-2 text-xs sm:text-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-fg-muted">خدمت</span>
                <span className="font-bold text-fg truncate max-w-[60%]">
                  {settleTarget.serviceTitle}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-fg-muted">پرداخت‌شده قبلی</span>
                <span className="font-semibold text-ok">
                  {formatToman(settleTarget.paidAmount)}
                </span>
              </div>
              <div
                className="flex justify-between pt-2 font-extrabold"
                style={{ borderTop: '1px solid var(--line)' }}
              >
                <span className="text-fg">مانده قابل تسویه</span>
                <span className="text-brand-ink">
                  {formatToman(settleTarget.remainingAmount)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={settling}
                onClick={() => setSettleTarget(null)}
                className="px-4 py-2.5 rounded-xl bg-surface-soft text-fg text-sm font-semibold"
              >
                انصراف
              </button>
              <button
                type="button"
                disabled={settling}
                onClick={handleConfirmSettle}
                className="flex-1 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-sm font-bold inline-flex items-center justify-center gap-2"
              >
                {settling ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    در حال پردازش...
                  </>
                ) : (
                  'تأیید پرداخت آزمایشی'
                )}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Review Modal */}
      <ReviewModal booking={reviewTarget} onClose={() => setReviewTarget(null)} />
    </div>
  );
};
