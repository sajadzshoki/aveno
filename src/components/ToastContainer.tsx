import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useApp } from '../store/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-3 left-3 right-3 sm:top-auto sm:bottom-5 sm:left-5 sm:right-auto sm:w-88 z-[90] flex flex-col gap-2 pointer-events-none"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const iconStyle =
          toast.type === 'success'
            ? 'text-ok bg-ok-soft'
            : toast.type === 'error'
            ? 'text-danger bg-danger-soft'
            : toast.type === 'warning'
            ? 'text-warn bg-warn-soft'
            : 'text-info bg-info-soft';
        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'error'
            ? XCircle
            : toast.type === 'warning'
            ? AlertTriangle
            : Info;

        return (
          <div
            key={toast.id}
            className="pointer-events-auto animate-fade-up flex items-start gap-3 rounded-2xl bg-surface-elevated p-3.5 text-fg"
            style={{
              boxShadow: 'var(--shadow-float)',
              border: '1px solid var(--line)',
            }}
          >
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${iconStyle}`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-fg leading-snug">{toast.title}</p>
              {toast.detail && (
                <p className="text-xs text-fg-muted mt-0.5 leading-relaxed">{toast.detail}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="p-1 rounded-lg text-fg-subtle hover:text-fg hover:bg-surface-soft transition-colors"
              aria-label="بستن پیام"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
