import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  ChevronDown,
  ChevronUp,
  EyeOff,
  FlaskConical,
  Loader2,
  Lock,
  Moon,
  Palette,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import type { CategoryId } from '../types';
import { CATEGORIES, CITIES } from '../data/categories';
import { DEMO_OTP_CODE, requestSimulatedOtp, verifySimulatedOtp } from '../services/api';
import { useApp } from '../store/AppContext';
import {
  formatPhoneFa,
  isValidEmail,
  isValidIranPhone,
  isValidUsername,
  normalizeIranPhone,
  toLatinDigits,
  toPersianDigits,
} from '../utils/persian';
import { BrandMark } from '../components/BrandMark';
import { Modal } from '../components/Modal';
import { ThemePicker } from '../components/ThemePicker';

type AuthStage = 'form' | 'otp';

const CASUAL_SUGGESTIONS = ['سارا جون', 'نیلو', 'آقا امیر', 'ممد', 'پری', 'کاوه'];

export const AuthPage: React.FC = () => {
  const {
    role,
    setRole,
    colorMode,
    toggleColorMode,
    loginAsCustomer,
    loginAsBusiness,
    needsCasualNameSetup,
    completeCasualNameSetup,
    customerAccount,
    businesses,
    pushToast,
  } = useApp();

  const [stage, setStage] = useState<AuthStage>('form');
  const [phone, setPhone] = useState(role === 'customer' ? '09124587321' : '09121094822');
  const [username, setUsername] = useState(
    role === 'customer' ? 'sara_mohammadi' : 'aria_clinic_admin'
  );
  const [email, setEmail] = useState(
    role === 'customer' ? 'sara.mohammadi@example.ir' : 'manage@ariaclinic.ir'
  );

  // Compact optional fields
  const [optionalOpen, setOptionalOpen] = useState(false);
  const [publicName, setPublicName] = useState('سارا محمدی');
  const [city, setCity] = useState('تهران');
  const [birthYear, setBirthYear] = useState('');
  const [selectedBizId, setSelectedBizId] = useState('biz-aria-clinic');
  const [newBizName, setNewBizName] = useState('');
  const [newBizCat, setNewBizCat] = useState<CategoryId>('medical');

  // Validation & loading
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  // OTP state
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [countdown, setCountdown] = useState(60);

  // Private casual name state
  const [casualInput, setCasualInput] = useState('');
  const [casualError, setCasualError] = useState('');

  // Quick theme picker
  const [themeOpen, setThemeOpen] = useState(false);

  // Sync realistic default placeholders when toggling role BEFORE authentication
  const handleRoleSwitch = (nextRole: 'customer' | 'business') => {
    setRole(nextRole);
    setStage('form');
    setErrors({});
    setOtp('');
    setOtpError('');
    if (nextRole === 'customer') {
      setPhone('09124587321');
      setUsername('sara_mohammadi');
      setEmail('sara.mohammadi@example.ir');
    } else {
      setPhone('09121094822');
      setUsername('aria_clinic_admin');
      setEmail('manage@ariaclinic.ir');
    }
  };

  useEffect(() => {
    if (stage !== 'otp' || countdown <= 0) return;
    const t = window.setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearInterval(t);
  }, [stage, countdown]);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErr: Record<string, string> = {};
    if (!isValidIranPhone(phone)) {
      nextErr.phone = 'شماره موبایل معتبر ایرانی وارد کنید (مثلاً ۰۹۱۲۳۴۵۶۷۸۹).';
    }
    if (!isValidUsername(username)) {
      nextErr.username = 'نام کاربری عمومی باید ۳ تا ۲۴ حرف انگلیسی، عدد یا زیرخط باشد.';
    }
    if (!isValidEmail(email)) {
      nextErr.email = 'نشانی ایمیل معتبر وارد کنید.';
    }
    setErrors(nextErr);
    if (Object.keys(nextErr).length > 0) return;

    setLoading(true);
    try {
      await requestSimulatedOtp(normalizeIranPhone(phone));
      setCountdown(60);
      setOtp('');
      setOtpError('');
      setStage('otp');
      pushToast({
        type: 'info',
        title: `کد تأیید آزمایشی: ${toPersianDigits(DEMO_OTP_CODE)}`,
        detail: 'پیامک واقعی ارسال نمی‌شود (ورود شبیه‌سازی‌شده).',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError('');
    setLoading(true);
    try {
      const res = await verifySimulatedOtp(otp);
      if (!res.ok) {
        setOtpError(res.error || 'کد نادرست است.');
        return;
      }
      if (role === 'customer') {
        loginAsCustomer({
          phone: normalizeIranPhone(phone),
          username,
          email,
          publicName: publicName.trim() || 'سارا محمدی',
          city,
          birthYear,
          skipCasualPrompt: false,
        });
      } else {
        loginAsBusiness({
          phone: normalizeIranPhone(phone),
          username,
          email,
          businessId: selectedBizId,
          newBusinessName: newBizName.trim() || undefined,
          categoryId: newBizCat,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = () => {
    if (role === 'customer') {
      loginAsCustomer({
        phone: '09124587321',
        username: 'sara_mohammadi',
        email: 'sara.mohammadi@example.ir',
        publicName: 'سارا محمدی',
        skipCasualPrompt: true,
      });
    } else {
      loginAsBusiness({
        phone: '09121094822',
        username: 'aria_clinic_admin',
        email: 'manage@ariaclinic.ir',
        businessId: selectedBizId,
      });
    }
  };

  const handleSaveCasualName = (e: React.FormEvent) => {
    e.preventDefault();
    if (casualInput.trim().length < 2) {
      setCasualError('لطفاً حداقل ۲ حرف وارد کنید.');
      return;
    }
    completeCasualNameSetup(casualInput.trim());
  };

  // ==============================================================
  // FIRST-LOGIN PRIVATE CASUAL NAME SCREEN (CUSTOMER ONLY)
  // ==============================================================
  if (needsCasualNameSetup) {
    return (
      <div
        className="min-h-dvh flex items-center justify-center p-4 sm:p-6 bg-canvas theme-transition"
        style={{ backgroundImage: 'var(--hero-glow)' }}
      >
        <div
          className="w-full max-w-md rounded-[28px] bg-surface p-6 sm:p-8 space-y-6 animate-scale-in"
          style={{ boxShadow: 'var(--shadow-md)' }}
        >
          <div className="flex items-center justify-between">
            <BrandMark role="customer" size="sm" />
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-soft text-brand-ink text-[11px] font-bold">
              <Lock className="w-3 h-3" />
              کاملاً خصوصی
            </span>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl font-extrabold text-fg">چطور صدات بزنیم؟</h1>
            <p className="text-sm text-fg-muted leading-relaxed">
              یک <strong className="text-fg">اسم خودمونی</strong> انتخاب کن تا آوینو با آن به تو خوش‌آمد بگوید.
            </p>
          </div>

          <form onSubmit={handleSaveCasualName} className="space-y-4">
            <div>
              <label htmlFor="casual-name" className="block text-xs font-bold text-fg mb-1.5">
                اسم خودمونی (فقط برای خودت)
              </label>
              <input
                id="casual-name"
                type="text"
                autoFocus
                value={casualInput}
                onChange={(e) => {
                  setCasualInput(e.target.value);
                  if (casualError) setCasualError('');
                }}
                placeholder="مثلاً: سارا جون، آقا امیر، نیلو..."
                className="aveno-input text-base font-medium"
                maxLength={24}
              />
              {casualError && <p className="text-xs text-danger mt-1">{casualError}</p>}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CASUAL_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setCasualInput(s);
                    setCasualError('');
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    casualInput === s
                      ? 'bg-brand text-brand-fg'
                      : 'bg-surface-soft text-fg-muted hover:bg-surface-tint'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="rounded-2xl bg-surface-soft p-3.5 space-y-2 text-xs text-fg-muted">
              <div className="flex items-start gap-2">
                <EyeOff className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  این نام <strong className="text-fg">فقط برای صاحب حساب</strong> قابل مشاهده است و کسب‌وکارها و سایر کاربران هرگز آن را نمی‌بینند.
                </p>
              </div>
              <div className="flex items-center justify-between pt-2 text-[11px]" style={{ borderTop: '1px solid var(--line)' }}>
                <span className="text-fg-subtle">هویت عمومی شما برای کسب‌وکارها:</span>
                <span className="font-bold text-fg" dir="ltr">
                  @{customerAccount.username}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-sm font-bold transition-colors"
            >
              ذخیره و ورود به آوینو
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ==============================================================
  // CLEAN ENTRY & AUTHENTICATION PAGE
  // ==============================================================
  return (
    <div
      className="min-h-dvh flex flex-col bg-canvas text-fg theme-transition"
      style={{ backgroundImage: 'var(--hero-glow)' }}
    >
      {/* Top minimal utility bar */}
      <header className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
        <BrandMark role={role} size="md" showSubtitle />

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setThemeOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface text-xs font-semibold text-fg hover:bg-surface-soft transition-colors"
            style={{ boxShadow: 'var(--shadow-xs)' }}
          >
            <Palette className="w-3.5 h-3.5 text-brand" />
            <span className="hidden sm:inline">تم رنگی</span>
          </button>
          <button
            type="button"
            onClick={toggleColorMode}
            className="w-9 h-9 rounded-xl bg-surface text-fg hover:bg-surface-soft flex items-center justify-center transition-colors"
            style={{ boxShadow: 'var(--shadow-xs)' }}
            aria-label={colorMode === 'light' ? 'حالت تاریک' : 'حالت روشن'}
          >
            {colorMode === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main split / centered entry layout */}
      <div className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-8 flex items-center justify-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Right visual panel on desktop (editorial preview matching current role!) */}
          <div className="hidden lg:flex lg:col-span-6 flex-col gap-5 animate-fade-up">
            <div className="relative rounded-[28px] overflow-hidden h-[360px]" style={{ boxShadow: 'var(--shadow-md)' }}>
              <img
                src={role === 'customer' ? '/images/cat-medical.jpg' : '/images/cat-legal.jpg'}
                alt={role === 'customer' ? 'فضای خدمات آوینو' : 'پنل مدیریت کسب‌وکار آوینو'}
                className="w-full h-full object-cover transition-all duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
              <div className="absolute bottom-5 right-5 left-5 text-white space-y-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold">
                  {role === 'customer' ? (
                    <>
                      <User className="w-3.5 h-3.5" />
                      تجربه کاربری — رزرو سریع
                    </>
                  ) : (
                    <>
                      <Briefcase className="w-3.5 h-3.5" />
                      پنل اختصاصی کسب‌وکار
                    </>
                  )}
                </span>
                <p className="text-lg font-extrabold leading-snug">
                  {role === 'customer'
                    ? 'جستجو، مقایسه و رزرو آنلاین در ۶ دسته خدماتی'
                    : 'مدیریت نوبت‌ها، تیم متخصصین و گزارش‌های مالی'}
                </p>
              </div>
            </div>

            {/* Clean factual indicator row — no fluff */}
            <div className="grid grid-cols-3 gap-3">
              {role === 'customer' ? (
                <>
                  <div className="rounded-2xl bg-surface p-3.5 text-center">
                    <p className="text-base font-extrabold text-brand-ink tabular-nums">۱۲</p>
                    <p className="text-[11px] text-fg-muted mt-0.5">کسب‌وکار نمونه</p>
                  </div>
                  <div className="rounded-2xl bg-surface p-3.5 text-center">
                    <p className="text-base font-extrabold text-brand-ink tabular-nums">۶</p>
                    <p className="text-[11px] text-fg-muted mt-0.5">دسته و تم طبیعی</p>
                  </div>
                  <div className="rounded-2xl bg-surface p-3.5 text-center">
                    <p className="text-base font-extrabold text-brand-ink">تقویم شمسی</p>
                    <p className="text-[11px] text-fg-muted mt-0.5">قیمت به تومان</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="rounded-2xl bg-surface p-3.5 text-center">
                    <p className="text-base font-extrabold text-brand-ink">تقویم رزرو</p>
                    <p className="text-[11px] text-fg-muted mt-0.5">تأیید و تسویه آنی</p>
                  </div>
                  <div className="rounded-2xl bg-surface p-3.5 text-center">
                    <p className="text-base font-extrabold text-brand-ink">مدیریت تیم</p>
                    <p className="text-[11px] text-fg-muted mt-0.5">امتیاز هر کارمند</p>
                  </div>
                  <div className="rounded-2xl bg-surface p-3.5 text-center">
                    <p className="text-base font-extrabold text-brand-ink">حریم خصوصی</p>
                    <p className="text-[11px] text-fg-muted mt-0.5">نمایش هویت عمومی</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Auth Card */}
          <div className="lg:col-span-6 w-full max-w-md mx-auto">
            <div
              className="rounded-[28px] bg-surface p-5 sm:p-7 space-y-5 theme-transition"
              style={{ boxShadow: 'var(--shadow-md)' }}
            >
              {/* Two Distinct Entry Options — switches ENTIRE app theme immediately! */}
              <div>
                <p className="text-xs font-semibold text-fg-subtle mb-2">نوع ورود را انتخاب کنید</p>
                <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-surface-soft">
                  <button
                    type="button"
                    onClick={() => handleRoleSwitch('customer')}
                    className={`py-2.5 px-3 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-all duration-200 ${
                      role === 'customer'
                        ? 'bg-brand text-brand-fg shadow-xs'
                        : 'text-fg-muted hover:text-fg'
                    }`}
                  >
                    <User className="w-4 h-4" />
                    کاربر
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRoleSwitch('business')}
                    className={`py-2.5 px-3 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-all duration-200 ${
                      role === 'business'
                        ? 'bg-brand text-brand-fg shadow-xs'
                        : 'text-fg-muted hover:text-fg'
                    }`}
                  >
                    <Briefcase className="w-4 h-4" />
                    کسب‌وکار
                  </button>
                </div>
              </div>

              {stage === 'form' ? (
                <form onSubmit={handleRequestOtp} className="space-y-3.5" noValidate>
                  <div>
                    <h1 className="text-lg sm:text-xl font-extrabold text-fg">
                      {role === 'customer' ? 'ورود یا ثبت‌نام کاربر' : 'ورود به پنل کسب‌وکار'}
                    </h1>
                    <p className="text-xs text-fg-muted mt-1">
                      {role === 'customer'
                        ? 'هویت عمومی شما هنگام رزرو به کسب‌وکار نمایش داده می‌شود.'
                        : 'حساب مدیریتی کسب‌وکار خود را باز کنید.'}
                    </p>
                  </div>

                  {/* Phone */}
                  <div>
                    <label htmlFor="auth-phone" className="block text-xs font-bold text-fg mb-1.5">
                      شماره موبایل
                    </label>
                    <input
                      id="auth-phone"
                      type="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (errors.phone) setErrors((p) => ({ ...p, phone: '' }));
                      }}
                      placeholder="09123456789"
                      className="aveno-input text-left tabular-nums"
                    />
                    {errors.phone && <p className="text-[11px] text-danger mt-1">{errors.phone}</p>}
                  </div>

                  {/* Public Username */}
                  <div>
                    <label htmlFor="auth-user" className="block text-xs font-bold text-fg mb-1.5">
                      نام کاربری عمومی
                    </label>
                    <div className="relative">
                      <input
                        id="auth-user"
                        type="text"
                        dir="ltr"
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value.replace(/\s/g, ''));
                          if (errors.username) setErrors((p) => ({ ...p, username: '' }));
                        }}
                        placeholder="sara_mohammadi"
                        className="aveno-input text-left"
                        style={{ paddingLeft: '2.1rem' }}
                      />
                      <span
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle text-sm font-semibold select-none"
                        dir="ltr"
                      >
                        @
                      </span>
                    </div>
                    {errors.username && (
                      <p className="text-[11px] text-danger mt-1">{errors.username}</p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label htmlFor="auth-email" className="block text-xs font-bold text-fg mb-1.5">
                      ایمیل
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      dir="ltr"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                      }}
                      placeholder="name@example.ir"
                      className="aveno-input text-left"
                    />
                    {errors.email && <p className="text-[11px] text-danger mt-1">{errors.email}</p>}
                  </div>

                  {/* Compact Optional Information Box */}
                  <div className="rounded-2xl bg-surface-soft overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOptionalOpen((o) => !o)}
                      className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold text-fg-muted hover:text-fg transition-colors"
                    >
                      <span>اطلاعات تکمیلی (اختیاری)</span>
                      {optionalOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    {optionalOpen && (
                      <div className="px-3.5 pb-3.5 space-y-2.5 animate-fade-in">
                        {role === 'customer' ? (
                          <>
                            <input
                              type="text"
                              value={publicName}
                              onChange={(e) => setPublicName(e.target.value)}
                              placeholder="نام نمایشی عمومی (مثلاً سارا محمدی)"
                              className="aveno-input !bg-surface text-xs"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <select
                                value={city}
                                onChange={(e) => setCity(e.target.value)}
                                className="aveno-input !bg-surface text-xs"
                                aria-label="شهر"
                              >
                                {CITIES.map((c) => (
                                  <option key={c} value={c}>
                                    {c}
                                  </option>
                                ))}
                              </select>
                              <input
                                type="text"
                                value={birthYear}
                                onChange={(e) => setBirthYear(e.target.value)}
                                placeholder="سال تولد (مثلاً ۱۳۷۵)"
                                className="aveno-input !bg-surface text-xs"
                              />
                            </div>
                          </>
                        ) : (
                          <>
                            <div>
                              <label className="block text-[11px] text-fg-subtle mb-1">
                                انتخاب کسب‌وکار نمونه
                              </label>
                              <select
                                value={selectedBizId}
                                onChange={(e) => setSelectedBizId(e.target.value)}
                                className="aveno-input !bg-surface text-xs"
                              >
                                {businesses.map((b) => (
                                  <option key={b.id} value={b.id}>
                                    {b.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <input
                              type="text"
                              value={newBizName}
                              onChange={(e) => setNewBizName(e.target.value)}
                              placeholder="یا تغییر نام کسب‌وکار (اختیاری)"
                              className="aveno-input !bg-surface text-xs"
                            />
                            <select
                              value={newBizCat}
                              onChange={(e) => setNewBizCat(e.target.value as CategoryId)}
                              className="aveno-input !bg-surface text-xs"
                              aria-label="دسته‌بندی"
                            >
                              {CATEGORIES.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.label}
                                </option>
                              ))}
                            </select>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-60 text-brand-fg text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        در حال ارسال کد تأیید...
                      </>
                    ) : (
                      'دریافت کد تأیید (OTP آزمایشی)'
                    )}
                  </button>

                  <div className="relative flex items-center py-0.5">
                    <div className="flex-1 h-px bg-line" />
                    <span className="px-2.5 text-[11px] text-fg-subtle">یا</span>
                    <div className="flex-1 h-px bg-line" />
                  </div>

                  <button
                    type="button"
                    onClick={handleQuickDemo}
                    className="w-full py-2.5 rounded-xl bg-brand-soft hover:bg-surface-tint text-brand-ink text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Sparkles className="w-4 h-4" />
                    {role === 'customer'
                      ? 'ورود سریع دمو (حساب سارا محمدی)'
                      : 'ورود سریع دمو (کلینیک سلامت آریا)'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4 animate-fade-in">
                  <button
                    type="button"
                    onClick={() => setStage('form')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-fg-muted hover:text-fg"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                    ویرایش شماره
                  </button>

                  <div>
                    <h2 className="text-lg font-extrabold text-fg">تأیید شماره موبایل</h2>
                    <p className="text-xs text-fg-muted mt-1 leading-relaxed">
                      کد ۵ رقمی آزمایشی برای شماره{' '}
                      <strong className="text-fg tabular-nums" dir="ltr">
                        {formatPhoneFa(phone)}
                      </strong>{' '}
                      شبیه‌سازی شد.
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-xl bg-warn-soft text-warn px-3 py-2 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <FlaskConical className="w-3.5 h-3.5 shrink-0" />
                      کد آزمایشی: {toPersianDigits(DEMO_OTP_CODE)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setOtp(DEMO_OTP_CODE);
                        setOtpError('');
                      }}
                      className="underline font-bold"
                    >
                      درج خودکار
                    </button>
                  </div>

                  <div>
                    <label htmlFor="otp-code" className="block text-xs font-bold text-fg mb-1.5">
                      کد ۵ رقمی
                    </label>
                    <input
                      id="otp-code"
                      type="text"
                      inputMode="numeric"
                      autoFocus
                      dir="ltr"
                      maxLength={5}
                      value={otp}
                      onChange={(e) => {
                        setOtp(toLatinDigits(e.target.value).replace(/\D/g, '').slice(0, 5));
                        if (otpError) setOtpError('');
                      }}
                      placeholder="12345"
                      className="aveno-input text-center text-2xl font-extrabold tracking-[0.55em] tabular-nums py-3"
                    />
                    {otpError && <p className="text-xs text-danger mt-1.5">{otpError}</p>}
                  </div>

                  <button
                    type="submit"
                    disabled={loading || otp.length < 5}
                    className="w-full py-3 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-50 text-brand-fg text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        در حال بررسی...
                      </>
                    ) : (
                      'تأیید و ادامه'
                    )}
                  </button>

                  <div className="text-center text-xs text-fg-subtle tabular-nums">
                    {countdown > 0 ? (
                      <span>ارسال مجدد کد تا {toPersianDigits(countdown)} ثانیه دیگر</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setCountdown(60);
                          pushToast({
                            type: 'info',
                            title: `کد آزمایشی مجدد: ${toPersianDigits(DEMO_OTP_CODE)}`,
                          });
                        }}
                        className="text-brand-ink font-bold hover:underline"
                      >
                        ارسال مجدد کد آزمایشی
                      </button>
                    )}
                  </div>
                </form>
              )}

              <p className="text-[11px] text-center text-fg-subtle pt-1">
                نمونه تعاملی آوینو — احراز هویت و پرداخت‌ها شبیه‌سازی‌شده هستند.
              </p>
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={themeOpen}
        onClose={() => setThemeOpen(false)}
        size="sm"
        title="شخصی‌سازی ظاهر"
      >
        <ThemePicker />
      </Modal>
    </div>
  );
};
