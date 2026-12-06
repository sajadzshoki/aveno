import React from 'react';
import { Calendar, CheckCircle2, Clock, Star, ThumbsUp } from 'lucide-react';
import type { Business, StaffMember } from '../types';
import { useApp } from '../store/AppContext';
import { JALALI_WEEKDAYS, formatJalaliSlashFa } from '../utils/jalali';
import { formatDurationFa, formatPercent, formatRating, formatToman, toPersianDigits } from '../utils/persian';
import { Avatar } from './Avatar';
import { Modal } from './Modal';

interface StaffProfileModalProps {
  open: boolean;
  onClose: () => void;
  business: Business;
  staff: StaffMember | null;
  onBookWithStaff?: (staffId: string, serviceId?: string) => void;
  readOnly?: boolean;
}

export const StaffProfileModal: React.FC<StaffProfileModalProps> = ({
  open,
  onClose,
  business,
  staff,
  onBookWithStaff,
  readOnly = false,
}) => {
  const { getStaffRating, reviews } = useApp();

  if (!staff) return null;

  const stats = getStaffRating(business.id, staff.id);
  const staffServices = business.services.filter(
    (s) => s.isActive && staff.serviceIds.includes(s.id)
  );
  const staffReviews = reviews.filter((r) => r.staffId === staff.id);

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title="پروفایل متخصص"
      footer={
        !readOnly && onBookWithStaff && staff.isAvailable && staffServices.length > 0 ? (
          <button
            type="button"
            onClick={() => {
              onClose();
              onBookWithStaff(staff.id, staffServices[0]?.id);
            }}
            className="w-full py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-sm font-bold transition-colors"
          >
            رزرو نوبت با {staff.name}
          </button>
        ) : undefined
      }
    >
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Avatar name={staff.name} tone={staff.avatarTone} imageUrl={staff.avatarUrl} size="xl" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-lg font-extrabold text-fg">{staff.name}</h3>
              {staff.isAvailable ? (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-ok-soft text-ok">
                  فعال
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-surface-soft text-fg-subtle">
                  مرخصی
                </span>
              )}
            </div>
            <p className="text-sm text-brand-ink font-medium mt-0.5">{staff.specialty}</p>
            <p className="text-xs text-fg-subtle mt-1">{business.name}</p>
          </div>
        </div>

        {/* Metrics row */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-surface-soft p-3 text-center">
            <div className="inline-flex items-center gap-1 text-sm font-extrabold text-fg tabular-nums">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              {formatRating(stats.rating)}
            </div>
            <p className="text-[11px] text-fg-subtle mt-0.5">از ۵ امتیاز</p>
          </div>
          <div className="rounded-2xl bg-surface-soft p-3 text-center">
            <div className="inline-flex items-center gap-1 text-sm font-extrabold text-brand-ink tabular-nums">
              <ThumbsUp className="w-3.5 h-3.5" />
              {formatPercent(stats.satisfaction)}
            </div>
            <p className="text-[11px] text-fg-subtle mt-0.5">رضایت مشتری</p>
          </div>
          <div className="rounded-2xl bg-surface-soft p-3 text-center">
            <div className="text-sm font-extrabold text-fg tabular-nums">
              {toPersianDigits(stats.reviewCount)}
            </div>
            <p className="text-[11px] text-fg-subtle mt-0.5">نظر ثبت‌شده</p>
          </div>
        </div>

        {/* Bio */}
        {staff.bio && (
          <p className="text-sm text-fg-muted leading-relaxed">{staff.bio}</p>
        )}

        {/* Availability */}
        <div className="rounded-2xl bg-surface-soft p-3.5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-fg">
            <Calendar className="w-4 h-4 text-brand" />
            روزها و ساعات حضور
          </div>
          <div className="flex flex-wrap gap-1.5">
            {JALALI_WEEKDAYS.map((day, idx) => {
              const active = staff.workingDays.includes(idx);
              return (
                <span
                  key={day}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                    active ? 'bg-brand-soft text-brand-ink' : 'bg-surface text-fg-subtle/50'
                  }`}
                >
                  {day}
                </span>
              );
            })}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-fg-muted pt-1 tabular-nums">
            <Clock className="w-3.5 h-3.5 text-fg-subtle" />
            ساعت {toPersianDigits(staff.startHour)}:۰۰ تا {toPersianDigits(staff.endHour)}:۰۰
          </div>
        </div>

        {/* Assigned services */}
        <div>
          <h4 className="text-sm font-bold text-fg mb-2.5">خدمات قابل ارائه</h4>
          {staffServices.length === 0 ? (
            <p className="text-xs text-fg-subtle">خدمت فعالی اختصاص نیافته است.</p>
          ) : (
            <div className="space-y-2">
              {staffServices.map((srv) => (
                <div
                  key={srv.id}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-surface-soft px-3.5 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-fg truncate">{srv.title}</p>
                    <p className="text-[11px] text-fg-subtle mt-0.5">
                      {formatDurationFa(srv.durationMinutes)} · بیعانه {toPersianDigits(srv.depositPercent)}٪
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-bold text-fg tabular-nums">
                      {formatToman(srv.price)}
                    </span>
                    {!readOnly && onBookWithStaff && staff.isAvailable && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onBookWithStaff(staff.id, srv.id);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-brand text-brand-fg text-[11px] font-bold hover:bg-brand-hover transition-colors"
                      >
                        انتخاب
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Written reviews */}
        <div>
          <h4 className="text-sm font-bold text-fg mb-2.5">
            نظرات مشتریان ({toPersianDigits(staffReviews.length)})
          </h4>
          {staffReviews.length === 0 ? (
            <p className="text-xs text-fg-subtle rounded-2xl bg-surface-soft p-4 text-center">
              هنوز نظر متنی برای این متخصص ثبت نشده است.
            </p>
          ) : (
            <div className="space-y-2.5">
              {staffReviews.map((rev) => (
                <div key={rev.id} className="rounded-2xl bg-surface-soft p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-bold text-fg truncate">{rev.authorPublicName}</span>
                      {rev.isVerifiedBooking && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] text-ok font-semibold">
                          <CheckCircle2 className="w-3 h-3" />
                          نوبت واقعی
                        </span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-fg tabular-nums shrink-0">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {formatRating(rev.staffRating)}
                    </span>
                  </div>
                  <p className="text-xs text-fg-muted leading-relaxed">{rev.comment}</p>
                  <div className="flex items-center justify-between text-[10px] text-fg-subtle">
                    <span>{rev.serviceTitle}</span>
                    <span className="tabular-nums">{formatJalaliSlashFa(rev.dateJalali)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
