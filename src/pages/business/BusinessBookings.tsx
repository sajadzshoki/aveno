import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Phone,
  Receipt,
  Search,
  ShieldCheck,
  Wallet,
  XCircle,
} from 'lucide-react';
import type { Booking, BookingStatus } from '../../types';
import { useApp } from '../../store/AppContext';
import { formatJalaliSlashFa } from '../../utils/jalali';
import { formatPhoneFa, formatToman, toPersianDigits } from '../../utils/persian';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { BookingStatusBadge, ModeChip, PaymentStatusBadge } from '../../components/StatusBadge';

export const BusinessBookings: React.FC = () => {
  const {
    activeBusiness,
    bookings,
    confirmBooking,
    completeBooking,
    settleBookingRemaining,
    cancelBooking,
    openReceipt,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'all'>('all');
  const [staffFilter, setStaffFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [refundOnCancel, setRefundOnCancel] = useState(true);

  const bizBookings = useMemo(
    () => bookings.filter((b) => b.businessId === activeBusiness.id),
    [bookings, activeBusiness.id]
  );

  const counts = useMemo(
    () => ({
      all: bizBookings.length,
      pending: bizBookings.filter((b) => b.status === 'pending').length,
      upcoming: bizBookings.filter((b) => b.status === 'upcoming').length,
      completed: bizBookings.filter((b) => b.status === 'completed').length,
      cancelled: bizBookings.filter((b) => b.status === 'cancelled').length,
    }),
    [bizBookings]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bizBookings
      .filter((b) => {
        if (statusFilter !== 'all' && b.status !== statusFilter) return false;
        if (staffFilter !== 'all' && b.staffId !== staffFilter) return false;
        if (q) {
          const hay = `${b.customer.publicName} ${b.customer.username} ${b.customer.phone} ${b.trackingCode} ${b.serviceTitle} ${b.staffName}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) =>
        `${b.dateGregorian} ${b.timeSlot}`.localeCompare(`${a.dateGregorian} ${a.timeSlot}`)
      );
  }, [bizBookings, statusFilter, staffFilter, query]);

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg sm:text-xl font-extrabold text-fg">مدیریت رزروها</h1>
          <p className="text-xs text-fg-subtle mt-0.5 inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-brand" />
            هویت مشتریان فقط با نام عمومی و شماره تماس نمایش داده می‌شود
          </p>
        </div>
        <span className="text-xs text-fg-muted tabular-nums">
          {toPersianDigits(filtered.length)} نوبت
        </span>
      </div>

      {/* Filters row */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-fg-subtle absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو بر اساس نام عمومی مشتری، @نام‌کاربری، موبایل یا کد پیگیری..."
            className="w-full rounded-2xl bg-surface text-fg placeholder:text-fg-subtle text-sm py-2.5 pr-10 pl-3 focus:outline-none focus:ring-2 focus:ring-brand"
            style={{ boxShadow: 'var(--shadow-xs)' }}
          />
        </div>

        <select
          value={staffFilter}
          onChange={(e) => setStaffFilter(e.target.value)}
          aria-label="فیلتر متخصص"
          className="rounded-2xl bg-surface text-fg text-xs font-bold px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand"
          style={{ boxShadow: 'var(--shadow-xs)' }}
        >
          <option value="all">همه کارکنان</option>
          {activeBusiness.staff.map((st) => (
            <option key={st.id} value={st.id}>
              {st.name}
            </option>
          ))}
        </select>
      </div>

      {/* Status pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {(
          [
            { id: 'all', label: 'همه', count: counts.all },
            { id: 'pending', label: 'در انتظار تأیید', count: counts.pending },
            { id: 'upcoming', label: 'پیش‌رو', count: counts.upcoming },
            { id: 'completed', label: 'انجام‌شده', count: counts.completed },
            { id: 'cancelled', label: 'لغوشده', count: counts.cancelled },
          ] as { id: BookingStatus | 'all'; label: string; count: number }[]
        ).map((pill) => {
          const active = statusFilter === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => setStatusFilter(pill.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                active ? 'bg-brand text-brand-fg' : 'bg-surface text-fg-muted hover:text-fg'
              }`}
            >
              {pill.label}
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] tabular-nums ${
                  active ? 'bg-white/20 text-brand-fg' : 'bg-surface-soft text-fg-subtle'
                }`}
              >
                {toPersianDigits(pill.count)}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[24px] bg-surface p-10 text-center space-y-2">
          <Calendar className="w-8 h-8 text-fg-subtle mx-auto" />
          <p className="text-sm font-bold text-fg">رزروی با این مشخصات یافت نشد</p>
        </div>
      ) : (
        <>
          {/* MOBILE & TABLET STACKED CARDS (<1024px) */}
          <div className="lg:hidden space-y-3">
            {filtered.map((bk) => (
              <div
                key={bk.id}
                className="rounded-2xl bg-surface p-4 space-y-3"
                style={{ boxShadow: 'var(--shadow-xs)' }}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <BookingStatusBadge status={bk.status} compact />
                    <PaymentStatusBadge status={bk.paymentStatus} compact />
                  </div>
                  <span className="text-[11px] font-bold text-fg-subtle tabular-nums" dir="ltr">
                    {toPersianDigits(bk.trackingCode)}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-extrabold text-fg">{bk.customer.publicName}</p>
                    <span className="text-[11px] text-fg-subtle" dir="ltr">
                      @{bk.customer.username}
                    </span>
                  </div>
                  <p className="text-xs text-fg-muted inline-flex items-center gap-1 tabular-nums" dir="ltr">
                    <Phone className="w-3 h-3" />
                    {formatPhoneFa(bk.customer.phone)}
                  </p>
                  <p className="text-xs font-semibold text-fg pt-1">{bk.serviceTitle}</p>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-fg-subtle tabular-nums">
                    <span>{bk.staffName}</span>
                    <span>·</span>
                    <span>
                      {formatJalaliSlashFa(bk.dateJalali)} ساعت {toPersianDigits(bk.timeSlot)}
                    </span>
                    <ModeChip mode={bk.mode} compact />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-xl bg-surface-soft p-2.5 text-[11px] tabular-nums">
                  <div>
                    <span className="text-fg-subtle block">کل</span>
                    <strong className="text-fg">{formatToman(bk.totalPrice, false)}</strong>
                  </div>
                  <div>
                    <span className="text-fg-subtle block">پرداختی</span>
                    <strong className="text-ok">{formatToman(bk.paidAmount, false)}</strong>
                  </div>
                  <div>
                    <span className="text-fg-subtle block">مانده</span>
                    <strong className={bk.remainingAmount > 0 ? 'text-accent-ink' : 'text-fg-subtle'}>
                      {formatToman(bk.remainingAmount, false)}
                    </strong>
                  </div>
                </div>

                {bk.note && (
                  <p className="text-[11px] text-fg-muted bg-surface-soft/60 rounded-xl px-3 py-1.5">
                    یادداشت: {bk.note}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {bk.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => confirmBooking(bk.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-brand text-brand-fg text-xs font-bold"
                    >
                      <Check className="w-3.5 h-3.5" /> تأیید
                    </button>
                  )}
                  {(bk.status === 'upcoming' || bk.status === 'pending') && (
                    <button
                      type="button"
                      onClick={() => completeBooking(bk.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-ok text-white text-xs font-bold"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> انجام شد
                    </button>
                  )}
                  {bk.status !== 'cancelled' && bk.remainingAmount > 0 && (
                    <button
                      type="button"
                      onClick={() => settleBookingRemaining(bk.id, undefined, undefined, true)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-surface-soft text-fg text-xs font-bold"
                    >
                      <Wallet className="w-3.5 h-3.5" /> ثبت تسویه
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openReceipt({ bookingId: bk.id })}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-surface-soft text-fg text-xs font-semibold"
                  >
                    <Receipt className="w-3.5 h-3.5" /> رسید
                  </button>
                  {(bk.status === 'upcoming' || bk.status === 'pending') && (
                    <button
                      type="button"
                      onClick={() => {
                        setCancelTarget(bk);
                        setCancelReason('');
                        setRefundOnCancel(bk.paidAmount > 0);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-danger-soft text-danger text-xs font-bold mr-auto"
                    >
                      <XCircle className="w-3.5 h-3.5" /> لغو
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* DESKTOP CLEAN TABLE (1024px+) */}
          <div className="hidden lg:block rounded-[24px] bg-surface overflow-hidden" style={{ boxShadow: 'var(--shadow-xs)' }}>
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse text-xs">
                <thead>
                  <tr className="bg-surface-soft text-fg-muted font-bold">
                    <th className="py-3.5 px-4">مشتری (هویت عمومی)</th>
                    <th className="py-3.5 px-3">خدمت و متخصص</th>
                    <th className="py-3.5 px-3">زمان نوبت</th>
                    <th className="py-3.5 px-3">مالی (تومان)</th>
                    <th className="py-3.5 px-3">وضعیت</th>
                    <th className="py-3.5 px-4 text-left">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtered.map((bk) => (
                    <tr key={bk.id} className="hover:bg-surface-soft/50 transition-colors">
                      <td className="py-3.5 px-4 align-top">
                        <p className="font-bold text-fg text-sm">{bk.customer.publicName}</p>
                        <p className="text-[11px] text-fg-subtle mt-0.5" dir="ltr" style={{ textAlign: 'right' }}>
                          @{bk.customer.username}
                        </p>
                        <p className="text-[11px] text-fg-muted tabular-nums mt-0.5" dir="ltr" style={{ textAlign: 'right' }}>
                          {formatPhoneFa(bk.customer.phone)}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 align-top max-w-[240px]">
                        <p className="font-bold text-fg leading-snug">{bk.serviceTitle}</p>
                        <p className="text-[11px] text-fg-muted mt-0.5">{bk.staffName}</p>
                        <div className="mt-1 flex items-center gap-1.5">
                          <ModeChip mode={bk.mode} compact />
                          <span className="text-[10px] text-fg-subtle tabular-nums" dir="ltr">
                            {toPersianDigits(bk.trackingCode)}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 align-top tabular-nums whitespace-nowrap">
                        <p className="font-bold text-fg">{formatJalaliSlashFa(bk.dateJalali)}</p>
                        <p className="text-[11px] text-fg-muted mt-0.5">
                          ساعت {toPersianDigits(bk.timeSlot)}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 align-top tabular-nums whitespace-nowrap">
                        <p className="font-bold text-fg">{formatToman(bk.totalPrice, false)}</p>
                        <p className="text-[11px] text-ok mt-0.5">
                          پرداختی: {formatToman(bk.paidAmount, false)}
                        </p>
                        {bk.remainingAmount > 0 && (
                          <p className="text-[11px] text-accent-ink">
                            مانده: {formatToman(bk.remainingAmount, false)}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-3 align-top">
                        <div className="flex flex-col items-start gap-1">
                          <BookingStatusBadge status={bk.status} compact />
                          <PaymentStatusBadge status={bk.paymentStatus} compact />
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          {bk.status === 'pending' && (
                            <button
                              type="button"
                              onClick={() => confirmBooking(bk.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-brand text-brand-fg font-bold hover:bg-brand-hover"
                            >
                              تأیید
                            </button>
                          )}
                          {(bk.status === 'upcoming' || bk.status === 'pending') && (
                            <button
                              type="button"
                              onClick={() => completeBooking(bk.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-ok text-white font-bold hover:opacity-90"
                            >
                              انجام شد
                            </button>
                          )}
                          {bk.status !== 'cancelled' && bk.remainingAmount > 0 && (
                            <button
                              type="button"
                              onClick={() => settleBookingRemaining(bk.id, undefined, undefined, true)}
                              className="px-2.5 py-1.5 rounded-lg bg-surface-soft text-fg font-bold hover:bg-surface-tint"
                            >
                              تسویه
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openReceipt({ bookingId: bk.id })}
                            className="p-1.5 rounded-lg bg-surface-soft text-fg-muted hover:text-fg"
                            title="مشاهده رسید"
                          >
                            <Receipt className="w-4 h-4" />
                          </button>
                          {(bk.status === 'upcoming' || bk.status === 'pending') && (
                            <button
                              type="button"
                              onClick={() => {
                                setCancelTarget(bk);
                                setCancelReason('');
                                setRefundOnCancel(bk.paidAmount > 0);
                              }}
                              className="p-1.5 rounded-lg bg-danger-soft text-danger hover:opacity-90"
                              title="لغو نوبت"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Cancel confirmation */}
      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (!cancelTarget) return;
          cancelBooking(cancelTarget.id, cancelReason || 'لغو توسط کسب‌وکار', refundOnCancel);
        }}
        title="لغو رزرو مشتری"
        description={
          cancelTarget
            ? `آیا از لغو نوبت ${cancelTarget.customer.publicName} برای «${cancelTarget.serviceTitle}» اطمینان دارید؟`
            : ''
        }
        confirmLabel="لغو نوبت"
        danger
      >
        {cancelTarget && (
          <div className="space-y-3">
            {cancelTarget.paidAmount > 0 && (
              <label className="flex items-center gap-2.5 text-xs font-semibold text-fg bg-surface-soft p-3 rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={refundOnCancel}
                  onChange={(e) => setRefundOnCancel(e.target.checked)}
                  className="accent-brand w-4 h-4"
                />
                <span>
                  بازپرداخت آزمایشی مبلغ {formatToman(cancelTarget.paidAmount)} به مشتری (تغییر وضعیت به «بازپرداخت‌شده»)
                </span>
              </label>
            )}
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
    </div>
  );
};
