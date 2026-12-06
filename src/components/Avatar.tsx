import React from 'react';
import { AVATAR_TONES } from '../data/themes';
import { getInitials } from '../utils/persian';

interface AvatarProps {
  name: string;
  tone?: string;
  imageUrl?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  shape?: 'circle' | 'rounded';
  className?: string;
}

const SIZE_MAP = {
  xs: 'w-7 h-7 text-[11px]',
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-xl',
};

export const Avatar: React.FC<AvatarProps> = ({
  name,
  tone = 'sage',
  imageUrl,
  size = 'md',
  shape = 'circle',
  className = '',
}) => {
  const palette = AVATAR_TONES[tone] || AVATAR_TONES.sage;
  const radius = shape === 'circle' ? 'rounded-full' : 'rounded-2xl';

  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={name}
        className={`${SIZE_MAP[size]} ${radius} object-cover shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${SIZE_MAP[size]} ${radius} relative overflow-hidden flex items-center justify-center font-bold shrink-0 select-none ${className}`}
      style={{ background: palette.bg, color: palette.fg }}
      aria-label={name}
    >
      {/* Subtle organic botanical highlight */}
      <span
        className="absolute -top-2 -left-2 w-1/2 h-1/2 rounded-full opacity-20 bg-white pointer-events-none"
        aria-hidden="true"
      />
      <span className="relative z-10 leading-none">{getInitials(name)}</span>
    </div>
  );
};
