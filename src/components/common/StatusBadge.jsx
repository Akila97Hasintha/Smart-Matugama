import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { getStatus } from '../../utils/lookups';

const SIZES = {
  sm: { pill: 'text-sm px-2 py-0.5', dot: 'w-1.5 h-1.5' },
  md: { pill: 'text-sm px-2.5 py-1', dot: 'w-2 h-2' },
  lg: { pill: 'text-base px-3 py-1', dot: 'w-2.5 h-2.5' },
};

export const StatusBadge = ({ status, size = 'md' }) => {
  const { lang } = useLanguage();
  const config = getStatus(status);
  const label = lang === 'si' ? config.labelSi : config.labelEn;
  const s = SIZES[size] || SIZES.md;

  return (
    <span className={`inline-flex items-center gap-1.5 font-medium rounded-full border whitespace-nowrap ${config.color} ${s.pill}`}>
      <span className={`rounded-full shrink-0 ${config.dotColor} ${s.dot}`} aria-hidden="true"></span>
      <span>{label}</span>
    </span>
  );
};
