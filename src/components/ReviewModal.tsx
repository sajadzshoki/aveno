import React, { useState } from 'react';
import { ShieldCheck, Star } from 'lucide-react';
import type { Booking } from '../types';
import { REVIEW_TAGS } from '../data/categories';
import { useApp } from '../store/AppContext';
import { toPersianDigits } from '../utils/persian';
import { Modal } from './Modal';

interface ReviewModalProps {
  booking: Booking | null;
  onClose: () => void;
}

const StarRow: React.FC<{
  label: string;
  value: number;
  onChange: (v: number) => void;
}> = ({ label, value, onChange }) => {
  const labels = ['', 'ضعیف', 'متوسط', 'خوب', 'خیلی خوب', 'عالی'];
  return (
    <div className="rounded-2xl bg-surface-soft p-3.5 flex items-center justify-between gap-3">
      <div>
        <p className="text-xs font-bold text-fg">{label}</p>
        <p className="text-[11px] text-brand-ink mt-0.5">
          {toPersianDigits(value)} از ۵ — {labels[value]}
        </p>
      </div>
      <div className="flex items-center gap-1" dir="ltr">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="p-1 rounded-lg hover:scale-110 transition-transform"
            aria-label={`${star} ستاره`}
          >
            <Star
              className={`w-6 h-6 transition-colors ${
                star <= value
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-fg-subtle/30'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
};

export const ReviewModal: React.FC<ReviewModalProps> = ({ booking, onClose }) => {
  const { submitReview, customerAccount } = useApp();
  const [rating, setRating] = useState(5);
  const [staffRating, setStaffRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>(['خوش‌برخورد', 'وقت‌شناس']);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  if (!booking) return null;

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim().length < 6) {
      setError('لطفاً حداقل یک جمله کوتاه درباره تجربه خود بنویسید.');
      return;
    }
    submitReview({
      bookingId: booking.id,
      rating,
      staffRating,
      comment,
      tags: selectedTags,
    });
    setComment('');
    setError('');
    onClose();
  };

  return (
    <Modal
      open={Boolean(booking)}
      onClose={onClose}
      size="md"
      title="ثبت نظر و امتیاز"
      subtitle={`${booking.businessName} — ${booking.serviceTitle}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <StarRow label={`امتیاز کلی به ${booking.businessName}`} value={rating} onChange={setRating} />
        <StarRow label={`امتیاز به ${booking.staffName}`} value={staffRating} onChange={setStaffRating} />

        <div>
          <p className="text-xs font-bold text-fg mb-2">نقاط قوت (اختیاری)</p>
          <div className="flex flex-wrap gap-1.5">
            {REVIEW_TAGS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    active
                      ? 'bg-brand text-brand-fg'
                      : 'bg-surface-soft text-fg-muted hover:bg-surface-tint'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-fg mb-1.5" htmlFor="review-comment">
            تجربه شما از این نوبت
          </label>
          <textarea
            id="review-comment"
            rows={3}
            value={comment}
            onChange={(e) => {
              setComment(e.target.value);
              if (error) setError('');
            }}
            placeholder="مثلاً: برخورد بسیار خوب بود، سر ساعت ویزیت شدم و توضیحات کامل بود..."
            className="aveno-input resize-none"
          />
          {error && <p className="text-xs text-danger mt-1 font-medium">{error}</p>}
        </div>

        <div className="flex items-center gap-2 text-[11px] text-fg-subtle bg-surface-soft rounded-xl px-3 py-2">
          <ShieldCheck className="w-4 h-4 text-brand shrink-0" />
          <span>
            نظر شما با نام عمومی <strong className="text-fg">{customerAccount.publicName}</strong> ثبت می‌شود و اسم خودمونی شما نمایش داده نمی‌شود.
          </span>
        </div>

        <div className="flex items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-surface-soft text-fg text-sm font-semibold hover:bg-surface-tint"
          >
            انصراف
          </button>
          <button
            type="submit"
            className="flex-1 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-sm font-bold transition-colors"
          >
            ثبت نظر
          </button>
        </div>
      </form>
    </Modal>
  );
};
