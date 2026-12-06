import React, { useMemo, useState } from 'react';
import { FlaskConical, Receipt, ShieldCheck } from 'lucide-react';
import type { PaymentStatus } from '../../types';
import { useApp } from '../../store/AppContext';
import { formatJalaliSlashFa } from '../../utils/jalali';
import {
  formatCompactToman,
  formatPhoneFa,
  formatToman,
  paymentStatusLabel,
  toPersianDigits,
} from '../../utils/persian';
import { PaymentStatusBadge } from '../../components/StatusBadge';

export const BusinessFinance: React.FC = () => {
  const { activeBusiness, bookings, transactions, openReceipt } = useApp();
  const [filter, setFilter] = useState<PaymentStatus | 'all'>('all');

  const bizBookings = useMemo(
    () => bookings.filter((b) => b.businessId === activeBusiness.id),
    [bookings, activeBusiness.id]
  );

  const bizTx = useMemo(
    () => transactions.filter((t) => t.businessId === activeBusiness.id),
    [transactions, activeBusiness.id]
  );

  const summary = useMemo(() => {
    const settledAmt = bizBookings
      .filter((b) => b.paymentStatus === 'settled')
      .reduce((s, b) => s + b.paidAmount, 0);
    const settledCount = bizBookings.filter((b) => b.paymentStatus === 'settled').length;

    const depositAmt = bizBookings
      .filter((b) => b.paymentStatus === 'deposit_paid')
      .reduce((s, b) => s + b.paidAmount, 0);
    const depositCount = bizBookings.filter((b) => b.paymentStatus === 'deposit_paid').length;

    const cancelledRetainedAmt = bizBookings
      .filter((b) => b.paymentStatus === 'cancelled')
      .reduce((s, b) => s + b.paidAmount, 0);
    const cancelledCount = bizBookings.filter((b) => b.status === 'cancelled').length;

    const refundedAmt = bizBookings
      .filter((b) => b.paymentStatus === 'refunded')
      .reduce((s, b) => s + b.refundedAmount, 0);
    const refundedCount = bizBookings.filter((b) => b.paymentStatus === 'refunded').length;

    const outstandingAmt = bizBookings
      .filter((b) => b.status !== 'cancelled')
      .reduce((s, b) => s + b.remainingAmount, 0);

    const totalRevenue = settledAmt + depositAmt + cancelledRetainedAmt;

    return {
      totalRevenue,
      settledAmt,
      settledCount,
      depositAmt,
      depositCount,
      outstandingAmt,
      cancelledCount,
      cancelledRetainedAmt,
      refundedAmt,
      refundedCount,
    };
  }, [bizBookings]);

  const filteredTx = useMemo(() => {
    if (filter === 'all') return bizTx;
    return bizTx.filter((t) => t.status === filter);
  }, [bizTx, filter]);

  const barTotal = Math.max(
    1,
    summary.settledAmt + summary.depositAmt + summary.outstandingAmt + summary.refundedAmt
  );

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg sm:text-xl font-extrabold text-fg">مدیریت مالی</h1>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warn-soft text-warn text-[11px] font-bold">
          <FlaskConical className="w-3.5 h-3.5" />
          مبالغ و رسیدهای آزمایشی (شبیه‌سازی‌شده)
        </span>
      </div>

      {/* 6 Financial KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <div className="rounded-2xl bg-brand text-brand-fg p-4">
          <span className="text-[11px] font-semibold opacity-85">کل درآمد دریافتی</span>
          <p className="text-lg sm:text-2xl font-extrabold tabular-nums mt-1.5">
            {formatCompactToman(summary.totalRevenue)}
          </p>
          <p className="text-[10px] opacity-75 mt-1 tabular-nums">
            {formatToman(summary.totalRevenue)}
          </p>
        </div>

        <div className="rounded-2xl bg-surface p-4" style={{ boxShadow: 'var(--shadow-xs)' }}>
          <span className="text-[11px] font-semibold text-fg-muted">بیعانه‌های دریافتی</span>
          <p className="text-lg sm:text-xl font-extrabold text-info tabular-nums mt-1.5">
            {formatToman(summary.depositAmt)}
          </p>
          <p className="text-[10px] text-fg-subtle mt-1 tabular-nums">
            {toPersianDigits(summary.depositCount)} نوبت در جریان
          </p>
        </div>

        <div className="rounded-2xl bg-surface p-4" style={{ boxShadow: 'var(--shadow-xs)' }}>
          <span className="text-[11px] font-semibold text-fg-muted">نوبت‌های تسویه‌شده</span>
          <p className="text-lg sm:text-xl font-extrabold text-ok tabular-nums mt-1.5">
            {formatToman(summary.settledAmt)}
          </p>
          <p className="text-[10px] text-fg-subtle mt-1 tabular-nums">
            {toPersianDigits(summary.settledCount)} نوبت کامل
          </p>
        </div>

        <div className="rounded-2xl bg-surface p-4" style={{ boxShadow: 'var(--shadow-xs)' }}>
          <span className="text-[11px] font-semibold text-fg-muted">مانده‌های دریافت‌نشده</span>
          <p className="text-lg sm:text-xl font-extrabold text-accent-ink tabular-nums mt-1.5">
            {formatToman(summary.outstandingAmt)}
          </p>
          <p className="text-[10px] text-fg-subtle mt-1">تسویه هنگام مراجعه</p>
        </div>

        <div className="rounded-2xl bg-surface p-4" style={{ boxShadow: 'var(--shadow-xs)' }}>
          <span className="text-[11px] font-semibold text-fg-muted">نوبت‌های لغوشده</span>
          <p className="text-lg sm:text-xl font-extrabold text-danger tabular-nums mt-1.5">
            {toPersianDigits(summary.cancelledCount)} نوبت
          </p>
          <p className="text-[10px] text-fg-subtle mt-1 tabular-nums">
            بیعانه غیرقابل استرداد: {formatToman(summary.cancelledRetainedAmt)}
          </p>
        </div>

        <div className="rounded-2xl bg-surface p-4" style={{ boxShadow: 'var(--shadow-xs)' }}>
          <span className="text-[11px] font-semibold text-fg-muted">بازپرداخت‌ها</span>
          <p className="text-lg sm:text-xl font-extrabold text-warn tabular-nums mt-1.5">
            {formatToman(summary.refundedAmt)}
          </p>
          <p className="text-[10px] text-fg-subtle mt-1 tabular-nums">
            {toPersianDigits(summary.refundedCount)} مورد مستردشده
          </p>
        </div>
      </div>

      {/* Proportion bar */}
      <section className="rounded-2xl bg-surface p-4 sm:p-5 space-y-3" style={{ boxShadow: 'var(--shadow-xs)' }}>
        <p className="text-xs font-bold text-fg">ترکیب گردش مالی</p>
        <div className="h-3 rounded-full overflow-hidden flex bg-surface-soft gap-0.5">
          <div
            style={{ width: `${(summary.settledAmt / barTotal) * 100}%`, backgroundColor: 'var(--ok)' }}
            title={`تسویه‌شده: ${formatToman(summary.settledAmt)}`}
          />
          <div
            style={{ width: `${(summary.depositAmt / barTotal) * 100}%`, backgroundColor: 'var(--info)' }}
            title={`بیعانه پرداخت‌شده: ${formatToman(summary.depositAmt)}`}
          />
          <div
            style={{ width: `${(summary.outstandingAmt / barTotal) * 100}%`, backgroundColor: 'var(--accent)' }}
            title={`مانده: ${formatToman(summary.outstandingAmt)}`}
          />
          <div
            style={{ width: `${(summary.refundedAmt / barTotal) * 100}%`, backgroundColor: 'var(--warn)' }}
            title={`بازپرداخت‌شده: ${formatToman(summary.refundedAmt)}`}
          />
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-fg-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-ok" /> تسویه‌شده
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-info" /> بیعانه پرداخت‌شده
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-accent" /> مانده در انتظار تسویه
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-warn" /> بازپرداخت‌شده
          </span>
        </div>
      </section>

      {/* Filter pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {(['all', 'deposit_paid', 'settled', 'cancelled', 'refunded'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
              filter === st ? 'bg-brand text-brand-fg' : 'bg-surface text-fg-muted hover:text-fg'
            }`}
          >
            {st === 'all' ? 'همه تراکنش‌ها' : paymentStatusLabel(st)}
          </button>
        ))}
      </div>

      {/* Transaction history */}
      {filteredTx.length === 0 ? (
        <div className="rounded-2xl bg-surface p-8 text-center text-sm text-fg-muted">
          تراکنشی در این دسته وجود ندارد.
        </div>
      ) : (
        <>
          {/* Mobile cards */}
          <div className="lg:hidden space-y-2.5">
            {filteredTx.map((tx) => (
              <button
                key={tx.id}
                type="button"
                onClick={() => openReceipt({ txId: tx.id, bookingId: tx.bookingId })}
                className="w-full rounded-2xl bg-surface p-4 text-right space-y-2 hover:bg-surface-elevated transition-colors"
                style={{ boxShadow: 'var(--shadow-xs)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <PaymentStatusBadge status={tx.status} compact />
                  <span className="text-sm font-extrabold text-fg tabular-nums">
                    {formatToman(tx.amount)}
                  </span>
                </div>
                <p className="text-xs font-bold text-fg">{tx.customerPublicName}</p>
                <p className="text-[11px] text-fg-muted truncate">
                  {tx.serviceTitle} · {tx.staffName}
                </p>
                <div className="flex items-center justify-between text-[10px] text-fg-subtle tabular-nums pt-1" style={{ borderTop: '1px solid var(--line)' }}>
                  <span>
                    {formatJalaliSlashFa(tx.dateJalali)} — {toPersianDigits(tx.time)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-brand-ink font-semibold">
                    <Receipt className="w-3 h-3" />
                    مشاهده رسید
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden lg:block rounded-[24px] bg-surface overflow-hidden" style={{ boxShadow: 'var(--shadow-xs)' }}>
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse text-xs">
                <thead>
                  <tr className="bg-surface-soft text-fg-muted font-bold">
                    <th className="py-3.5 px-4">شماره مرجع</th>
                    <th className="py-3.5 px-3">مشتری (عمومی)</th>
                    <th className="py-3.5 px-3">خدمت</th>
                    <th className="py-3.5 px-3">تاریخ و ساعت</th>
                    <th className="py-3.5 px-3">وضعیت</th>
                    <th className="py-3.5 px-3">مبلغ</th>
                    <th className="py-3.5 px-4 text-left">رسید</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredTx.map((tx) => (
                    <tr key={tx.id} className="hover:bg-surface-soft/50 transition-colors">
                      <td className="py-3.5 px-4 tabular-nums font-semibold text-fg" dir="ltr" style={{ textAlign: 'right' }}>
                        {toPersianDigits(tx.referenceCode)}
                        <span className="block text-[10px] text-fg-subtle">
                          {toPersianDigits(tx.trackingCode)}
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        <p className="font-bold text-fg">{tx.customerPublicName}</p>
                        <p className="text-[11px] text-fg-subtle tabular-nums" dir="ltr" style={{ textAlign: 'right' }}>
                          {formatPhoneFa(tx.customerPhone)}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 max-w-[220px]">
                        <p className="font-semibold text-fg truncate">{tx.serviceTitle}</p>
                        <p className="text-[11px] text-fg-muted truncate">{tx.staffName}</p>
                      </td>
                      <td className="py-3.5 px-3 tabular-nums whitespace-nowrap text-fg-muted">
                        {formatJalaliSlashFa(tx.dateJalali)} · {toPersianDigits(tx.time)}
                      </td>
                      <td className="py-3.5 px-3">
                        <PaymentStatusBadge status={tx.status} compact />
                      </td>
                      <td className="py-3.5 px-3 font-extrabold text-fg tabular-nums whitespace-nowrap">
                        {formatToman(tx.amount)}
                      </td>
                      <td className="py-3.5 px-4 text-left">
                        <button
                          type="button"
                          onClick={() => openReceipt({ txId: tx.id, bookingId: tx.bookingId })}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface-soft hover:bg-surface-tint text-fg font-bold"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                          رسید
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <p className="text-[11px] text-fg-subtle inline-flex items-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-brand" />
        اسم خودمونی مشتریان خصوصی است و در گزارش‌ها و رسیدهای کسب‌وکار هرگز ثبت یا نمایش داده نمی‌شود.
      </p>
    </div>
  );
};
