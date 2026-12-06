import React, { useMemo, useRef, useState } from 'react';
import {
  Briefcase,
  Camera,
  Check,
  EyeOff,
  Lock,
  LogOut,
  Pencil,
  Receipt,
  RotateCcw,
} from 'lucide-react';
import type { PaymentStatus } from '../../types';
import { AVATAR_TONES, AVATAR_TONE_KEYS } from '../../data/themes';
import { useApp } from '../../store/AppContext';
import { formatJalaliSlashFa } from '../../utils/jalali';
import {
  formatPhoneFa,
  formatToman,
  isValidEmail,
  isValidIranPhone,
  isValidUsername,
  normalizeIranPhone,
  paymentStatusLabel,
  toPersianDigits,
} from '../../utils/persian';
import { Avatar } from '../../components/Avatar';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { PaymentStatusBadge } from '../../components/StatusBadge';
import { ThemePicker } from '../../components/ThemePicker';

export const CustomerProfile: React.FC = () => {
  const {
    customerAccount,
    updateCustomerProfile,
    bookings,
    transactions,
    openReceipt,
    setRole,
    logout,
    resetDemoData,
  } = useApp();

  const [editing, setEditing] = useState(false);
  const [casualName, setCasualName] = useState(customerAccount.casualName);
  const [publicName, setPublicName] = useState(customerAccount.publicName);
  const [username, setUsername] = useState(customerAccount.username);
  const [phone, setPhone] = useState(customerAccount.phone);
  const [email, setEmail] = useState(customerAccount.email);
  const [avatarTone, setAvatarTone] = useState(customerAccount.avatarTone);
  const [formErr, setFormErr] = useState('');
  const [txFilter, setTxFilter] = useState<PaymentStatus | 'all'>('all');
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const myBookings = useMemo(
    () => bookings.filter((b) => b.customer.id === customerAccount.id),
    [bookings, customerAccount.id]
  );

  const myTransactions = useMemo(() => {
    const myBookingIds = new Set(myBookings.map((b) => b.id));
    return transactions.filter((t) => myBookingIds.has(t.bookingId));
  }, [transactions, myBookings]);

  const financeSummary = useMemo(() => {
    const depositPaid = myBookings
      .filter((b) => b.paymentStatus === 'deposit_paid')
      .reduce((s, b) => s + b.paidAmount, 0);
    const settled = myBookings
      .filter((b) => b.paymentStatus === 'settled')
      .reduce((s, b) => s + b.paidAmount, 0);
    const cancelled = myBookings
      .filter((b) => b.paymentStatus === 'cancelled')
      .reduce((s, b) => s + b.paidAmount, 0);
    const refunded = myBookings
      .filter((b) => b.paymentStatus === 'refunded')
      .reduce((s, b) => s + b.refundedAmount, 0);
    return {
      deposit_paid: {
        amount: depositPaid,
        count: myBookings.filter((b) => b.paymentStatus === 'deposit_paid').length,
      },
      settled: {
        amount: settled,
        count: myBookings.filter((b) => b.paymentStatus === 'settled').length,
      },
      cancelled: {
        amount: cancelled,
        count: myBookings.filter((b) => b.paymentStatus === 'cancelled').length,
      },
      refunded: {
        amount: refunded,
        count: myBookings.filter((b) => b.paymentStatus === 'refunded').length,
      },
    };
  }, [myBookings]);

  const filteredTx = useMemo(() => {
    if (txFilter === 'all') return myTransactions;
    return myTransactions.filter((t) => t.status === txFilter);
  }, [myTransactions, txFilter]);

  const startEdit = () => {
    setCasualName(customerAccount.casualName);
    setPublicName(customerAccount.publicName);
    setUsername(customerAccount.username);
    setPhone(customerAccount.phone);
    setEmail(customerAccount.email);
    setAvatarTone(customerAccount.avatarTone);
    setFormErr('');
    setEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (casualName.trim().length < 2) {
      setFormErr('اسم خودمونی باید حداقل ۲ حرف باشد.');
      return;
    }
    if (publicName.trim().length < 2) {
      setFormErr('نام عمومی را وارد کنید.');
      return;
    }
    if (!isValidUsername(username)) {
      setFormErr('نام کاربری عمومی باید ۳ تا ۲۴ حرف انگلیسی، عدد یا زیرخط باشد.');
      return;
    }
    if (!isValidIranPhone(phone)) {
      setFormErr('شماره موبایل معتبر ایرانی وارد کنید.');
      return;
    }
    if (!isValidEmail(email)) {
      setFormErr('ایمیل معتبر وارد کنید.');
      return;
    }

    updateCustomerProfile({
      casualName: casualName.trim(),
      publicName: publicName.trim(),
      username: username.trim().replace(/^@/, ''),
      phone: normalizeIranPhone(phone),
      email: email.trim(),
      avatarTone,
    });
    setEditing(false);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateCustomerProfile({ avatarUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6 animate-fade-up max-w-3xl">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg sm:text-xl font-extrabold text-fg">پروفایل</h1>
        {!editing && (
          <button
            type="button"
            onClick={startEdit}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface hover:bg-surface-soft text-xs font-bold text-fg transition-colors"
            style={{ boxShadow: 'var(--shadow-xs)' }}
          >
            <Pencil className="w-3.5 h-3.5 text-brand" />
            ویرایش
          </button>
        )}
      </div>

      {/* Minimal Identity Block */}
      <section className="rounded-[24px] bg-surface p-5 sm:p-6 space-y-5" style={{ boxShadow: 'var(--shadow-xs)' }}>
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <Avatar
              name={customerAccount.publicName}
              tone={editing ? avatarTone : customerAccount.avatarTone}
              imageUrl={customerAccount.avatarUrl}
              size="xl"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-1 -left-1 w-8 h-8 rounded-full bg-brand text-brand-fg flex items-center justify-center ring-2 ring-surface hover:bg-brand-hover transition-colors"
              aria-label="تغییر تصویر پروفایل"
              title="بارگذاری تصویر"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-extrabold text-fg truncate">
                {customerAccount.casualName || customerAccount.publicName}
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-soft text-brand-ink text-[10px] font-bold">
                <Lock className="w-2.5 h-2.5" />
                اسم خودمونی · فقط برای شما
              </span>
            </div>
            <p className="text-xs text-fg-muted">
              نام عمومی: <span className="font-semibold text-fg">{customerAccount.publicName}</span>
            </p>
            <p className="text-xs text-fg-subtle" dir="ltr" style={{ textAlign: 'right' }}>
              @{customerAccount.username}
            </p>
          </div>
        </div>

        {editing ? (
          <form onSubmit={handleSave} className="space-y-3.5 pt-2" style={{ borderTop: '1px solid var(--line)' }}>
            {/* Avatar color tones */}
            <div>
              <span className="block text-xs font-bold text-fg mb-2">رنگ آواتار</span>
              <div className="flex flex-wrap items-center gap-2">
                {AVATAR_TONE_KEYS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setAvatarTone(key);
                      if (customerAccount.avatarUrl) updateCustomerProfile({ avatarUrl: undefined });
                    }}
                    className="w-7 h-7 rounded-full flex items-center justify-center transition-transform hover:scale-110"
                    style={{ background: AVATAR_TONES[key].bg }}
                    aria-label={AVATAR_TONES[key].label}
                  >
                    {avatarTone === key && !customerAccount.avatarUrl && (
                      <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-fg mb-1">
                  اسم خودمونی (خصوصی)
                </label>
                <input
                  type="text"
                  value={casualName}
                  onChange={(e) => setCasualName(e.target.value)}
                  className="aveno-input text-sm"
                />
                <span className="inline-flex items-center gap-1 text-[10px] text-fg-subtle mt-1">
                  <EyeOff className="w-3 h-3 text-brand" />
                  مخفی از کسب‌وکارها و سایر کاربران
                </span>
              </div>
              <div>
                <label className="block text-xs font-bold text-fg mb-1">
                  نام نمایشی عمومی
                </label>
                <input
                  type="text"
                  value={publicName}
                  onChange={(e) => setPublicName(e.target.value)}
                  className="aveno-input text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-fg mb-1">نام کاربری عمومی</label>
                <input
                  type="text"
                  dir="ltr"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.replace(/\s/g, ''))}
                  className="aveno-input text-sm text-left"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-fg mb-1">شماره موبایل</label>
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="aveno-input text-sm text-left tabular-nums"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-fg mb-1">ایمیل</label>
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="aveno-input text-sm text-left"
                />
              </div>
            </div>

            {formErr && <p className="text-xs text-danger font-medium">{formErr}</p>}

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-4 py-2.5 rounded-xl bg-surface-soft text-fg text-xs font-bold"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-xs font-bold"
              >
                ذخیره تغییرات
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 text-sm" style={{ borderTop: '1px solid var(--line)' }}>
            <div className="rounded-2xl bg-surface-soft px-4 py-3">
              <span className="text-[11px] text-fg-subtle flex items-center gap-1">
                <Lock className="w-3 h-3 text-brand" /> اسم خودمونی (فقط صاحب حساب)
              </span>
              <p className="font-bold text-fg mt-0.5">{customerAccount.casualName}</p>
            </div>
            <div className="rounded-2xl bg-surface-soft px-4 py-3">
              <span className="text-[11px] text-fg-subtle block">نام کاربری عمومی</span>
              <p className="font-bold text-fg mt-0.5" dir="ltr" style={{ textAlign: 'right' }}>
                @{customerAccount.username}
              </p>
            </div>
            <div className="rounded-2xl bg-surface-soft px-4 py-3">
              <span className="text-[11px] text-fg-subtle block">شماره موبایل</span>
              <p className="font-bold text-fg mt-0.5 tabular-nums" dir="ltr" style={{ textAlign: 'right' }}>
                {formatPhoneFa(customerAccount.phone)}
              </p>
            </div>
            <div className="rounded-2xl bg-surface-soft px-4 py-3">
              <span className="text-[11px] text-fg-subtle block">ایمیل</span>
              <p className="font-semibold text-fg mt-0.5 truncate" dir="ltr" style={{ textAlign: 'right' }}>
                {customerAccount.email}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Theme Settings */}
      <section className="rounded-[24px] bg-surface p-5 sm:p-6" style={{ boxShadow: 'var(--shadow-xs)' }}>
        <ThemePicker />
      </section>

      {/* Financial Summary & Transactions */}
      <section className="rounded-[24px] bg-surface p-5 sm:p-6 space-y-4" style={{ boxShadow: 'var(--shadow-xs)' }}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-extrabold text-fg">اطلاعات مالی و رسیدها</h2>
          <span className="text-[11px] text-fg-subtle">تراکنش‌های آزمایشی</span>
        </div>

        {/* 4 exact required statuses */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {(
            [
              { key: 'deposit_paid', color: 'text-info bg-info-soft/70' },
              { key: 'settled', color: 'text-ok bg-ok-soft/70' },
              { key: 'cancelled', color: 'text-danger bg-danger-soft/70' },
              { key: 'refunded', color: 'text-warn bg-warn-soft/70' },
            ] as { key: PaymentStatus; color: string }[]
          ).map(({ key, color }) => {
            const active = txFilter === key;
            const data = financeSummary[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTxFilter(active ? 'all' : key)}
                className={`rounded-2xl p-3 text-right transition-all ${
                  active ? 'ring-2 ring-brand bg-brand-soft' : color
                }`}
              >
                <p className="text-[11px] font-bold leading-snug">{paymentStatusLabel(key)}</p>
                <p className="text-xs sm:text-sm font-extrabold text-fg mt-1 tabular-nums">
                  {formatToman(data.amount)}
                </p>
                <p className="text-[10px] text-fg-subtle mt-0.5 tabular-nums">
                  {toPersianDigits(data.count)} مورد
                </p>
              </button>
            );
          })}
        </div>

        {/* Transactions list */}
        <div className="space-y-2">
          {filteredTx.length === 0 ? (
            <p className="text-xs text-fg-subtle text-center py-5">
              تراکنشی با این وضعیت ثبت نشده است.
            </p>
          ) : (
            filteredTx.map((tx) => (
              <button
                key={tx.id}
                type="button"
                onClick={() => openReceipt({ txId: tx.id, bookingId: tx.bookingId })}
                className="w-full flex items-center justify-between gap-3 rounded-2xl bg-surface-soft hover:bg-surface-tint px-3.5 py-3 text-right transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-xs sm:text-sm font-bold text-fg truncate">
                      {tx.businessName}
                    </p>
                    <PaymentStatusBadge status={tx.status} compact />
                  </div>
                  <p className="text-[11px] text-fg-muted truncate mt-0.5">
                    {tx.serviceTitle} · {formatJalaliSlashFa(tx.dateJalali)} ({toPersianDigits(tx.time)})
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs sm:text-sm font-extrabold text-fg tabular-nums">
                    {formatToman(tx.amount)}
                  </span>
                  <Receipt className="w-4 h-4 text-fg-subtle" />
                </div>
              </button>
            ))
          )}
        </div>
      </section>

      {/* Account actions */}
      <section className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setRole('business')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface hover:bg-surface-soft text-xs font-bold text-fg transition-colors"
          style={{ boxShadow: 'var(--shadow-xs)' }}
        >
          <Briefcase className="w-4 h-4 text-brand" />
          تغییر به پنل کسب‌وکار
        </button>

        <button
          type="button"
          onClick={() => setResetConfirmOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface hover:bg-surface-soft text-xs font-bold text-fg-muted hover:text-fg transition-colors"
          style={{ boxShadow: 'var(--shadow-xs)' }}
        >
          <RotateCcw className="w-4 h-4" />
          بازنشانی داده‌های نمونه
        </button>

        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-danger-soft/75 hover:bg-danger-soft text-xs font-bold text-danger transition-colors mr-auto"
        >
          <LogOut className="w-4 h-4" />
          خروج
        </button>
      </section>

      <ConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={resetDemoData}
        title="بازنشانی داده‌های نمونه"
        description="تمام نوبت‌ها، نظرات و تغییرات محلی شما به حالت اولیه دمو برمی‌گردد."
        confirmLabel="بازنشانی"
        danger
      />
    </div>
  );
};
