import React from 'react';
import { Lightbulb, Trash2, Construction, Droplets, Trees, MoreHorizontal } from 'lucide-react';
import { getCategory } from '../../utils/lookups';

const RoadIcon = ({ className, style }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    style={style}
  >
    <path d="M4 19L8.5 5h7L20 19" />
    <line x1="12" y1="8" x2="12" y2="10" />
    <line x1="12" y1="14" x2="12" y2="16" />
  </svg>
);

const ICONS = { Lightbulb, Trash2, Construction, Droplets, Trees, MoreHorizontal };

const SIZES = {
  sm: { box: 'w-10 h-10 rounded-lg', icon: 'w-5 h-5' },
  md: { box: 'w-12 h-12 rounded-xl', icon: 'w-6 h-6' },
  lg: { box: 'w-14 h-14 rounded-2xl', icon: 'w-7 h-7' },
};

/** Single source of truth for category icons (replaces emoji icons). */
export const CategoryIcon = ({ categoryId, size = 'md', className = '' }) => {
  const cat = getCategory(categoryId);
  const Icon = categoryId === 'road-damage' ? RoadIcon : (ICONS[cat.icon] || MoreHorizontal);
  const s = SIZES[size] || SIZES.md;
  return (
    <span
      className={`${s.box} inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ backgroundColor: cat.bgColor }}
      aria-hidden="true"
    >
      <Icon className={s.icon} style={{ color: cat.iconColor || cat.color }} />
    </span>
  );
};
