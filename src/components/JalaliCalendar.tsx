import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  buildJalaliMonthGrid,
  gregorianToJalali,
  JALALI_MONTHS,
  JALALI_WEEKDAYS_SHORT,
  parseIsoDate,
  TODAY_JALALI,
} from '../utils/jalali';
import { toPersianDigits } from '../utils/persian';

interface JalaliCalendarProps {
  selectedIso: string;
  onSelect: (iso: string) => void;
  hasAvailability?: (iso: string) => boolean;
}

export const JalaliCalendar: React.FC<JalaliCalendarProps> = ({
  selectedIso,
  onSelect,
  hasAvailability,
}) => {
  const initialJ = useMemo(() => {
    if (selectedIso) {
      const { gy, gm, gd } = parseIsoDate(selectedIso);
      return gregorianToJalali(gy, gm, gd);
    }
    return TODAY_JALALI;
  }, [selectedIso]);

  const [viewYear, setViewYear] = useState(initialJ.jy);
  const [viewMonth, setViewMonth] = useState(initialJ.jm);

  const cells = useMemo(() => buildJalaliMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  const canGoPrev =
    viewYear > TODAY_JALALI.jy ||
    (viewYear === TODAY_JALALI.jy && viewMonth > TODAY_JALALI.jm);

  const canGoNext =
    viewYear < TODAY_JALALI.jy + 1 &&
    (viewYear - TODAY_JALALI.jy) * 12 + (viewMonth - TODAY_JALALI.jm) < 3;

  const prevMonth = () => {
    if (!canGoPrev) return;
    if (viewMonth === 1) {
      setViewYear((y) => y - 1);
      setViewMonth(12);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (!canGoNext) return;
    if (viewMonth === 12) {
      setViewYear((y) => y + 1);
      setViewMonth(1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="rounded-2xl bg-surface-soft p-3.5 sm:p-4">
      {/* Month header */}
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={prevMonth}
          disabled={!canGoPrev}
          className="w-8 h-8 rounded-xl bg-surface flex items-center justify-center text-fg disabled:opacity-30 disabled:cursor-not-allowed hover:bg-surface-tint transition-colors"
          aria-label="ماه قبل"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <div className="text-sm font-bold text-fg tabular-nums">
          {JALALI_MONTHS[viewMonth - 1]} {toPersianDigits(viewYear)}
        </div>

        <button
          type="button"
          onClick={nextMonth}
          disabled={!canGoNext}
          className="w-8 h-8 rounded-xl bg-surface flex items-center justify-center text-fg disabled:opacity-30 disabled:cursor-not-allowed hover:bg-surface-tint transition-colors"
          aria-label="ماه بعد"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 mb-1.5 text-center">
        {JALALI_WEEKDAYS_SHORT.map((wd, idx) => (
          <div
            key={wd}
            className={`text-[11px] font-semibold py-1 ${
              idx === 6 ? 'text-danger' : 'text-fg-subtle'
            }`}
          >
            {wd}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, idx) => {
          if (!cell) {
            return <div key={`empty-${idx}`} className="h-10" />;
          }
          const isSelected = cell.iso === selectedIso;
          const available = !cell.isPast && (hasAvailability ? hasAvailability(cell.iso) : true);
          const disabled = cell.isPast || !available;

          return (
            <button
              key={cell.iso}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(cell.iso)}
              className={`relative h-10 rounded-xl flex flex-col items-center justify-center text-xs sm:text-[13px] font-semibold tabular-nums transition-all ${
                isSelected
                  ? 'bg-brand text-brand-fg shadow-xs scale-[1.03]'
                  : disabled
                  ? 'text-fg-subtle/40 cursor-not-allowed'
                  : cell.isToday
                  ? 'bg-brand-soft text-brand-ink ring-1 ring-brand/40 hover:bg-brand hover:text-brand-fg'
                  : cell.isFriday
                  ? 'text-danger hover:bg-surface'
                  : 'text-fg hover:bg-surface'
              }`}
              aria-label={`${cell.jd} ${JALALI_MONTHS[cell.jm - 1]}`}
              aria-pressed={isSelected}
            >
              <span className="leading-none">{toPersianDigits(cell.jd)}</span>
              {available && !isSelected && (
                <span className="w-1 h-1 rounded-full bg-brand mt-1 opacity-75" />
              )}
              {cell.isToday && isSelected && (
                <span className="w-1 h-1 rounded-full bg-brand-fg mt-1" />
              )}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-[11px] text-fg-subtle mt-3 pt-2.5" style={{ borderTop: '1px solid var(--line)' }}>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-brand" />
          دارای زمان آزاد
        </span>
        <span>امروز: {toPersianDigits(TODAY_JALALI.jd)} {JALALI_MONTHS[TODAY_JALALI.jm - 1]}</span>
      </div>
    </div>
  );
};
