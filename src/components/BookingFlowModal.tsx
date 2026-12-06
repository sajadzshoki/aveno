import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  FlaskConical,
  Loader2,
  MapPin,
  Receipt,
  ShieldCheck,
  Star,
  ThumbsUp,
  UserCheck,
} from 'lucide-react';
import type { Booking, Business, ConsultationMode, Transaction } from '../types';
import { processSimulatedPayment } from '../services/api';
import { useApp } from '../store/AppContext';
import {
  addDaysIso,
  formatJalaliFullFa,
  groupSlotsByPeriod,
  TODAY_GREGORIAN,
} from '../utils/jalali';
import {
  formatDurationFa,
  formatPercent,
  formatRating,
  formatToman,
  modeLabel,
  toPersianDigits,
} from '../utils/persian';
import { Avatar } from './Avatar';
import { JalaliCalendar } from './JalaliCalendar';
import { Modal } from './Modal';
import { ModeChip } from './StatusBadge';

interface BookingFlowModalProps {
  open: boolean;
  onClose: () => void;
  business: Business;
  initialServiceId?: string;
  initialStaffId?: string;
}

type Step = 'service' | 'staff' | 'datetime' | 'payment' | 'done';

export const BookingFlowModal: React.FC<BookingFlowModalProps> = ({
  open,
  onClose,
  business,
  initialServiceId,
  initialStaffId,
}) => {
  const {
    getStaffRating,
    getAvailableSlots,
    getBookedSlots,
    createBooking,
    openReceipt,
    setCustomerTab,
    closeBusinessProfile,
    customerAccount,
    pushToast,
  } = useApp();

  const activeServices = useMemo(
    () => business.services.filter((s) => s.isActive),
    [business.services]
  );

  const [step, setStep] = useState<Step>('service');
  const [serviceId, setServiceId] = useState<string>('');
  const [mode, setMode] = useState<ConsultationMode>('in_person');
  const [staffId, setStaffId] = useState<string>('');
  const [dateIso, setDateIso] = useState<string>(TODAY_GREGORIAN);
  const [timeSlot, setTimeSlot] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [payFull, setPayFull] = useState<boolean>(false);
  const [isPaying, setIsPaying] = useState<boolean>(false);
  const [paymentError, setPaymentError] = useState<string>('');
  const [createdResult, setCreatedResult] = useState<{
    booking: Booking;
    transaction: Transaction;
  } | null>(null);

  // Initialize cleanly whenever modal opens
  useEffect(() => {
    if (!open) return;
    const defaultSrv =
      activeServices.find((s) => s.id === initialServiceId) ?? activeServices[0];
    const sid = defaultSrv?.id ?? '';
    setServiceId(sid);
    setMode(defaultSrv?.modes[0] ?? 'in_person');

    const eligibleStaff = business.staff.filter(
      (st) => st.isAvailable && (!sid || st.serviceIds.includes(sid))
    );
    const preferredStaff =
      eligibleStaff.find((st) => st.id === initialStaffId) ?? eligibleStaff[0];
    const stId = preferredStaff?.id ?? '';
    setStaffId(stId);

    // Find first date with available slot
    let firstAvailDate = TODAY_GREGORIAN;
    if (stId && defaultSrv) {
      for (let i = 0; i < 14; i++) {
        const candidate = addDaysIso(TODAY_GREGORIAN, i);
        const slots = getAvailableSlots(business.id, stId, candidate, defaultSrv.durationMinutes);
        if (slots.length > 0) {
          firstAvailDate = candidate;
          break;
        }
      }
    }
    setDateIso(firstAvailDate);
    setTimeSlot('');
    setNote('');
    setPayFull(false);
    setPaymentError('');
    setIsPaying(false);
    setCreatedResult(null);

    // Jump straight to the right step if user pre-picked service & staff
    if (initialServiceId && initialStaffId && preferredStaff) {
      setStep('datetime');
    } else if (initialServiceId && eligibleStaff.length === 1) {
      setStep('datetime');
    } else if (initialServiceId) {
      setStep('staff');
    } else {
      setStep('service');
    }
  }, [open, initialServiceId, initialStaffId, business.id]);

  const selectedService = activeServices.find((s) => s.id === serviceId) ?? activeServices[0];

  const eligibleStaff = useMemo(() => {
    if (!selectedService) return [];
    return business.staff.filter(
      (st) => st.isAvailable && st.serviceIds.includes(selectedService.id)
    );
  }, [business.staff, selectedService]);

  const selectedStaff = eligibleStaff.find((s) => s.id === staffId) ?? eligibleStaff[0];

  // Auto-select valid first date when switching staff
  const ensureDateHasSlots = (targetStaffId: string, duration: number) => {
    const curr = getAvailableSlots(business.id, targetStaffId, dateIso, duration);
    if (curr.length > 0) return;
    for (let i = 0; i < 21; i++) {
      const candidate = addDaysIso(TODAY_GREGORIAN, i);
      if (getAvailableSlots(business.id, targetStaffId, candidate, duration).length > 0) {
        setDateIso(candidate);
        setTimeSlot('');
        return;
      }
    }
  };

  const availableSlots = useMemo(() => {
    if (!selectedStaff || !selectedService) return [];
    return getAvailableSlots(
      business.id,
      selectedStaff.id,
      dateIso,
      selectedService.durationMinutes
    );
  }, [business.id, selectedStaff, selectedService, dateIso, getAvailableSlots]);

  const bookedSlots = useMemo<Set<string>>(() => {
    if (!selectedStaff) return new Set<string>();
    return new Set(getBookedSlots(business.id, selectedStaff.id, dateIso));
  }, [business.id, selectedStaff, dateIso, getBookedSlots]);

  const groupedSlots = useMemo(() => {
    const combined = Array.from(new Set([...availableSlots, ...Array.from(bookedSlots)])).sort();
    return groupSlotsByPeriod(combined);
  }, [availableSlots, bookedSlots]);

  const depositAmount = selectedService
    ? Math.round((selectedService.price * selectedService.depositPercent) / 100 / 1000) * 1000
    : 0;
  const amountDueNow = selectedService ? (payFull ? selectedService.price : depositAmount) : 0;
  const remainingAfter = selectedService ? selectedService.price - amountDueNow : 0;

  const stepsMeta: { id: Step; label: string }[] = [
    { id: 'service', label: 'خدمت' },
    { id: 'staff', label: 'متخصص' },
    { id: 'datetime', label: 'زمان' },
    { id: 'payment', label: 'بیعانه' },
  ];
  const currentStepIdx = stepsMeta.findIndex((s) => s.id === step);

  const goBack = () => {
    setPaymentError('');
    if (step === 'payment') setStep('datetime');
    else if (step === 'datetime') setStep(eligibleStaff.length > 1 ? 'staff' : 'service');
    else if (step === 'staff') setStep('service');
  };

  const handleSimulatedPay = async (shouldFail = false) => {
    if (!selectedService || !selectedStaff || !timeSlot) return;
    setPaymentError('');
    setIsPaying(true);
    try {
      const res = await processSimulatedPayment({
        amount: amountDueNow,
        shouldFail,
      });
      if (!res.ok || !res.referenceCode) {
        setPaymentError(res.error || 'خطا در پرداخت آزمایشی.');
        setIsPaying(false);
        return;
      }
      const result = createBooking({
        businessId: business.id,
        serviceId: selectedService.id,
        staffId: selectedStaff.id,
        mode,
        dateGregorian: dateIso,
        timeSlot,
        note,
        referenceCode: res.referenceCode,
        paymentTime: res.timestamp,
        payFull,
      });
      setCreatedResult(result);
      setStep('done');
      pushToast({
        type: 'success',
        title: 'نوبت شما ثبت شد (پرداخت آزمایشی)',
        detail: `کد پیگیری: ${toPersianDigits(result.booking.trackingCode)}`,
      });
    } finally {
      setIsPaying(false);
    }
  };

  const handlePickService = (srvId: string) => {
    const srv = activeServices.find((s) => s.id === srvId);
    if (!srv) return;
    setServiceId(srv.id);
    if (!srv.modes.includes(mode)) {
      setMode(srv.modes[0] ?? 'in_person');
    }
    const nextEligible = business.staff.filter(
      (st) => st.isAvailable && st.serviceIds.includes(srv.id)
    );
    if (!nextEligible.some((s) => s.id === staffId)) {
      setStaffId(nextEligible[0]?.id ?? '');
    }
    setTimeSlot('');
  };

  return (
    <Modal
      open={open}
      onClose={isPaying ? () => {} : onClose}
      hideClose={isPaying}
      size="lg"
      title={step === 'done' ? 'نوبت با موفقیت ثبت شد' : `رزرو نوبت — ${business.name}`}
      subtitle={step === 'done' ? 'تراکنش آزمایشی (شبیه‌سازی‌شده)' : `${business.city}، ${business.neighborhood}`}
      footer={
        step === 'service' ? (
          <button
            type="button"
            disabled={!selectedService}
            onClick={() => {
              if (!selectedService) return;
              if (eligibleStaff.length === 1 && selectedStaff) {
                ensureDateHasSlots(selectedStaff.id, selectedService.durationMinutes);
                setStep('datetime');
              } else {
                setStep('staff');
              }
            }}
            className="w-full py-3 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-40 text-brand-fg text-sm font-bold transition-colors"
          >
            ادامه و انتخاب {eligibleStaff.length === 1 ? 'زمان' : 'متخصص'}
          </button>
        ) : step === 'staff' ? (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={goBack}
              className="px-4 py-3 rounded-xl bg-surface-soft hover:bg-surface-tint text-fg text-sm font-semibold inline-flex items-center gap-1"
            >
              <ArrowRight className="w-4 h-4" />
              قبلی
            </button>
            <button
              type="button"
              disabled={!selectedStaff}
              onClick={() => {
                if (selectedStaff && selectedService) {
                  ensureDateHasSlots(selectedStaff.id, selectedService.durationMinutes);
                }
                setStep('datetime');
              }}
              className="flex-1 py-3 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-40 text-brand-fg text-sm font-bold transition-colors"
            >
              انتخاب تاریخ و ساعت
            </button>
          </div>
        ) : step === 'datetime' ? (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={goBack}
              className="px-4 py-3 rounded-xl bg-surface-soft hover:bg-surface-tint text-fg text-sm font-semibold inline-flex items-center gap-1"
            >
              <ArrowRight className="w-4 h-4" />
              قبلی
            </button>
            <button
              type="button"
              disabled={!timeSlot}
              onClick={() => setStep('payment')}
              className="flex-1 py-3 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-40 text-brand-fg text-sm font-bold transition-colors"
            >
              {timeSlot
                ? `ادامه — ساعت ${toPersianDigits(timeSlot)}`
                : 'یک ساعت آزاد انتخاب کنید'}
            </button>
          </div>
        ) : step === 'payment' ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={isPaying}
                onClick={goBack}
                className="px-4 py-3 rounded-xl bg-surface-soft hover:bg-surface-tint text-fg text-sm font-semibold inline-flex items-center gap-1 disabled:opacity-40"
              >
                <ArrowRight className="w-4 h-4" />
                قبلی
              </button>
              <button
                type="button"
                disabled={isPaying}
                onClick={() => handleSimulatedPay(false)}
                className="flex-1 py-3 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-60 text-brand-fg text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
              >
                {isPaying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    در حال شبیه‌سازی پرداخت...
                  </>
                ) : (
                  <>پرداخت آزمایشی ({formatToman(amountDueNow)})</>
                )}
              </button>
            </div>
            <button
              type="button"
              disabled={isPaying}
              onClick={() => handleSimulatedPay(true)}
              className="w-full py-1.5 text-[11px] font-medium text-fg-subtle hover:text-danger transition-colors"
            >
              تست حالت خطای پرداخت (شبیه‌سازی ناموفق)
            </button>
          </div>
        ) : createdResult ? (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                openReceipt({ bookingId: createdResult.booking.id });
              }}
              className="flex-1 py-3 px-4 rounded-xl bg-surface-soft hover:bg-surface-tint text-fg text-sm font-bold inline-flex items-center justify-center gap-2"
            >
              <Receipt className="w-4 h-4" />
              مشاهده رسید
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                closeBusinessProfile();
                setCustomerTab('bookings');
              }}
              className="flex-1 py-3 px-4 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-sm font-bold"
            >
              رفتن به نوبت‌های من
            </button>
          </div>
        ) : undefined
      }
    >
      {/* Compact step indicator */}
      {step !== 'done' && (
        <div className="flex items-center justify-between gap-1 mb-5">
          {stepsMeta.map((s, idx) => {
            const done = idx < currentStepIdx;
            const current = idx === currentStepIdx;
            return (
              <React.Fragment key={s.id}>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center tabular-nums transition-colors ${
                      done
                        ? 'bg-ok text-white'
                        : current
                        ? 'bg-brand text-brand-fg'
                        : 'bg-surface-soft text-fg-subtle'
                    }`}
                  >
                    {done ? <Check className="w-3.5 h-3.5" strokeWidth={3} /> : toPersianDigits(idx + 1)}
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      current ? 'text-fg' : done ? 'text-fg-muted' : 'text-fg-subtle'
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
                {idx < stepsMeta.length - 1 && (
                  <div
                    className={`flex-1 h-[2px] rounded-full transition-colors ${
                      idx < currentStepIdx ? 'bg-ok' : 'bg-surface-tint'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}

      {/* STEP 1: SERVICE */}
      {step === 'service' && (
        <div className="space-y-4 animate-fade-in">
          <div className="space-y-2.5">
            {activeServices.map((srv) => {
              const selected = srv.id === selectedService?.id;
              const dep = Math.round((srv.price * srv.depositPercent) / 100 / 1000) * 1000;
              return (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => handlePickService(srv.id)}
                  className={`w-full text-right rounded-2xl p-4 transition-all ${
                    selected
                      ? 'bg-brand-soft ring-2 ring-brand'
                      : 'bg-surface-soft hover:bg-surface-tint'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-fg leading-snug">{srv.title}</p>
                      <p className="text-xs text-fg-muted mt-1 leading-relaxed">{srv.description}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-2.5 text-[11px] text-fg-subtle">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {formatDurationFa(srv.durationMinutes)}
                        </span>
                        <span>·</span>
                        <span>
                          بیعانه {toPersianDigits(srv.depositPercent)}٪ ({formatToman(dep)})
                        </span>
                      </div>
                    </div>
                    <div className="text-left shrink-0">
                      <p className="text-sm font-extrabold text-fg tabular-nums">
                        {formatToman(srv.price)}
                      </p>
                      {selected && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-ink mt-1">
                          <Check className="w-3.5 h-3.5" /> انتخاب‌شده
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedService && selectedService.modes.length > 1 && (
            <div className="pt-2">
              <p className="text-xs font-bold text-fg mb-2">روش دریافت خدمت</p>
              <div className="flex flex-wrap gap-2">
                {selectedService.modes.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                      mode === m
                        ? 'bg-brand text-brand-fg'
                        : 'bg-surface-soft text-fg-muted hover:bg-surface-tint'
                    }`}
                  >
                    {modeLabel(m)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* STEP 2: STAFF */}
      {step === 'staff' && (
        <div className="space-y-3 animate-fade-in">
          <div className="flex items-center justify-between text-xs text-fg-muted mb-1">
            <span>متخصصین قابل انتخاب برای «{selectedService?.title}»</span>
            <span className="tabular-nums">{toPersianDigits(eligibleStaff.length)} نفر</span>
          </div>

          {eligibleStaff.length === 0 ? (
            <div className="rounded-2xl bg-surface-soft p-6 text-center text-sm text-fg-muted">
              در حال حاضر متخصص فعالی برای این خدمت در دسترس نیست.
            </div>
          ) : (
            <>
              {/* Quick "first available" helper */}
              {eligibleStaff.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const best = [...eligibleStaff].sort(
                      (a, b) =>
                        getStaffRating(business.id, b.id).satisfaction -
                        getStaffRating(business.id, a.id).satisfaction
                    )[0];
                    setStaffId(best.id);
                    if (selectedService) ensureDateHasSlots(best.id, selectedService.durationMinutes);
                    setStep('datetime');
                  }}
                  className="w-full flex items-center justify-between gap-3 rounded-2xl bg-accent-soft text-accent-ink px-4 py-3 text-xs font-bold hover:opacity-90 transition-opacity"
                >
                  <span className="inline-flex items-center gap-2">
                    <UserCheck className="w-4 h-4" />
                    انتخاب سریع بالاترین رضایت و اولین زمان آزاد
                  </span>
                  <span>پیشنهاد آوینو</span>
                </button>
              )}

              {eligibleStaff.map((stf) => {
                const selected = stf.id === selectedStaff?.id;
                const r = getStaffRating(business.id, stf.id);
                return (
                  <button
                    key={stf.id}
                    type="button"
                    onClick={() => {
                      setStaffId(stf.id);
                      setTimeSlot('');
                    }}
                    className={`w-full text-right rounded-2xl p-3.5 flex items-center gap-3.5 transition-all ${
                      selected
                        ? 'bg-brand-soft ring-2 ring-brand'
                        : 'bg-surface-soft hover:bg-surface-tint'
                    }`}
                  >
                    <Avatar name={stf.name} tone={stf.avatarTone} imageUrl={stf.avatarUrl} size="lg" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-fg truncate">{stf.name}</p>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-fg tabular-nums shrink-0">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {formatRating(r.rating)}
                        </span>
                      </div>
                      <p className="text-xs text-fg-muted mt-0.5 truncate">{stf.specialty}</p>
                      <div className="flex items-center gap-3 mt-1.5 text-[11px] text-fg-subtle tabular-nums">
                        <span className="inline-flex items-center gap-1 text-brand-ink font-semibold">
                          <ThumbsUp className="w-3 h-3" />
                          رضایت {formatPercent(r.satisfaction)}
                        </span>
                        <span>{toPersianDigits(r.reviewCount)} نظر</span>
                        <span>
                          {toPersianDigits(stf.startHour)}:۰۰ تا {toPersianDigits(stf.endHour)}:۰۰
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </>
          )}
        </div>
      )}

      {/* STEP 3: DATE & TIME */}
      {step === 'datetime' && selectedService && selectedStaff && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
          <div>
            <p className="text-xs font-bold text-fg mb-2">انتخاب تاریخ (تقویم شمسی)</p>
            <JalaliCalendar
              selectedIso={dateIso}
              onSelect={(iso) => {
                setDateIso(iso);
                setTimeSlot('');
              }}
              hasAvailability={(iso) =>
                getAvailableSlots(
                  business.id,
                  selectedStaff.id,
                  iso,
                  selectedService.durationMinutes
                ).length > 0
              }
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-fg">ساعت‌های {formatJalaliFullFa(dateIso, false)}</p>
              <span className="text-[11px] text-fg-subtle tabular-nums">
                {toPersianDigits(availableSlots.length)} زمان آزاد
              </span>
            </div>

            {selectedService.modes.length > 1 && (
              <div className="flex items-center gap-1.5 flex-wrap">
                {selectedService.modes.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                      mode === m
                        ? 'bg-brand text-brand-fg'
                        : 'bg-surface-soft text-fg-muted hover:bg-surface-tint'
                    }`}
                  >
                    {modeLabel(m)}
                  </button>
                ))}
              </div>
            )}

            {availableSlots.length === 0 ? (
              <div className="rounded-2xl bg-surface-soft p-6 text-center space-y-1.5">
                <Calendar className="w-7 h-7 text-fg-subtle mx-auto" />
                <p className="text-xs font-bold text-fg">در این روز زمان آزادی وجود ندارد</p>
                <p className="text-[11px] text-fg-subtle">روزهای دارای نقطه رنگی در تقویم زمان آزاد دارند.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[300px] overflow-y-auto pl-1">
                {(
                  [
                    { label: 'صبح', items: groupedSlots.morning },
                    { label: 'ظهر و عصر', items: groupedSlots.afternoon },
                    { label: 'غروب و شب', items: groupedSlots.evening },
                  ] as const
                )
                  .filter((g) => g.items.length > 0)
                  .map((group) => (
                    <div key={group.label}>
                      <p className="text-[11px] font-semibold text-fg-subtle mb-1.5">{group.label}</p>
                      <div className="grid grid-cols-3 gap-2">
                        {group.items.map((slot) => {
                          const isBooked = bookedSlots.has(slot);
                          const isSelected = slot === timeSlot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              disabled={isBooked}
                              onClick={() => setTimeSlot(slot)}
                              className={`py-2.5 rounded-xl text-xs font-bold tabular-nums transition-all ${
                                isBooked
                                  ? 'bg-surface-soft text-fg-subtle/40 line-through cursor-not-allowed'
                                  : isSelected
                                  ? 'bg-brand text-brand-fg shadow-xs scale-[1.02]'
                                  : 'bg-surface-soft text-fg hover:bg-brand-soft hover:text-brand-ink'
                              }`}
                            >
                              {toPersianDigits(slot)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
              </div>
            )}

            {/* Quick metadata pill */}
            <div className="rounded-xl bg-surface-soft px-3 py-2.5 text-[11px] text-fg-muted flex items-center justify-between gap-2">
              <span>مدت جلسه: <strong className="text-fg">{formatDurationFa(selectedService.durationMinutes)}</strong></span>
              <span>
                انتظار تقریبی:{' '}
                <strong className="text-fg">
                  {business.estimatedWaitMinutes === 0
                    ? 'بدون معطلی'
                    : `${toPersianDigits(business.estimatedWaitMinutes)} دقیقه`}
                </strong>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: REVIEW & SIMULATED PAYMENT */}
      {step === 'payment' && selectedService && selectedStaff && (
        <div className="space-y-4 animate-fade-in">
          {/* Explicit simulated payment banner */}
          <div className="flex items-start gap-2.5 rounded-2xl bg-warn-soft text-warn px-3.5 py-3 text-xs leading-relaxed">
            <FlaskConical className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold">پرداخت آزمایشی (شبیه‌سازی‌شده):</strong> در این نسخه نمونه هیچ اتصال بانکی واقعی وجود ندارد و هیچ مبلغی از حساب شما کسر نمی‌شود.
            </div>
          </div>

          {paymentError && (
            <div className="flex items-start gap-2.5 rounded-2xl bg-danger-soft text-danger px-3.5 py-3 text-xs leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{paymentError}</span>
            </div>
          )}

          {/* Summary */}
          <div className="rounded-2xl bg-surface-soft p-4 space-y-3">
            <div className="flex items-center gap-3">
              <Avatar name={selectedStaff.name} tone={selectedStaff.avatarTone} size="md" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-extrabold text-fg truncate">{selectedService.title}</p>
                <p className="text-xs text-fg-muted truncate">
                  {selectedStaff.name} · {business.name}
                </p>
              </div>
              <ModeChip mode={mode} compact />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 text-xs" style={{ borderTop: '1px solid var(--line)' }}>
              <div>
                <span className="text-[11px] text-fg-subtle block">تاریخ و ساعت</span>
                <span className="font-bold text-fg tabular-nums">
                  {formatJalaliFullFa(dateIso, false)} · {toPersianDigits(timeSlot)}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-fg-subtle block">مدت و انتظار تقریبی</span>
                <span className="font-bold text-fg">
                  {formatDurationFa(selectedService.durationMinutes)} /{' '}
                  {business.estimatedWaitMinutes === 0
                    ? 'بدون معطلی'
                    : `${toPersianDigits(business.estimatedWaitMinutes)} دق`}
                </span>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <span className="text-[11px] text-fg-subtle block">موقعیت</span>
                <span className="font-semibold text-fg inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-brand" />
                  {mode === 'in_person' ? `${business.city}، ${business.neighborhood}` : modeLabel(mode)}
                </span>
              </div>
            </div>
          </div>

          {/* Deposit vs full payment selector */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setPayFull(false)}
              className={`p-3 rounded-2xl text-right transition-all ${
                !payFull ? 'bg-brand-soft ring-2 ring-brand' : 'bg-surface-soft hover:bg-surface-tint'
              }`}
            >
              <p className="text-xs font-bold text-fg">پرداخت بیعانه ({toPersianDigits(selectedService.depositPercent)}٪)</p>
              <p className="text-sm font-extrabold text-brand-ink tabular-nums mt-1">
                {formatToman(depositAmount)}
              </p>
            </button>
            <button
              type="button"
              onClick={() => setPayFull(true)}
              className={`p-3 rounded-2xl text-right transition-all ${
                payFull ? 'bg-brand-soft ring-2 ring-brand' : 'bg-surface-soft hover:bg-surface-tint'
              }`}
            >
              <p className="text-xs font-bold text-fg">تسویه کامل (۱۰۰٪)</p>
              <p className="text-sm font-extrabold text-brand-ink tabular-nums mt-1">
                {formatToman(selectedService.price)}
              </p>
            </button>
          </div>

          {/* Financial breakdown */}
          <div className="rounded-2xl bg-surface-soft p-4 space-y-2 text-xs sm:text-sm">
            <div className="flex justify-between">
              <span className="text-fg-muted">مبلغ کل خدمت</span>
              <span className="font-semibold text-fg tabular-nums">{formatToman(selectedService.price)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-fg-muted">قابل پرداخت اکنون (آزمایشی)</span>
              <span className="font-extrabold text-brand-ink tabular-nums">{formatToman(amountDueNow)}</span>
            </div>
            <div className="flex justify-between pt-2" style={{ borderTop: '1px solid var(--line)' }}>
              <span className="text-fg-muted">مانده قابل تسویه هنگام مراجعه</span>
              <span className="font-bold text-fg tabular-nums">
                {remainingAfter > 0 ? formatToman(remainingAfter) : '۰ تومان (تسویه کامل)'}
              </span>
            </div>
          </div>

          {/* Optional note */}
          <div>
            <label htmlFor="bk-note" className="block text-xs font-bold text-fg mb-1.5">
              توضیح برای کسب‌وکار (اختیاری)
            </label>
            <input
              id="bk-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="مثلاً نیاز به پارکینگ، شرح کوتاه درخواست..."
              className="aveno-input"
            />
          </div>

          {/* Cancellation terms & privacy notice */}
          <div className="space-y-2 text-[11px] text-fg-muted px-1">
            <p className="leading-relaxed">
              <strong className="text-fg">شرایط لغو:</strong> {business.cancellationPolicy}
            </p>
            <p className="inline-flex items-center gap-1.5 text-fg-subtle">
              <ShieldCheck className="w-3.5 h-3.5 text-brand shrink-0" />
              کسب‌وکار تنها نام عمومی شما (<strong className="text-fg">{customerAccount.publicName}</strong> / @{customerAccount.username}) و شماره تماس را می‌بیند.
            </p>
          </div>
        </div>
      )}

      {/* STEP 5: SUCCESS */}
      {step === 'done' && createdResult && (
        <div className="py-4 text-center space-y-4 animate-scale-in">
          <div className="w-16 h-16 rounded-full bg-ok-soft text-ok mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-fg">رزرو شما با موفقیت ثبت شد</h3>
            <p className="text-xs text-fg-muted mt-1">
              رسید آزمایشی در تاریخچه نوبت‌ها و تراکنش‌های شما ذخیره شد.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-warn-soft text-warn text-[11px] font-bold">
            <FlaskConical className="w-3.5 h-3.5" />
            پرداخت شبیه‌سازی‌شده — بدون تراکنش واقعی
          </div>

          <div className="rounded-2xl bg-surface-soft p-4 text-right space-y-2.5 text-xs sm:text-sm max-w-md mx-auto">
            <div className="flex justify-between">
              <span className="text-fg-subtle">کد پیگیری</span>
              <span className="font-extrabold text-fg tabular-nums" dir="ltr">
                {toPersianDigits(createdResult.booking.trackingCode)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-fg-subtle">کسب‌وکار</span>
              <span className="font-bold text-fg">{createdResult.booking.businessName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-fg-subtle">خدمت</span>
              <span className="font-semibold text-fg">{createdResult.booking.serviceTitle}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-fg-subtle">متخصص</span>
              <span className="font-semibold text-fg">{createdResult.booking.staffName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-fg-subtle">زمان نوبت</span>
              <span className="font-bold text-brand-ink tabular-nums">
                {formatJalaliFullFa(createdResult.booking.dateGregorian, false)} · ساعت{' '}
                {toPersianDigits(createdResult.booking.timeSlot)}
              </span>
            </div>
            <div className="flex justify-between pt-2" style={{ borderTop: '1px solid var(--line)' }}>
              <span className="text-fg-subtle">پرداخت‌شده (آزمایشی)</span>
              <span className="font-bold text-ok tabular-nums">
                {formatToman(createdResult.booking.paidAmount)}
              </span>
            </div>
            {createdResult.booking.remainingAmount > 0 && (
              <div className="flex justify-between">
                <span className="text-fg-subtle">مانده حساب</span>
                <span className="font-semibold text-fg tabular-nums">
                  {formatToman(createdResult.booking.remainingAmount)}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
};
