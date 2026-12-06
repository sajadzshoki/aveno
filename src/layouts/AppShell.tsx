import React, { useState } from 'react';
import {
  Briefcase,
  CalendarCheck,
  ChevronDown,
  Home,
  LayoutDashboard,
  Moon,
  Palette,
  Search,
  Sun,
  User,
  Users,
  Wallet,
} from 'lucide-react';
import type { BusinessTab, CustomerTab } from '../types';
import { useApp } from '../store/AppContext';
import { toPersianDigits } from '../utils/persian';
import { Avatar } from '../components/Avatar';
import { BrandMark } from '../components/BrandMark';
import { Modal } from '../components/Modal';
import { ThemePicker } from '../components/ThemePicker';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const {
    role,
    setRole,
    colorMode,
    toggleColorMode,
    customerTab,
    setCustomerTab,
    businessTab,
    setBusinessTab,
    customerAccount,
    activeBusiness,
    businesses,
    setActiveBusinessId,
    bookings,
    closeBusinessProfile,
  } = useApp();

  const [themeModalOpen, setThemeModalOpen] = useState(false);

  const upcomingCustomerCount = bookings.filter(
    (b) => b.customer.id === customerAccount.id && (b.status === 'upcoming' || b.status === 'pending')
  ).length;

  const pendingBusinessCount = bookings.filter(
    (b) => b.businessId === activeBusiness.id && b.status === 'pending'
  ).length;

  const customerNav: { id: CustomerTab; label: string; icon: React.FC<{ className?: string }>; badge?: number }[] = [
    { id: 'home', label: 'خانه', icon: Home },
    { id: 'search', label: 'جستجو', icon: Search },
    { id: 'bookings', label: 'نوبت‌های من', icon: CalendarCheck, badge: upcomingCustomerCount },
    { id: 'profile', label: 'پروفایل', icon: User },
  ];

  const businessNav: {
    id: BusinessTab;
    label: string;
    mobileLabel: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'home', label: 'خانه', mobileLabel: 'خانه', icon: LayoutDashboard },
    { id: 'bookings', label: 'رزروها', mobileLabel: 'رزروها', icon: CalendarCheck, badge: pendingBusinessCount },
    { id: 'services', label: 'خدمات و کارکنان', mobileLabel: 'خدمات و تیم', icon: Users },
    { id: 'finance', label: 'مالی', mobileLabel: 'مالی', icon: Wallet },
    { id: 'profile', label: 'پروفایل', mobileLabel: 'پروفایل', icon: Briefcase },
  ];

  const handleCustomerNav = (tab: CustomerTab) => {
    closeBusinessProfile();
    setCustomerTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBusinessNav = (tab: BusinessTab) => {
    setBusinessTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-dvh flex bg-canvas text-fg theme-transition">
      {/* ===================================================
          DESKTOP RTL SIDEBAR (1024px+)
         =================================================== */}
      <aside
        className="hidden lg:flex lg:flex-col lg:w-64 xl:w-[272px] lg:fixed lg:inset-y-0 lg:right-0 bg-surface z-40 px-4 py-5 theme-transition"
        style={{ borderLeft: '1px solid var(--line)' }}
      >
        <div className="px-2 mb-5">
          <BrandMark role={role} size="md" showSubtitle />
        </div>

        {/* Instant Role Switcher */}
        <div className="p-1 rounded-2xl bg-surface-soft grid grid-cols-2 gap-1 mb-5">
          <button
            type="button"
            onClick={() => setRole('customer')}
            className={`py-2 px-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all ${
              role === 'customer'
                ? 'bg-brand text-brand-fg shadow-xs'
                : 'text-fg-muted hover:text-fg'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            کاربر
          </button>
          <button
            type="button"
            onClick={() => setRole('business')}
            className={`py-2 px-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all ${
              role === 'business'
                ? 'bg-brand text-brand-fg shadow-xs'
                : 'text-fg-muted hover:text-fg'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            کسب‌وکار
          </button>
        </div>

        {/* Business selector in business mode so shared bookings across all businesses can be managed */}
        {role === 'business' && (
          <div className="mb-4 px-1">
            <label htmlFor="desktop-biz-select" className="block text-[10px] font-semibold text-fg-subtle mb-1">
              کسب‌وکار فعال
            </label>
            <div className="relative">
              <select
                id="desktop-biz-select"
                value={activeBusiness.id}
                onChange={(e) => setActiveBusinessId(e.target.value)}
                className="w-full appearance-none rounded-xl bg-surface-soft hover:bg-surface-tint text-fg text-xs font-bold py-2.5 pr-3 pl-8 cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand"
              >
                {businesses.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-fg-subtle absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        )}

        {/* Nav items */}
        <nav className="flex-1 space-y-1" aria-label="منوی اصلی">
          {role === 'customer'
            ? customerNav.map((item) => {
                const Icon = item.icon;
                const active = customerTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleCustomerNav(item.id)}
                    className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl text-sm font-semibold transition-all ${
                      active
                        ? 'bg-brand-soft text-brand-ink font-bold'
                        : 'text-fg-muted hover:text-fg hover:bg-surface-soft'
                    }`}
                  >
                    <span className="inline-flex items-center gap-3">
                      <Icon className={`w-[19px] h-[19px] ${active ? 'text-brand' : ''}`} />
                      {item.label}
                    </span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="min-w-5 h-5 px-1.5 rounded-full bg-brand text-brand-fg text-[11px] font-bold inline-flex items-center justify-center tabular-nums">
                        {toPersianDigits(item.badge)}
                      </span>
                    )}
                  </button>
                );
              })
            : businessNav.map((item) => {
                const Icon = item.icon;
                const active = businessTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleBusinessNav(item.id)}
                    className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl text-sm font-semibold transition-all ${
                      active
                        ? 'bg-brand-soft text-brand-ink font-bold'
                        : 'text-fg-muted hover:text-fg hover:bg-surface-soft'
                    }`}
                  >
                    <span className="inline-flex items-center gap-3 min-w-0">
                      <Icon className={`w-[19px] h-[19px] shrink-0 ${active ? 'text-brand' : ''}`} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="min-w-5 h-5 px-1.5 rounded-full bg-accent text-white text-[11px] font-bold inline-flex items-center justify-center tabular-nums shrink-0">
                        {toPersianDigits(item.badge)}
                      </span>
                    )}
                  </button>
                );
              })}
        </nav>

        {/* Bottom quick appearance & account strip */}
        <div className="pt-4 space-y-2.5" style={{ borderTop: '1px solid var(--line)' }}>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setThemeModalOpen(true)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-surface-soft hover:bg-surface-tint text-xs font-semibold text-fg transition-colors"
            >
              <Palette className="w-3.5 h-3.5 text-brand" />
              تم رنگی
            </button>
            <button
              type="button"
              onClick={toggleColorMode}
              className="w-9 h-9 rounded-xl bg-surface-soft hover:bg-surface-tint text-fg flex items-center justify-center transition-colors shrink-0"
              aria-label={colorMode === 'light' ? 'حالت تاریک' : 'حالت روشن'}
              title={colorMode === 'light' ? 'حالت تاریک' : 'حالت روشن'}
            >
              {colorMode === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              role === 'customer' ? handleCustomerNav('profile') : handleBusinessNav('profile')
            }
            className="w-full flex items-center gap-2.5 p-2 rounded-2xl hover:bg-surface-soft transition-colors text-right"
          >
            {role === 'customer' ? (
              <>
                <Avatar
                  name={customerAccount.publicName}
                  tone={customerAccount.avatarTone}
                  imageUrl={customerAccount.avatarUrl}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-fg truncate">
                    {customerAccount.casualName || customerAccount.publicName}
                  </p>
                  <p className="text-[11px] text-fg-subtle truncate" dir="ltr" style={{ textAlign: 'right' }}>
                    @{customerAccount.username}
                  </p>
                </div>
              </>
            ) : (
              <>
                <Avatar
                  name={activeBusiness.name}
                  tone={activeBusiness.logoTone}
                  size="sm"
                  shape="rounded"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-fg truncate">{activeBusiness.name}</p>
                  <p className="text-[11px] text-fg-subtle truncate" dir="ltr" style={{ textAlign: 'right' }}>
                    @{activeBusiness.username}
                  </p>
                </div>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* ===================================================
          MAIN CONTENT AREA
         =================================================== */}
      <div className="flex-1 min-w-0 lg:mr-64 xl:mr-[272px] flex flex-col min-h-dvh">
        {/* Mobile & Tablet Compact Top Bar */}
        <header
          className="lg:hidden sticky top-0 z-30 backdrop-blur-md px-3.5 sm:px-6 h-14 flex items-center justify-between gap-2 theme-transition"
          style={{ backgroundColor: 'var(--nav-bg)', borderBottom: '1px solid var(--line)' }}
        >
          <BrandMark role={role} size="sm" />

          <div className="flex items-center gap-1.5">
            {/* Compact instant role switch */}
            <div className="inline-flex p-0.5 rounded-xl bg-surface-soft">
              <button
                type="button"
                onClick={() => setRole('customer')}
                className={`px-2.5 py-1 rounded-[9px] text-[11px] font-bold transition-all ${
                  role === 'customer' ? 'bg-brand text-brand-fg' : 'text-fg-muted'
                }`}
              >
                کاربر
              </button>
              <button
                type="button"
                onClick={() => setRole('business')}
                className={`px-2.5 py-1 rounded-[9px] text-[11px] font-bold transition-all ${
                  role === 'business' ? 'bg-brand text-brand-fg' : 'text-fg-muted'
                }`}
              >
                کسب‌وکار
              </button>
            </div>

            <button
              type="button"
              onClick={() => setThemeModalOpen(true)}
              className="w-8 h-8 rounded-xl bg-surface-soft text-brand flex items-center justify-center shrink-0"
              aria-label="تغییر تم رنگی"
            >
              <Palette className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleColorMode}
              className="w-8 h-8 rounded-xl bg-surface-soft text-fg flex items-center justify-center shrink-0"
              aria-label={colorMode === 'light' ? 'حالت تاریک' : 'حالت روشن'}
            >
              {colorMode === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Mobile business switcher strip when in business mode */}
        {role === 'business' && (
          <div className="lg:hidden px-3.5 sm:px-6 pt-3">
            <div className="relative">
              <select
                value={activeBusiness.id}
                onChange={(e) => setActiveBusinessId(e.target.value)}
                aria-label="انتخاب کسب‌وکار فعال"
                className="w-full appearance-none rounded-xl bg-surface text-fg text-xs font-bold py-2.5 pr-3.5 pl-8 focus:outline-none focus:ring-2 focus:ring-brand"
                style={{ boxShadow: 'var(--shadow-xs)' }}
              >
                {businesses.map((b) => (
                  <option key={b.id} value={b.id}>
                    کسب‌وکار فعال: {b.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-fg-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        )}

        {/* Main fluid container */}
        <main className="flex-1 w-full max-w-[1160px] mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* ===================================================
          MOBILE & TABLET BOTTOM NAVIGATION BAR (<1024px)
         =================================================== */}
      <nav
        aria-label="ناوبری پایین"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 backdrop-blur-lg pb-safe theme-transition"
        style={{ backgroundColor: 'var(--nav-bg)', borderTop: '1px solid var(--line)' }}
      >
        <div
          className={`grid ${role === 'customer' ? 'grid-cols-4' : 'grid-cols-5'} max-w-xl mx-auto px-1 pt-1.5`}
        >
          {role === 'customer'
            ? customerNav.map((item) => {
                const Icon = item.icon;
                const active = customerTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleCustomerNav(item.id)}
                    className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 min-h-[50px] rounded-xl transition-colors ${
                      active ? 'text-brand' : 'text-fg-subtle hover:text-fg'
                    }`}
                  >
                    <span className="relative">
                      <Icon className="w-5 h-5" />
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="absolute -top-1.5 -left-2 min-w-4 h-4 px-1 rounded-full bg-brand text-brand-fg text-[9px] font-bold flex items-center justify-center tabular-nums">
                          {toPersianDigits(item.badge)}
                        </span>
                      )}
                    </span>
                    <span className={`text-[10px] sm:text-[11px] leading-tight truncate max-w-full px-0.5 ${active ? 'font-bold' : 'font-medium'}`}>
                      {item.label}
                    </span>
                  </button>
                );
              })
            : businessNav.map((item) => {
                const Icon = item.icon;
                const active = businessTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleBusinessNav(item.id)}
                    className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 min-h-[50px] rounded-xl transition-colors ${
                      active ? 'text-brand' : 'text-fg-subtle hover:text-fg'
                    }`}
                  >
                    <span className="relative">
                      <Icon className="w-[19px] h-[19px]" />
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="absolute -top-1.5 -left-2 min-w-4 h-4 px-1 rounded-full bg-accent text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                          {toPersianDigits(item.badge)}
                        </span>
                      )}
                    </span>
                    <span className={`text-[10px] leading-tight truncate max-w-full px-0.5 ${active ? 'font-bold' : 'font-medium'}`}>
                      {item.mobileLabel}
                    </span>
                  </button>
                );
              })}
        </div>
      </nav>

      {/* Quick Theme Picker Modal */}
      <Modal
        open={themeModalOpen}
        onClose={() => setThemeModalOpen(false)}
        size="sm"
        title="شخصی‌سازی ظاهر"
        subtitle={role === 'customer' ? 'تم اختصاصی بخش کاربر' : 'تم اختصاصی پنل کسب‌وکار'}
      >
        <ThemePicker />
      </Modal>
    </div>
  );
};
