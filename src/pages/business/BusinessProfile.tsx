import React, { useEffect, useState } from 'react';
import { Check, LogOut, RotateCcw, Save, User } from 'lucide-react';
import type { CategoryId, WorkingDay } from '../../types';
import { CATEGORIES, CITIES } from '../../data/categories';
import { AVATAR_TONES, AVATAR_TONE_KEYS } from '../../data/themes';
import { useApp } from '../../store/AppContext';
import { toLatinDigits, toPersianDigits } from '../../utils/persian';
import { Avatar } from '../../components/Avatar';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { ThemePicker } from '../../components/ThemePicker';

export const BusinessProfile: React.FC = () => {
  const { activeBusiness, updateBusinessProfile, setRole, logout, resetDemoData } = useApp();

  const [name, setName] = useState(activeBusiness.name);
  const [username, setUsername] = useState(activeBusiness.username);
  const [phone, setPhone] = useState(activeBusiness.phone);
  const [email, setEmail] = useState(activeBusiness.email);
  const [city, setCity] = useState(activeBusiness.city);
  const [neighborhood, setNeighborhood] = useState(activeBusiness.neighborhood);
  const [address, setAddress] = useState(activeBusiness.address);
  const [categoryId, setCategoryId] = useState<CategoryId>(activeBusiness.categoryId);
  const [logoTone, setLogoTone] = useState(activeBusiness.logoTone);
  const [waitMin, setWaitMin] = useState(String(activeBusiness.estimatedWaitMinutes));
  const [cancelPolicy, setCancelPolicy] = useState(activeBusiness.cancellationPolicy);
  const [accepting, setAccepting] = useState(activeBusiness.isAcceptingBookings);
  const [hours, setHours] = useState<WorkingDay[]>(activeBusiness.workingHours);
  const [resetOpen, setResetOpen] = useState(false);

  // Sync if user switches active business in sidebar dropdown
  useEffect(() => {
    setName(activeBusiness.name);
    setUsername(activeBusiness.username);
    setPhone(activeBusiness.phone);
    setEmail(activeBusiness.email);
    setCity(activeBusiness.city);
    setNeighborhood(activeBusiness.neighborhood);
    setAddress(activeBusiness.address);
    setCategoryId(activeBusiness.categoryId);
    setLogoTone(activeBusiness.logoTone);
    setWaitMin(String(activeBusiness.estimatedWaitMinutes));
    setCancelPolicy(activeBusiness.cancellationPolicy);
    setAccepting(activeBusiness.isAcceptingBookings);
    setHours(activeBusiness.workingHours);
  }, [activeBusiness.id]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return;
    updateBusinessProfile(activeBusiness.id, {
      name: name.trim(),
      username: username.trim().replace(/^@/, ''),
      phone: toLatinDigits(phone).replace(/\s/g, ''),
      email: email.trim(),
      city,
      neighborhood: neighborhood.trim(),
      address: address.trim(),
      categoryId,
      logoTone,
      estimatedWaitMinutes: Math.max(0, Number(toLatinDigits(waitMin).replace(/\D/g, '')) || 0),
      cancellationPolicy: cancelPolicy.trim(),
      isAcceptingBookings: accepting,
      workingHours: hours,
    });
  };

  const patchDay = (idx: number, patch: Partial<WorkingDay>) => {
    setHours((prev) => prev.map((d) => (d.dayIndex === idx ? { ...d, ...patch } : d)));
  };

  return (
    <div className="space-y-6 animate-fade-up max-w-3xl">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg sm:text-xl font-extrabold text-fg">پروفایل کسب‌وکار</h1>
        <button
          type="button"
          onClick={() => setAccepting((v) => !v)}
          className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
            accepting ? 'bg-ok-soft text-ok' : 'bg-danger-soft text-danger'
          }`}
        >
          {accepting ? 'پذیرش نوبت فعال' : 'پذیرش متوقف'}
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Core details */}
        <section className="rounded-[24px] bg-surface p-5 sm:p-6 space-y-4" style={{ boxShadow: 'var(--shadow-xs)' }}>
          <div className="flex items-center gap-4">
            <Avatar name={name || activeBusiness.name} tone={logoTone} size="xl" shape="rounded" />
            <div className="space-y-2 min-w-0 flex-1">
              <p className="text-xs font-bold text-fg">رنگ نشان (لوگو)</p>
              <div className="flex flex-wrap gap-2">
                {AVATAR_TONE_KEYS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setLogoTone(key)}
                    className="w-7 h-7 rounded-full flex items-center justify-center"
                    style={{ background: AVATAR_TONES[key].bg }}
                    aria-label={AVATAR_TONES[key].label}
                  >
                    {logoTone === key && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
            <div>
              <label className="block text-xs font-bold text-fg mb-1">نام کسب‌وکار</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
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
              <label className="block text-xs font-bold text-fg mb-1">دسته‌بندی</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value as CategoryId)}
                className="aveno-input text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-fg mb-1">زمان انتظار تقریبی (دقیقه)</label>
              <input
                type="text"
                inputMode="numeric"
                dir="ltr"
                value={waitMin}
                onChange={(e) => setWaitMin(e.target.value)}
                className="aveno-input text-sm text-left tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-fg mb-1">تلفن تماس</label>
              <input
                type="tel"
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="aveno-input text-sm text-left tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-fg mb-1">ایمیل</label>
              <input
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="aveno-input text-sm text-left"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-fg mb-1">شهر</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="aveno-input text-sm"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-fg mb-1">محله</label>
              <input
                type="text"
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                className="aveno-input text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-fg mb-1">نشانی کامل</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="aveno-input text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-fg mb-1">شرایط لغو و بازپرداخت</label>
              <textarea
                rows={2}
                value={cancelPolicy}
                onChange={(e) => setCancelPolicy(e.target.value)}
                className="aveno-input text-sm resize-none"
              />
            </div>
          </div>
        </section>

        {/* Working hours */}
        <section className="rounded-[24px] bg-surface p-5 sm:p-6 space-y-3" style={{ boxShadow: 'var(--shadow-xs)' }}>
          <h2 className="text-sm sm:text-base font-extrabold text-fg">ساعات کاری و پذیرش</h2>
          <div className="divide-y divide-line">
            {hours.map((day) => (
              <div
                key={day.dayIndex}
                className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm"
              >
                <label className="inline-flex items-center gap-2.5 min-w-[110px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={day.isOpen}
                    onChange={(e) => patchDay(day.dayIndex, { isOpen: e.target.checked })}
                    className="accent-brand w-4 h-4"
                  />
                  <span className={`font-bold ${day.dayIndex === 6 ? 'text-danger' : 'text-fg'}`}>
                    {day.dayName}
                  </span>
                </label>

                {day.isOpen ? (
                  <div className="flex items-center gap-2 tabular-nums">
                    <input
                      type="time"
                      dir="ltr"
                      value={day.openTime}
                      onChange={(e) => patchDay(day.dayIndex, { openTime: e.target.value })}
                      className="rounded-xl bg-surface-soft px-2.5 py-1.5 text-xs font-semibold text-fg"
                    />
                    <span className="text-fg-subtle text-xs">تا</span>
                    <input
                      type="time"
                      dir="ltr"
                      value={day.closeTime}
                      onChange={(e) => patchDay(day.dayIndex, { closeTime: e.target.value })}
                      className="rounded-xl bg-surface-soft px-2.5 py-1.5 text-xs font-semibold text-fg"
                    />
                  </div>
                ) : (
                  <span className="text-xs text-fg-subtle font-semibold">تعطیل</span>
                )}
              </div>
            ))}
          </div>
          <p className="text-[11px] text-fg-subtle tabular-nums">
            {toPersianDigits(hours.filter((d) => d.isOpen).length)} روز کاری فعال در هفته
          </p>
        </section>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-sm font-bold transition-colors"
        >
          <Save className="w-4 h-4" />
          ذخیره اطلاعات کسب‌وکار
        </button>
      </form>

      {/* Distinct Business Theme settings */}
      <section className="rounded-[24px] bg-surface p-5 sm:p-6" style={{ boxShadow: 'var(--shadow-xs)' }}>
        <ThemePicker />
      </section>

      {/* Actions */}
      <section className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setRole('customer')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface hover:bg-surface-soft text-xs font-bold text-fg transition-colors"
          style={{ boxShadow: 'var(--shadow-xs)' }}
        >
          <User className="w-4 h-4 text-brand" />
          تغییر به بخش کاربر
        </button>

        <button
          type="button"
          onClick={() => setResetOpen(true)}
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
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={resetDemoData}
        title="بازنشانی داده‌های نمونه"
        description="تمام تغییرات محلی، رزروها و خدمات جدید به حالت اولیه دمو بازمی‌گردند."
        confirmLabel="بازنشانی"
        danger
      />
    </div>
  );
};
