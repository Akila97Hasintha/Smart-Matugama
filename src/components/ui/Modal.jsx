import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Accessible modal dialog: role="dialog", Esc to close, focus trap,
 * focus restore, body scroll lock. Bottom-sheet style on mobile.
 */
export const Modal = ({ open, onClose, title, description, icon, children, footer, size = 'md' }) => {
  const { t } = useLanguage();
  const dialogRef = useRef(null);
  const titleId = useId();
  const descId = useId();
  // Keep the latest onClose without re-running the open/focus effect on every render
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused = document.activeElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';

    const node = dialogRef.current;
    const focusables = node ? node.querySelectorAll(FOCUSABLE) : [];
    // Prefer the first form control, otherwise the first focusable element
    const firstField = node?.querySelector('input, textarea, select');
    (firstField || focusables[0] || node)?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCloseRef.current?.();
        return;
      }
      if (e.key === 'Tab' && node) {
        const items = Array.from(node.querySelectorAll(FOCUSABLE));
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = overflow;
      if (previouslyFocused && previouslyFocused.focus) previouslyFocused.focus();
    };
  }, [open]);

  if (!open) return null;

  const widths = { sm: 'sm:max-w-md', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl' };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
      <div className="absolute inset-0 bg-slate-900/60" aria-hidden="true" onClick={onClose} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={`relative w-full ${widths[size] || widths.md} bg-white rounded-t-2xl sm:rounded-xl shadow-elevated max-h-[92vh] overflow-y-auto animate-fadeIn focus:outline-none`}
      >
        <div className="flex items-start justify-between gap-4 p-4 sm:p-6 border-b border-slate-200">
          <div className="flex items-start gap-3 min-w-0">
            {icon && <div className="shrink-0 mt-0.5">{icon}</div>}
            <div className="min-w-0">
              <h2 id={titleId} className="text-xl font-semibold text-ink break-words">
                {title}
              </h2>
              {description && (
                <p id={descId} className="text-sm text-ink-muted mt-1">
                  {description}
                </p>
              )}
            </div>
          </div>
          <button type="button" onClick={onClose} className="btn-icon -mr-2 -mt-1" aria-label={t('ui.common.close')}>
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-4">{children}</div>

        {footer && (
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 p-4 sm:px-6 sm:pb-6 sm:pt-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
