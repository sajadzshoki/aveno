import React from 'react';
import {
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquare,
  Phone,
  RotateCcw,
  Video,
  Wallet,
  XCircle,
} from 'lucide-react';
import type { BookingStatus, ConsultationMode, PaymentStatus } from '../types';
import { bookingStatusLabel, modeLabel, paymentStatusLabel } from '../utils/persian';

export const PaymentStatusBadge: React.FC<{
  status: PaymentStatus;
  compact?: boolean;
}> = ({ status, compact = false }) => {
  const styles: Record<PaymentStatus, string> = {
    deposit_paid: 'bg-info-soft text-info',
    settled: 'bg-ok-soft text-ok',
    cancelled: 'bg-danger-soft text-danger',
    refunded: 'bg-warn-soft text-warn',
  };

  const Icon =
    status === 'settled'
      ? CheckCircle2
      : status === 'deposit_paid'
      ? Wallet
      : status === 'refunded'
      ? RotateCcw
      : XCircle;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${styles[status]}`}
    >
      <Icon className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      {paymentStatusLabel(status)}
    </span>
  );
};

export const BookingStatusBadge: React.FC<{
  status: BookingStatus;
  compact?: boolean;
}> = ({ status, compact = false }) => {
  const styles: Record<BookingStatus, string> = {
    pending: 'bg-warn-soft text-warn',
    upcoming: 'bg-brand-soft text-brand-ink',
    completed: 'bg-ok-soft text-ok',
    cancelled: 'bg-danger-soft text-danger',
  };

  const Icon =
    status === 'completed'
      ? CheckCircle2
      : status === 'cancelled'
      ? XCircle
      : Clock;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${styles[status]}`}
    >
      <Icon className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      {bookingStatusLabel(status)}
    </span>
  );
};

export const ModeChip: React.FC<{
  mode: ConsultationMode;
  compact?: boolean;
}> = ({ mode, compact = false }) => {
  const Icon =
    mode === 'in_person'
      ? MapPin
      : mode === 'phone'
      ? Phone
      : mode === 'text'
      ? MessageSquare
      : Video;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-surface-soft text-fg-muted font-medium whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <Icon className="w-3 h-3 text-brand-ink" />
      {modeLabel(mode)}
    </span>
  );
};
