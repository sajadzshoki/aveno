import React from 'react';
import type { UserRole } from '../types';

interface BrandMarkProps {
  role?: UserRole;
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  compact?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  role = 'customer',
  size = 'md',
  showSubtitle = false,
  compact = false,
}) => {
  const dim = size === 'sm' ? 'w-8 h-8 rounded-xl' : size === 'lg' ? 'w-11 h-11 rounded-2xl' : 'w-9 h-9 rounded-[13px]';
  const titleSize = size === 'sm' ? 'text-[15px]' : size === 'lg' ? 'text-xl' : 'text-[17px]';

  return (
    <div className="inline-flex items-center gap-2.5 select-none shrink-0">
      <div
        className={`${dim} bg-brand text-brand-fg flex items-center justify-center shrink-0 transition-colors duration-300`}
        style={{ boxShadow: '0 4px 12px color-mix(in srgb, var(--brand) 28%, transparent)' }}
      >
        <svg viewBox="0 0 32 32" className="w-[62%] h-[62%]" fill="none" aria-hidden="true">
          {/* Stylized botanical leaf / arch representing AVENO */}
          <path
            d="M7.5 23.5C7.5 14.4 14.3 7.8 24.5 7.5C23.5 17.5 18 23.2 10.8 23.8"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11 22C13.6 18 16.9 14.9 21 12.2"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.65"
          />
          <circle cx="9.2" cy="23.5" r="2.3" fill="var(--accent)" />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span className={`${titleSize} font-extrabold tracking-tight text-fg`}>آوینو</span>
            <span
              className="hidden min-[360px]:inline text-[10px] font-bold tracking-[0.14em] text-fg-subtle uppercase"
              dir="ltr"
            >
              AVENO
            </span>
          </div>
          {showSubtitle && (
            <span className="text-[11px] font-medium text-brand-ink mt-1">
              {role === 'business' ? 'پنل کسب‌وکار' : 'رزرو هوشمند نوبت'}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
