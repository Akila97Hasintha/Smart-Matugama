import React, { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { pick } from '../../utils/lookups';

/** Accessible accordion (button + aria-expanded + region). */
export const FaqList = ({ items, defaultOpen = null }) => {
  const { lang } = useLanguage();
  const [openId, setOpenId] = useState(defaultOpen);
  const baseId = useId();

  return (
    <ul className="space-y-3">
      {items.map((faq) => {
        const isOpen = openId === faq.id;
        const buttonId = `${baseId}-${faq.id}-btn`;
        const panelId = `${baseId}-${faq.id}-panel`;
        return (
          <li key={faq.id} className="bg-white rounded-xl border border-slate-200">
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : faq.id)}
                className="w-full min-h-[56px] text-left px-4 sm:px-6 py-4 flex items-start justify-between gap-4 text-base sm:text-lg font-semibold text-ink hover:text-primary rounded-xl"
              >
                <span>{pick(faq, 'q', lang)}</span>
                <ChevronDown
                  className={`w-5 h-5 shrink-0 mt-1 text-ink-muted transition-transform ${isOpen ? 'rotate-180 text-primary' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              className="px-4 sm:px-6 pb-5 text-base text-ink-muted"
            >
              {pick(faq, 'a', lang)}
            </div>
          </li>
        );
      })}
    </ul>
  );
};
