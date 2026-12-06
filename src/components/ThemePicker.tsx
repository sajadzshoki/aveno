import React from 'react';
import { Check, Moon, Sun } from 'lucide-react';
import { BUSINESS_THEMES, CUSTOMER_THEMES } from '../data/themes';
import { useApp } from '../store/AppContext';

interface ThemePickerProps {
  compact?: boolean;
  showModeToggle?: boolean;
}

export const ThemePicker: React.FC<ThemePickerProps> = ({
  compact = false,
  showModeToggle = true,
}) => {
  const {
    role,
    customerTheme,
    setCustomerTheme,
    businessTheme,
    setBusinessTheme,
    colorMode,
    setColorMode,
  } = useApp();

  return (
    <div className="space-y-4">
      {showModeToggle && (
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-semibold text-fg">حالت نمایش</span>
          <div className="inline-flex p-1 rounded-xl bg-surface-soft">
            <button
              type="button"
              onClick={() => setColorMode('light')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                colorMode === 'light'
                  ? 'bg-surface text-fg shadow-xs'
                  : 'text-fg-muted hover:text-fg'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              روشن
            </button>
            <button
              type="button"
              onClick={() => setColorMode('dark')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                colorMode === 'dark'
                  ? 'bg-surface text-fg shadow-xs'
                  : 'text-fg-muted hover:text-fg'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              تاریک
            </button>
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-sm font-semibold text-fg">
            {role === 'customer' ? 'پالت رنگی شخصی' : 'تم اختصاصی کسب‌وکار'}
          </span>
          <span className="text-[11px] text-fg-subtle">
            {role === 'customer' ? 'الهام‌گرفته از طبیعت' : 'متمایز از بخش کاربر'}
          </span>
        </div>

        {role === 'customer' ? (
          <div className={`grid gap-2 ${compact ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-3'}`}>
            {CUSTOMER_THEMES.map((t) => {
              const active = customerTheme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setCustomerTheme(t.id)}
                  className={`group flex items-center gap-2.5 p-2.5 rounded-2xl text-right transition-all ${
                    active
                      ? 'bg-brand-soft text-brand-ink ring-2 ring-brand'
                      : 'bg-surface-soft hover:bg-surface-tint text-fg'
                  }`}
                >
                  <span
                    className="w-7 h-7 rounded-full shrink-0 flex items-center justify-center relative overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg, ${t.swatchPrimary} 0%, ${t.swatchPrimary} 65%, ${t.swatchSecondary} 65%, ${t.swatchSecondary} 100%)`,
                    }}
                  >
                    {active && <Check className="w-3.5 h-3.5 text-white drop-shadow" strokeWidth={3} />}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">{t.labelFa}</p>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {BUSINESS_THEMES.map((t) => {
              const active = businessTheme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setBusinessTheme(t.id)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-2xl text-right transition-all ${
                    active
                      ? 'bg-brand-soft text-brand-ink ring-2 ring-brand'
                      : 'bg-surface-soft hover:bg-surface-tint text-fg'
                  }`}
                >
                  <span
                    className="w-7 h-7 rounded-full shrink-0 flex items-center justify-center"
                    style={{
                      background: `linear-gradient(135deg, ${t.swatchPrimary} 0%, ${t.swatchPrimary} 65%, ${t.swatchSecondary} 65%, ${t.swatchSecondary} 100%)`,
                    }}
                  >
                    {active && <Check className="w-3.5 h-3.5 text-white drop-shadow" strokeWidth={3} />}
                  </span>
                  <span className="text-xs font-bold truncate">{t.labelFa}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
