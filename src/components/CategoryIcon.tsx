import React from 'react';
import {
  Camera,
  Car,
  GraduationCap,
  HeartPulse,
  Scale,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import type { CategoryId } from '../types';

interface CategoryIconProps {
  categoryId: CategoryId;
  className?: string;
  strokeWidth?: number;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  categoryId,
  className = 'w-5 h-5',
  strokeWidth = 1.9,
}) => {
  switch (categoryId) {
    case 'medical':
      return <Stethoscope className={className} strokeWidth={strokeWidth} />;
    case 'auto':
      return <Car className={className} strokeWidth={strokeWidth} />;
    case 'education':
      return <GraduationCap className={className} strokeWidth={strokeWidth} />;
    case 'legal':
      return <Scale className={className} strokeWidth={strokeWidth} />;
    case 'photography':
      return <Camera className={className} strokeWidth={strokeWidth} />;
    case 'fitness':
      return <HeartPulse className={className} strokeWidth={strokeWidth} />;
    default:
      return <Sparkles className={className} strokeWidth={strokeWidth} />;
  }
};
