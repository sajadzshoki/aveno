import React from 'react';
import { Clock, MapPin, Star, ThumbsUp, Trash2, Users } from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { useApp } from '../store/AppContext';
import { getRelativeDayLabel } from '../utils/jalali';
import { formatPercent, formatRating, formatToman, modeLabel, toPersianDigits } from '../utils/persian';
import { Modal } from './Modal';

interface CompareModalProps {
  open: boolean;
  onClose: () => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({ open, onClose }) => {
  const {
    compareIds,
    businesses,
    toggleCompare,
    clearCompare,
    getBusinessRating,
    getMinServicePrice,
    getMaxServicePrice,
    getNextAvailableSlot,
    openBusinessProfile,
  } = useApp();

  const items = businesses.filter((b) => compareIds.includes(b.id));

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title="مقایسه ارائه‌دهندگان خدمات"
      subtitle={`${toPersianDigits(items.length)} کسب‌وکار انتخاب شده`}
      footer={
        items.length > 0 ? (
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                clearCompare();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-danger hover:underline"
            >
              <Trash2 className="w-3.5 h-3.5" />
              پاک کردن لیست مقایسه
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-surface-soft hover:bg-surface-tint text-xs font-bold text-fg"
            >
              بستن
            </button>
          </div>
        ) : undefined
      }
    >
      {items.length === 0 ? (
        <div className="py-10 text-center text-sm text-fg-muted">
          هنوز کسب‌وکاری برای مقایسه انتخاب نکرده‌اید.
        </div>
      ) : (
        <div className="overflow-x-auto -mx-2 px-2">
          <div
            className="grid gap-3 min-w-[540px]"
            style={{ gridTemplateColumns: `repeat(${items.length}, minmax(170px, 1fr))` }}
          >
            {items.map((biz) => {
              const r = getBusinessRating(biz.id);
              const minP = getMinServicePrice(biz);
              const maxP = getMaxServicePrice(biz);
              const next = getNextAvailableSlot(biz);
              const modes = Array.from(new Set(biz.services.flatMap((s) => s.modes)));
              const avgDeposit = Math.round(
                biz.services.reduce((a, s) => a + s.depositPercent, 0) /
                  Math.max(1, biz.services.length)
              );

              return (
                <div key={biz.id} className="rounded-2xl bg-surface-soft overflow-hidden flex flex-col">
                  <div className="relative h-28">
                    <img
                      src={biz.coverImage}
                      alt={biz.name}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => toggleCompare(biz.id)}
                      className="absolute top-2 left-2 px-2 py-1 rounded-lg bg-black/55 text-white text-[10px] font-semibold hover:bg-black/75"
                    >
                      حذف
                    </button>
                  </div>
                  <div className="p-3.5 space-y-3 flex-1 flex flex-col">
                    <div>
                      <span className="text-[11px] font-semibold text-brand-ink">
                        {CATEGORY_MAP[biz.categoryId].shortLabel}
                      </span>
                      <h3 className="text-sm font-extrabold text-fg leading-snug mt-0.5">
                        {biz.name}
                      </h3>
                    </div>

                    <div className="space-y-2 text-xs flex-1">
                      <div className="flex items-center justify-between py-1.5" style={{ borderBottom: '1px solid var(--line)' }}>
                        <span className="text-fg-subtle flex items-center gap-1">
                          <ThumbsUp className="w-3.5 h-3.5" /> رضایت
                        </span>
                        <span className="font-extrabold text-brand-ink tabular-nums">
                          {formatPercent(r.satisfaction)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-1.5" style={{ borderBottom: '1px solid var(--line)' }}>
                        <span className="text-fg-subtle flex items-center gap-1">
                          <Star className="w-3.5 h-3.5" /> امتیاز
                        </span>
                        <span className="font-bold text-fg tabular-nums">
                          {formatRating(r.rating)} ({toPersianDigits(r.reviewCount)})
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-1.5 gap-2" style={{ borderBottom: '1px solid var(--line)' }}>
                        <span className="text-fg-subtle shrink-0">شروع قیمت</span>
                        <span className="font-bold text-fg tabular-nums text-left">
                          {formatToman(minP)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-1.5 gap-2" style={{ borderBottom: '1px solid var(--line)' }}>
                        <span className="text-fg-subtle shrink-0">حداکثر قیمت</span>
                        <span className="font-semibold text-fg-muted tabular-nums text-left">
                          {formatToman(maxP)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-1.5" style={{ borderBottom: '1px solid var(--line)' }}>
                        <span className="text-fg-subtle">میانگین بیعانه</span>
                        <span className="font-semibold text-fg tabular-nums">
                          {toPersianDigits(avgDeposit)}٪
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-1.5" style={{ borderBottom: '1px solid var(--line)' }}>
                        <span className="text-fg-subtle flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> انتظار تقریبی
                        </span>
                        <span className="font-semibold text-fg tabular-nums">
                          {biz.estimatedWaitMinutes === 0
                            ? 'بدون معطلی'
                            : `${toPersianDigits(biz.estimatedWaitMinutes)} دقیقه`}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-1.5" style={{ borderBottom: '1px solid var(--line)' }}>
                        <span className="text-fg-subtle flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" /> متخصصین
                        </span>
                        <span className="font-semibold text-fg tabular-nums">
                          {toPersianDigits(biz.staff.length)} نفر
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-1.5 gap-2" style={{ borderBottom: '1px solid var(--line)' }}>
                        <span className="text-fg-subtle flex items-center gap-1 shrink-0">
                          <MapPin className="w-3.5 h-3.5" /> مکان
                        </span>
                        <span className="font-medium text-fg truncate">
                          {biz.city}، {biz.neighborhood}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-1.5 gap-2" style={{ borderBottom: '1px solid var(--line)' }}>
                        <span className="text-fg-subtle shrink-0">اولین نوبت</span>
                        <span className="font-semibold text-ok tabular-nums text-left">
                          {next
                            ? `${getRelativeDayLabel(next.dateIso)} ${toPersianDigits(next.slot)}`
                            : 'تکمیل'}
                        </span>
                      </div>
                      <div className="pt-1 flex flex-wrap gap-1">
                        {modes.map((m) => (
                          <span
                            key={m}
                            className="px-2 py-0.5 rounded-full bg-surface text-[10px] font-medium text-fg-muted"
                          >
                            {modeLabel(m)}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        openBusinessProfile(biz.id);
                      }}
                      className="w-full py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-xs font-bold transition-colors mt-2"
                    >
                      مشاهده و رزرو نوبت
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Modal>
  );
};
