import React, { useState } from 'react';
import {
  Check,
  Clock,
  Eye,
  Pencil,
  Plus,
  Star,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import type { ConsultationMode, ServiceItem, StaffMember } from '../../types';
import { CATEGORY_MAP, CONSULTATION_MODES, getSubcategoryLabel } from '../../data/categories';
import { AVATAR_TONES, AVATAR_TONE_KEYS } from '../../data/themes';
import { useApp } from '../../store/AppContext';
import { JALALI_WEEKDAYS } from '../../utils/jalali';
import {
  formatDurationFa,
  formatPercent,
  formatRating,
  formatToman,
  toLatinDigits,
  toPersianDigits,
} from '../../utils/persian';
import { Avatar } from '../../components/Avatar';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Modal } from '../../components/Modal';
import { StaffProfileModal } from '../../components/StaffProfileModal';
import { ModeChip } from '../../components/StatusBadge';

export const BusinessServicesStaff: React.FC = () => {
  const {
    activeBusiness,
    addService,
    updateService,
    deleteService,
    addStaff,
    updateStaff,
    deleteStaff,
    getStaffRating,
    reviews,
  } = useApp();

  const [tab, setTab] = useState<'services' | 'staff'>('services');

  // Service modal state
  const [srvModalOpen, setSrvModalOpen] = useState(false);
  const [editingSrv, setEditingSrv] = useState<ServiceItem | null>(null);
  const [srvTitle, setSrvTitle] = useState('');
  const [srvSub, setSrvSub] = useState('');
  const [srvDesc, setSrvDesc] = useState('');
  const [srvDuration, setSrvDuration] = useState('45');
  const [srvPrice, setSrvPrice] = useState('500000');
  const [srvDeposit, setSrvDeposit] = useState('25');
  const [srvModes, setSrvModes] = useState<ConsultationMode[]>(['in_person']);
  const [srvErr, setSrvErr] = useState('');
  const [deleteSrvTarget, setDeleteSrvTarget] = useState<ServiceItem | null>(null);

  // Staff modal state
  const [stfModalOpen, setStfModalOpen] = useState(false);
  const [editingStf, setEditingStf] = useState<StaffMember | null>(null);
  const [stfName, setStfName] = useState('');
  const [stfSpecialty, setStfSpecialty] = useState('');
  const [stfBio, setStfBio] = useState('');
  const [stfTone, setStfTone] = useState('sage');
  const [stfServices, setStfServices] = useState<string[]>([]);
  const [stfDays, setStfDays] = useState<number[]>([0, 1, 2, 3, 4]);
  const [stfStart, setStfStart] = useState(9);
  const [stfEnd, setStfEnd] = useState(18);
  const [stfAvail, setStfAvail] = useState(true);
  const [stfErr, setStfErr] = useState('');
  const [deleteStfTarget, setDeleteStfTarget] = useState<StaffMember | null>(null);
  const [inspectStaff, setInspectStaff] = useState<StaffMember | null>(null);

  const catDef = CATEGORY_MAP[activeBusiness.categoryId];

  // Open service editor
  const openAddService = () => {
    setEditingSrv(null);
    setSrvTitle('');
    setSrvSub(catDef.subcategories[0]?.id ?? '');
    setSrvDesc('');
    setSrvDuration('45');
    setSrvPrice('450000');
    setSrvDeposit('25');
    setSrvModes(['in_person']);
    setSrvErr('');
    setSrvModalOpen(true);
  };

  const openEditService = (srv: ServiceItem) => {
    setEditingSrv(srv);
    setSrvTitle(srv.title);
    setSrvSub(srv.subcategoryId);
    setSrvDesc(srv.description);
    setSrvDuration(String(srv.durationMinutes));
    setSrvPrice(String(srv.price));
    setSrvDeposit(String(srv.depositPercent));
    setSrvModes(srv.modes);
    setSrvErr('');
    setSrvModalOpen(true);
  };

  const saveService = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(toLatinDigits(srvPrice).replace(/\D/g, ''));
    const duration = Number(toLatinDigits(srvDuration).replace(/\D/g, ''));
    const deposit = Math.min(100, Math.max(0, Number(toLatinDigits(srvDeposit).replace(/\D/g, ''))));

    if (srvTitle.trim().length < 3) {
      setSrvErr('عنوان خدمت را وارد کنید.');
      return;
    }
    if (!price || price < 10000) {
      setSrvErr('قیمت معتبر به تومان وارد کنید.');
      return;
    }
    if (!duration || duration < 10) {
      setSrvErr('مدت زمان خدمت را به دقیقه وارد کنید.');
      return;
    }
    if (srvModes.length === 0) {
      setSrvErr('حداقل یک روش ارائه انتخاب کنید.');
      return;
    }

    const payload = {
      title: srvTitle.trim(),
      subcategoryId: srvSub || catDef.subcategories[0].id,
      description: srvDesc.trim() || 'ارائه خدمت با کیفیت و زمان‌بندی دقیق.',
      durationMinutes: duration,
      price,
      depositPercent: deposit,
      modes: srvModes,
      isActive: editingSrv ? editingSrv.isActive : true,
    };

    if (editingSrv) {
      updateService(activeBusiness.id, editingSrv.id, payload);
    } else {
      addService(activeBusiness.id, payload);
    }
    setSrvModalOpen(false);
  };

  // Open staff editor
  const openAddStaff = () => {
    setEditingStf(null);
    setStfName('');
    setStfSpecialty('');
    setStfBio('');
    setStfTone(AVATAR_TONE_KEYS[activeBusiness.staff.length % AVATAR_TONE_KEYS.length]);
    setStfServices(activeBusiness.services[0] ? [activeBusiness.services[0].id] : []);
    setStfDays([0, 1, 2, 3, 4]);
    setStfStart(9);
    setStfEnd(18);
    setStfAvail(true);
    setStfErr('');
    setStfModalOpen(true);
  };

  const openEditStaff = (stf: StaffMember) => {
    setEditingStf(stf);
    setStfName(stf.name);
    setStfSpecialty(stf.specialty);
    setStfBio(stf.bio);
    setStfTone(stf.avatarTone);
    setStfServices(stf.serviceIds);
    setStfDays(stf.workingDays);
    setStfStart(stf.startHour);
    setStfEnd(stf.endHour);
    setStfAvail(stf.isAvailable);
    setStfErr('');
    setStfModalOpen(true);
  };

  const saveStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (stfName.trim().length < 2) {
      setStfErr('نام و نام خانوادگی کارمند را وارد کنید.');
      return;
    }
    if (stfSpecialty.trim().length < 2) {
      setStfErr('تخصص کارمند را وارد کنید.');
      return;
    }
    if (stfEnd <= stfStart) {
      setStfErr('ساعت پایان باید بعد از ساعت شروع باشد.');
      return;
    }
    if (stfDays.length === 0) {
      setStfErr('حداقل یک روز کاری انتخاب کنید.');
      return;
    }

    const payload = {
      name: stfName.trim(),
      specialty: stfSpecialty.trim(),
      bio: stfBio.trim(),
      avatarTone: stfTone,
      serviceIds: stfServices,
      workingDays: [...stfDays].sort((a, b) => a - b),
      startHour: stfStart,
      endHour: stfEnd,
      isAvailable: stfAvail,
    };

    if (editingStf) {
      updateStaff(activeBusiness.id, editingStf.id, payload);
    } else {
      addStaff(activeBusiness.id, payload);
    }
    setStfModalOpen(false);
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg sm:text-xl font-extrabold text-fg">خدمات و کارکنان</h1>

        <button
          type="button"
          onClick={tab === 'services' ? openAddService : openAddStaff}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-xs font-bold transition-colors"
        >
          <Plus className="w-4 h-4" />
          {tab === 'services' ? 'افزودن خدمت جدید' : 'افزودن کارمند جدید'}
        </button>
      </div>

      {/* Tabs */}
      <div className="inline-flex p-1 rounded-2xl bg-surface" style={{ boxShadow: 'var(--shadow-xs)' }}>
        <button
          type="button"
          onClick={() => setTab('services')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            tab === 'services' ? 'bg-brand text-brand-fg' : 'text-fg-muted hover:text-fg'
          }`}
        >
          خدمات ({toPersianDigits(activeBusiness.services.length)})
        </button>
        <button
          type="button"
          onClick={() => setTab('staff')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            tab === 'staff' ? 'bg-brand text-brand-fg' : 'text-fg-muted hover:text-fg'
          }`}
        >
          کارکنان ({toPersianDigits(activeBusiness.staff.length)})
        </button>
      </div>

      {/* SERVICES TAB */}
      {tab === 'services' && (
        <div className="space-y-2.5 animate-fade-in">
          {activeBusiness.services.length === 0 ? (
            <div className="rounded-[24px] bg-surface p-10 text-center space-y-3">
              <p className="text-sm font-bold text-fg">هنوز خدمتی ثبت نشده است</p>
              <button
                type="button"
                onClick={openAddService}
                className="px-4 py-2 rounded-xl bg-brand text-brand-fg text-xs font-bold"
              >
                ثبت اولین خدمت
              </button>
            </div>
          ) : (
            activeBusiness.services.map((srv) => {
              const assignedStaff = activeBusiness.staff.filter((s) =>
                s.serviceIds.includes(srv.id)
              );
              return (
                <div
                  key={srv.id}
                  className={`rounded-2xl bg-surface p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-opacity ${
                    srv.isActive ? '' : 'opacity-60'
                  }`}
                  style={{ boxShadow: 'var(--shadow-xs)' }}
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded-full bg-brand-soft text-brand-ink text-[11px] font-bold">
                        {getSubcategoryLabel(activeBusiness.categoryId, srv.subcategoryId)}
                      </span>
                      {srv.modes.map((m) => (
                        <ModeChip key={m} mode={m} compact />
                      ))}
                      {!srv.isActive && (
                        <span className="px-2 py-0.5 rounded-full bg-surface-soft text-fg-subtle text-[10px] font-bold">
                          غیرفعال
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-fg">{srv.title}</h3>
                    <p className="text-xs text-fg-muted leading-relaxed">{srv.description}</p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-fg-subtle tabular-nums pt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDurationFa(srv.durationMinutes)}
                      </span>
                      <span>بیعانه {toPersianDigits(srv.depositPercent)}٪</span>
                      <span>{toPersianDigits(assignedStaff.length)} کارمند متصل</span>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-line">
                    <p className="text-base font-extrabold text-fg tabular-nums">
                      {formatToman(srv.price)}
                    </p>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateService(activeBusiness.id, srv.id, { isActive: !srv.isActive })
                        }
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors ${
                          srv.isActive
                            ? 'bg-ok-soft text-ok'
                            : 'bg-surface-soft text-fg-muted'
                        }`}
                      >
                        {srv.isActive ? 'فعال' : 'غیرفعال'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditService(srv)}
                        className="p-2 rounded-xl bg-surface-soft hover:bg-surface-tint text-fg"
                        aria-label="ویرایش خدمت"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteSrvTarget(srv)}
                        className="p-2 rounded-xl bg-danger-soft/75 hover:bg-danger-soft text-danger"
                        aria-label="حذف خدمت"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* STAFF TAB */}
      {tab === 'staff' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 animate-fade-in">
          {activeBusiness.staff.length === 0 ? (
            <div className="md:col-span-2 rounded-[24px] bg-surface p-10 text-center space-y-3">
              <p className="text-sm font-bold text-fg">هنوز کارمندی ثبت نشده است</p>
              <button
                type="button"
                onClick={openAddStaff}
                className="px-4 py-2 rounded-xl bg-brand text-brand-fg text-xs font-bold"
              >
                افزودن اولین عضو تیم
              </button>
            </div>
          ) : (
            activeBusiness.staff.map((stf) => {
              const r = getStaffRating(activeBusiness.id, stf.id);
              const writtenCount = reviews.filter((rev) => rev.staffId === stf.id).length;
              const srvNames = activeBusiness.services
                .filter((s) => stf.serviceIds.includes(s.id))
                .map((s) => s.title);

              return (
                <div
                  key={stf.id}
                  className="rounded-2xl bg-surface p-4 sm:p-5 flex flex-col gap-3.5"
                  style={{ boxShadow: 'var(--shadow-xs)' }}
                >
                  <div className="flex items-start gap-3.5">
                    <Avatar name={stf.name} tone={stf.avatarTone} size="lg" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-fg truncate">
                          {stf.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() =>
                            updateStaff(activeBusiness.id, stf.id, {
                              isAvailable: !stf.isAvailable,
                            })
                          }
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                            stf.isAvailable
                              ? 'bg-ok-soft text-ok'
                              : 'bg-surface-soft text-fg-subtle'
                          }`}
                        >
                          {stf.isAvailable ? 'در دسترس' : 'مرخصی'}
                        </button>
                      </div>
                      <p className="text-xs font-medium text-brand-ink truncate mt-0.5">
                        {stf.specialty}
                      </p>
                      <div className="flex items-center gap-3 mt-1.5 text-[11px] text-fg-muted tabular-nums">
                        <span className="inline-flex items-center gap-0.5 font-bold text-fg">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {formatRating(r.rating)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-brand-ink font-semibold">
                          <ThumbsUp className="w-3 h-3" />
                          رضایت {formatPercent(r.satisfaction)}
                        </span>
                        <span>{toPersianDigits(r.reviewCount)} نظر</span>
                      </div>
                    </div>
                  </div>

                  {/* Working hours & assigned services summary */}
                  <div className="rounded-xl bg-surface-soft p-3 space-y-2 text-[11px]">
                    <div className="flex items-center justify-between text-fg-muted tabular-nums">
                      <span>{toPersianDigits(stf.workingDays.length)} روز کاری در هفته</span>
                      <span>
                        {toPersianDigits(stf.startHour)}:۰۰ تا {toPersianDigits(stf.endHour)}:۰۰
                      </span>
                    </div>
                    {srvNames.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {srvNames.map((n) => (
                          <span
                            key={n}
                            className="px-2 py-0.5 rounded-md bg-surface text-fg text-[10px] font-medium truncate max-w-[200px]"
                          >
                            {n}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-warn font-semibold">هیچ خدمتی اختصاص داده نشده</p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 mt-auto">
                    <button
                      type="button"
                      onClick={() => setInspectStaff(stf)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-surface-soft hover:bg-surface-tint text-fg text-xs font-bold transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      نظرات ({toPersianDigits(writtenCount)})
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditStaff(stf)}
                      className="px-3.5 py-2 rounded-xl bg-brand-soft text-brand-ink hover:bg-brand hover:text-brand-fg text-xs font-bold inline-flex items-center gap-1 transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      ویرایش
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteStfTarget(stf)}
                      className="p-2 rounded-xl bg-danger-soft/75 hover:bg-danger-soft text-danger"
                      aria-label="حذف کارمند"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ADD / EDIT SERVICE MODAL */}
      <Modal
        open={srvModalOpen}
        onClose={() => setSrvModalOpen(false)}
        title={editingSrv ? 'ویرایش خدمت' : 'افزودن خدمت جدید'}
        size="md"
      >
        <form onSubmit={saveService} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-fg mb-1">عنوان خدمت</label>
            <input
              type="text"
              value={srvTitle}
              onChange={(e) => setSrvTitle(e.target.value)}
              placeholder="مثلاً: مشاوره تخصصی تغذیه"
              className="aveno-input text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-fg mb-1">زیردسته</label>
            <select
              value={srvSub}
              onChange={(e) => setSrvSub(e.target.value)}
              className="aveno-input text-sm"
            >
              {catDef.subcategories.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-fg mb-1">قیمت (تومان)</label>
              <input
                type="text"
                inputMode="numeric"
                dir="ltr"
                value={srvPrice}
                onChange={(e) => setSrvPrice(e.target.value)}
                className="aveno-input text-sm text-left tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-fg mb-1">مدت (دقیقه)</label>
              <input
                type="text"
                inputMode="numeric"
                dir="ltr"
                value={srvDuration}
                onChange={(e) => setSrvDuration(e.target.value)}
                className="aveno-input text-sm text-left tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-fg mb-1">درصد بیعانه</label>
              <input
                type="text"
                inputMode="numeric"
                dir="ltr"
                value={srvDeposit}
                onChange={(e) => setSrvDeposit(e.target.value)}
                className="aveno-input text-sm text-left tabular-nums"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-bold text-fg mb-1.5">روش‌های ارائه</span>
            <div className="flex flex-wrap gap-1.5">
              {CONSULTATION_MODES.map((m) => {
                const active = srvModes.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      setSrvModes((prev) =>
                        prev.includes(m.id)
                          ? prev.filter((x) => x !== m.id)
                          : [...prev, m.id]
                      )
                    }
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                      active
                        ? 'bg-brand text-brand-fg'
                        : 'bg-surface-soft text-fg-muted hover:bg-surface-tint'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-fg mb-1">توضیح کوتاه</label>
            <textarea
              rows={2}
              value={srvDesc}
              onChange={(e) => setSrvDesc(e.target.value)}
              placeholder="شرح مختصر خدمت برای نمایش به مشتری..."
              className="aveno-input text-sm resize-none"
            />
          </div>

          {srvErr && <p className="text-xs text-danger font-medium">{srvErr}</p>}

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSrvModalOpen(false)}
              className="px-4 py-2.5 rounded-xl bg-surface-soft text-fg text-xs font-bold"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-sm font-bold"
            >
              {editingSrv ? 'ذخیره تغییرات' : 'افزودن خدمت'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ADD / EDIT STAFF MODAL */}
      <Modal
        open={stfModalOpen}
        onClose={() => setStfModalOpen(false)}
        title={editingStf ? 'ویرایش پروفایل کارمند' : 'افزودن عضو جدید تیم'}
        size="md"
      >
        <form onSubmit={saveStaff} className="space-y-3.5">
          <div>
            <span className="block text-xs font-bold text-fg mb-1.5">رنگ آواتار</span>
            <div className="flex flex-wrap gap-2">
              {AVATAR_TONE_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setStfTone(key)}
                  className="w-7 h-7 rounded-full flex items-center justify-center"
                  style={{ background: AVATAR_TONES[key].bg }}
                  aria-label={AVATAR_TONES[key].label}
                >
                  {stfTone === key && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-fg mb-1">نام و نام خانوادگی</label>
              <input
                type="text"
                value={stfName}
                onChange={(e) => setStfName(e.target.value)}
                placeholder="مثلاً: دکتر لیلا رحیمی"
                className="aveno-input text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-fg mb-1">تخصص / سمت</label>
              <input
                type="text"
                value={stfSpecialty}
                onChange={(e) => setStfSpecialty(e.target.value)}
                placeholder="مثلاً: متخصص داخلی"
                className="aveno-input text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-fg mb-1">معرفی کوتاه (اختیاری)</label>
            <textarea
              rows={2}
              value={stfBio}
              onChange={(e) => setStfBio(e.target.value)}
              placeholder="سابقه کاری، مدرک یا رویکرد حرفه‌ای..."
              className="aveno-input text-sm resize-none"
            />
          </div>

          <div>
            <span className="block text-xs font-bold text-fg mb-1.5">خدمات اختصاص‌یافته</span>
            <div className="space-y-1.5 max-h-32 overflow-y-auto">
              {activeBusiness.services.map((srv) => {
                const checked = stfServices.includes(srv.id);
                return (
                  <label
                    key={srv.id}
                    className="flex items-center gap-2.5 rounded-xl bg-surface-soft px-3 py-2 text-xs cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setStfServices((prev) =>
                          prev.includes(srv.id)
                            ? prev.filter((id) => id !== srv.id)
                            : [...prev, srv.id]
                        )
                      }
                      className="accent-brand w-4 h-4"
                    />
                    <span className="font-semibold text-fg truncate">{srv.title}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-bold text-fg mb-1.5">روزهای حضور</span>
            <div className="flex flex-wrap gap-1.5">
              {JALALI_WEEKDAYS.map((day, idx) => {
                const active = stfDays.includes(idx);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() =>
                      setStfDays((prev) =>
                        prev.includes(idx) ? prev.filter((d) => d !== idx) : [...prev, idx]
                      )
                    }
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                      active
                        ? 'bg-brand text-brand-fg'
                        : 'bg-surface-soft text-fg-muted'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-fg mb-1">شروع کار</label>
              <select
                value={stfStart}
                onChange={(e) => setStfStart(Number(e.target.value))}
                className="aveno-input text-xs"
              >
                {[7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((h) => (
                  <option key={h} value={h}>
                    ساعت {toPersianDigits(h)}:۰۰
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-fg mb-1">پایان کار</label>
              <select
                value={stfEnd}
                onChange={(e) => setStfEnd(Number(e.target.value))}
                className="aveno-input text-xs"
              >
                {[12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22].map((h) => (
                  <option key={h} value={h}>
                    ساعت {toPersianDigits(h)}:۰۰
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-fg cursor-pointer">
            <input
              type="checkbox"
              checked={stfAvail}
              onChange={(e) => setStfAvail(e.target.checked)}
              className="accent-brand w-4 h-4"
            />
            در دسترس برای دریافت نوبت آنلاین
          </label>

          {stfErr && <p className="text-xs text-danger font-medium">{stfErr}</p>}

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => setStfModalOpen(false)}
              className="px-4 py-2.5 rounded-xl bg-surface-soft text-fg text-xs font-bold"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-sm font-bold"
            >
              {editingStf ? 'ذخیره تغییرات' : 'افزودن کارمند'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteSrvTarget)}
        onClose={() => setDeleteSrvTarget(null)}
        onConfirm={() => {
          if (deleteSrvTarget) deleteService(activeBusiness.id, deleteSrvTarget.id);
        }}
        title="حذف خدمت"
        description={`آیا از حذف خدمت «${deleteSrvTarget?.title ?? ''}» مطمئن هستید؟`}
        confirmLabel="حذف"
        danger
      />

      <ConfirmDialog
        open={Boolean(deleteStfTarget)}
        onClose={() => setDeleteStfTarget(null)}
        onConfirm={() => {
          if (deleteStfTarget) deleteStaff(activeBusiness.id, deleteStfTarget.id);
        }}
        title="حذف کارمند"
        description={`آیا از حذف «${deleteStfTarget?.name ?? ''}» از لیست کارکنان مطمئن هستید؟`}
        confirmLabel="حذف"
        danger
      />

      <StaffProfileModal
        open={Boolean(inspectStaff)}
        onClose={() => setInspectStaff(null)}
        business={activeBusiness}
        staff={inspectStaff}
        readOnly
      />
    </div>
  );
};
