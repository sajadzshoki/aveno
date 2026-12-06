import React from 'react';
import { Copy, FlaskConical, Printer, ShieldCheck } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { formatJalaliSlashFa } from '../utils/jalali';
import {
  formatDurationFa,
  formatPhoneFa,
  formatToman,
  modeLabel,
  toPersianDigits,
} from '../utils/persian';
import { BrandMark } from './BrandMark';
import { Modal } from './Modal';
import { PaymentStatusBadge } from './StatusBadge';

export const ReceiptModal: React.FC = () => {
  const {
    activeReceiptBookingId,
    activeReceiptTxId,
    closeReceipt,
    bookings,
    transactions,
    pushToast,
    role,
  } = useApp();

  const open = Boolean(activeReceiptBookingId || activeReceiptTxId);
  const tx = activeReceiptTxId
    ? transactions.find((t) => t.id === activeReceiptTxId)
    : transactions.find((t) => t.bookingId === activeReceiptBookingId);
  const booking = activeReceiptBookingId
    ? bookings.find((b) => b.id === activeReceiptBookingId)
    : tx
    ? bookings.find((b) => b.id === tx.bookingId)
    : undefined;

  const relatedTxs = booking
    ? transactions.filter((t) => t.bookingId === booking.id)
    : tx
    ? [tx]
    : [];

  if (!open || (!booking && !tx)) return null;

  const trackingCode = booking?.trackingCode ?? tx!.trackingCode;
  const status = booking?.paymentStatus ?? tx!.status;

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(trackingCode);
      pushToast({ type: 'success', title: 'کد پیگیری کپی شد' });
    } catch {
      pushToast({ type: 'info', title: `کد پیگیری: ${toPersianDigits(trackingCode)}` });
    }
  };

  return (
    <Modal
      open={open}
      onClose={closeReceipt}
      title="رسید پرداخت و رزرو"
      subtitle="نسخه آزمایشی (شبیه‌سازی‌شده)"
      size="md"
      footer={
        <div className="flex items-center gap-2.5 no-print">
          <button
            type="button"
            onClick={copyCode}
            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-surface-soft hover:bg-surface-tint text-fg text-sm font-semibold transition-colors"
          >
            <Copy className="w-4 h-4" />
            کپی کد پیگیری
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-sm font-semibold transition-colors"
          >
            <Printer className="w-4 h-4" />
            چاپ / ذخیره PDF
          </button>
        </div>
      }
    >
      <div id="printable-receipt" className="space-y-4">
        {/* Clear simulated transaction notice */}
        <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-warn-soft text-warn text-xs font-semibold">
          <FlaskConical className="w-4 h-4 shrink-0" />
          <span>این رسید مربوط به پرداخت شبیه‌سازی‌شده (آزمایشی) است و تراکنش بانکی واقعی انجام نشده است.</span>
        </div>

        {/* Receipt card body */}
        <div className="rounded-2xl bg-surface-soft p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3.5" style={{ borderBottom: '1px dashed var(--line-strong)' }}>
            <BrandMark role={role} size="sm" />
            <PaymentStatusBadge status={status} />
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm">
            <div>
              <p className="text-[11px] text-fg-subtle">کد پیگیری نوبت</p>
              <p className="font-bold text-fg tabular-nums mt-0.5" dir="ltr" style={{ textAlign: 'right' }}>
                {toPersianDigits(trackingCode)}
              </p>
            </div>
            {tx && (
              <div>
                <p className="text-[11px] text-fg-subtle">شماره مرجع آزمایشی</p>
                <p className="font-bold text-fg tabular-nums mt-0.5" dir="ltr" style={{ textAlign: 'right' }}>
                  {toPersianDigits(tx.referenceCode)}
                </p>
              </div>
            )}
            <div className="col-span-2">
              <p className="text-[11px] text-fg-subtle">کسب‌وکار</p>
              <p className="font-bold text-fg mt-0.5">{booking?.businessName ?? tx!.businessName}</p>
            </div>
            <div className="col-span-2">
              <p className="text-[11px] text-fg-subtle">خدمت</p>
              <p className="font-semibold text-fg mt-0.5">{booking?.serviceTitle ?? tx!.serviceTitle}</p>
            </div>
            <div>
              <p className="text-[11px] text-fg-subtle">متخصص / ارائه‌دهنده</p>
              <p className="font-semibold text-fg mt-0.5">{booking?.staffName ?? tx!.staffName}</p>
            </div>
            {booking && (
              <div>
                <p className="text-[11px] text-fg-subtle">نوع مراجعه</p>
                <p className="font-semibold text-fg mt-0.5">
                  {modeLabel(booking.mode)} ({formatDurationFa(booking.durationMinutes)})
                </p>
              </div>
            )}
            {booking && (
              <div>
                <p className="text-[11px] text-fg-subtle">تاریخ و ساعت نوبت</p>
                <p className="font-semibold text-fg tabular-nums mt-0.5">
                  {formatJalaliSlashFa(booking.dateJalali)} — ساعت {toPersianDigits(booking.timeSlot)}
                </p>
              </div>
            )}
            <div>
              <p className="text-[11px] text-fg-subtle">نام عمومی مشتری</p>
              <p className="font-semibold text-fg mt-0.5">
                {booking?.customer.publicName ?? tx!.customerPublicName}
              </p>
              <p className="text-[11px] text-fg-subtle mt-0.5" dir="ltr" style={{ textAlign: 'right' }}>
                @{booking?.customer.username ?? tx!.customerUsername}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-fg-subtle">شماره تماس مشتری</p>
              <p className="font-semibold text-fg tabular-nums mt-0.5" dir="ltr" style={{ textAlign: 'right' }}>
                {formatPhoneFa(booking?.customer.phone ?? tx!.customerPhone)}
              </p>
            </div>
          </div>

          {/* Financial breakdown */}
          {booking && (
            <div className="pt-3.5 space-y-2 text-xs sm:text-sm" style={{ borderTop: '1px dashed var(--line-strong)' }}>
              <div className="flex items-center justify-between">
                <span className="text-fg-muted">مبلغ کل خدمت</span>
                <span className="font-semibold text-fg tabular-nums">{formatToman(booking.totalPrice)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-fg-muted">بیعانه تعیین‌شده</span>
                <span className="font-semibold text-fg tabular-nums">{formatToman(booking.depositAmount)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-fg-muted">جمع پرداخت‌شده (آزمایشی)</span>
                <span className="font-bold text-ok tabular-nums">{formatToman(booking.paidAmount)}</span>
              </div>
              {booking.refundedAmount > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-fg-muted">مبلغ بازپرداخت‌شده</span>
                  <span className="font-bold text-warn tabular-nums">{formatToman(booking.refundedAmount)}</span>
                </div>
              )}
              <div
                className="flex items-center justify-between pt-2 text-sm font-extrabold"
                style={{ borderTop: '1px solid var(--line)' }}
              >
                <span className="text-fg">مانده قابل پرداخت</span>
                <span className={`tabular-nums ${booking.remainingAmount > 0 ? 'text-brand-ink' : 'text-ok'}`}>
                  {booking.remainingAmount > 0 ? formatToman(booking.remainingAmount) : 'تسویه‌شده'}
                </span>
              </div>
            </div>
          )}

          {/* Related transaction log */}
          {relatedTxs.length > 0 && (
            <div className="pt-3 space-y-2" style={{ borderTop: '1px solid var(--line)' }}>
              <p className="text-[11px] font-bold text-fg-subtle">تراکنش‌های ثبت‌شده</p>
              {relatedTxs.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 text-xs bg-surface rounded-xl px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-fg truncate">
                      {item.type === 'deposit'
                        ? 'پرداخت بیعانه'
                        : item.type === 'refund'
                        ? 'بازپرداخت وجه'
                        : 'تسویه حساب'}
                    </p>
                    <p className="text-[11px] text-fg-subtle tabular-nums">
                      {formatJalaliSlashFa(item.dateJalali)} · {toPersianDigits(item.time)}
                    </p>
                  </div>
                  <div className="text-left shrink-0">
                    <p className="font-bold text-fg tabular-nums">{formatToman(item.amount)}</p>
                    <p className="text-[10px] text-fg-subtle tabular-nums" dir="ltr">
                      {toPersianDigits(item.referenceCode)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 text-[11px] text-fg-subtle px-1">
          <ShieldCheck className="w-3.5 h-3.5 text-brand shrink-0" />
          <span>در تمامی رسیدها تنها هویت عمومی مشتری نمایش داده می‌شود.</span>
        </div>
      </div>
    </Modal>
  );
};
