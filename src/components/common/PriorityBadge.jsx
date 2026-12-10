import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

const CONFIGS = {
  low: { en: 'Low', si: 'සාමාන්‍ය', classes: 'bg-slate-100 text-slate-700 border-slate-300' },
  medium: { en: 'Medium', si: 'මධ්‍යම', classes: 'bg-blue-50 text-blue-800 border-blue-200' },
  high: { en: 'High', si: 'ඉහළ', classes: 'bg-amber-50 text-amber-900 border-amber-300' },
  critical: { en: 'Critical', si: 'අතිශය හදිසි', classes: 'bg-red-50 text-red-800 border-red-300 font-semibold' }
};

export const PriorityBadge = ({ priority, size = 'md' }) => {
  const { lang } = useLanguage();
  const current = CONFIGS[priority] || CONFIGS.medium;
  const sizing = size === 'sm' ? 'text-sm px-2 py-0' : 'text-sm px-2 py-0.5';

  return (
    <span className={`inline-flex items-center rounded-md border font-medium whitespace-nowrap ${current.classes} ${sizing}`}>
      {lang === 'si' ? current.si : current.en}
    </span>
  );
};
