import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: React.ReactNode;
  footer?: React.ReactNode;
  hideClose?: boolean;
  noPadding?: boolean;
}

const SIZE_CLASSES = {
  sm: 'sm:max-w-md',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-4xl',
};

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  size = 'md',
  children,
  footer,
  hideClose = false,
  noPadding = false,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !hideClose) onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose, hideClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center sm:p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-[3px]"
        onClick={hideClose ? undefined : onClose}
        aria-hidden="true"
      />

      {/* Sheet on mobile / centered dialog on tablet+ */}
      <div
        className={`relative z-10 w-full ${SIZE_CLASSES[size]} max-h-[92dvh] sm:max-h-[88dvh] flex flex-col bg-surface rounded-t-[26px] sm:rounded-[26px] animate-sheet-up sm:animate-scale-in overflow-hidden`}
        style={{ backgroundColor: 'var(--surface)', boxShadow: 'var(--shadow-float)' }}
      >
        {/* Mobile grab handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full bg-fg/15" />
        </div>

        {(title || !hideClose) && (
          <div
            className="flex items-start justify-between gap-3 px-5 py-3.5 sm:py-4 shrink-0"
            style={{ borderBottom: title ? '1px solid var(--line)' : 'none' }}
          >
            <div className="min-w-0">
              {title && (
                <h2 className="text-base sm:text-lg font-bold text-fg leading-snug truncate">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="text-xs text-fg-muted mt-0.5 truncate">{subtitle}</p>
              )}
            </div>
            {!hideClose && (
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-surface-soft hover:bg-surface-tint text-fg-muted hover:text-fg flex items-center justify-center shrink-0 transition-colors"
                aria-label="بستن"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        <div className={`flex-1 overflow-y-auto overscroll-contain ${noPadding ? '' : 'px-5 py-4'}`}>
          {children}
        </div>

        {footer && (
          <div
            className="px-5 py-3.5 bg-surface shrink-0 pb-safe"
            style={{ borderTop: '1px solid var(--line)' }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
