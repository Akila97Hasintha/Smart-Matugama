import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { CategoryIcon } from '../ui/CategoryIcon';
import { pick } from '../../utils/lookups';
import { ArrowRight } from 'lucide-react';

/**
 * Category tile. Renders a real link (or a button when `onSelect` is given)
 * so it works with keyboard and screen readers.
 */
export const CategoryCard = ({ category, onSelect, compact = false }) => {
  const { lang, t } = useLanguage();
  const to = `/complaint/new?category=${category.id}`;
  const Wrapper = onSelect ? 'button' : Link;
  const wrapperProps = onSelect ? { type: 'button', onClick: () => onSelect(category.id) } : { to };

  if (compact) {
    const primaryLabel = lang === 'si' 
      ? (category.shortSi || category.nameSi) 
      : (category.shortEn || category.nameEn);
    const secondaryLabel = lang === 'si'
      ? (category.shortEn === 'Other Services' ? 'Other' : category.shortEn)
      : (category.shortSi || category.nameSi);

    return (
      <Wrapper
        {...wrapperProps}
        className="flex flex-col items-center justify-center p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white hover:bg-emerald-50/50 border border-slate-200 hover:border-primary/50 shadow-xs hover:shadow-md transition-all text-center group min-h-[105px] sm:min-h-[118px]"
      >
        <CategoryIcon categoryId={category.id} size="md" className="mb-2 transition-transform duration-200 group-hover:scale-110" />
        <span className="text-xs sm:text-sm font-bold text-ink group-hover:text-primary transition-colors leading-tight">
          {primaryLabel}
        </span>
        <span className="text-[11px] sm:text-xs text-ink-muted mt-0.5 leading-tight">
          {secondaryLabel}
        </span>
      </Wrapper>
    );
  }

  return (
    <Wrapper {...wrapperProps} className="card-interactive flex flex-col h-full group">
      <CategoryIcon categoryId={category.id} size="md" />
      <h3 className="card-title mt-4 group-hover:text-primary">{pick(category, 'name', lang)}</h3>
      <p className="text-base text-ink-muted mt-1 flex-1">{pick(category, 'desc', lang)}</p>
      <span className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-base font-semibold text-primary">
        {t('ui.home.reportIssue')}
        <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </span>
    </Wrapper>
  );
};
