import React, { useId } from 'react';
import { AlertCircle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

/**
 * Form field wrapper: associates <label>, hint and error with the control
 * (htmlFor / aria-describedby / aria-invalid) and renders an optional
 * leading icon. Pass exactly one form control as the child.
 */
export const Field = ({
  label,
  hint,
  error,
  required = false,
  optional = false,
  icon: Icon,
  trailing,
  id,
  labelAside,
  className = '',
  children,
}) => {
  const { t } = useLanguage();
  const autoId = useId();
  const fieldId = id || `f${autoId.replace(/:/g, '')}`;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  const child = React.Children.only(children);
  const control = React.cloneElement(child, {
    id: fieldId,
    'aria-describedby': describedBy,
    'aria-invalid': error ? true : undefined,
    // aria-required (not native `required`) so our translated error messages are
    // always shown instead of the browser's own validation bubble.
    'aria-required': required || undefined,
    className: `${child.props.className || ''} ${Icon ? 'input-with-icon' : ''} ${trailing ? 'pr-12' : ''}`.trim(),
  });

  return (
    <div className={className}>
      <div className="flex items-end justify-between gap-3">
        <label htmlFor={fieldId} className="field-label">
          {label}
          {required && (
            <span className="text-red-700 ml-0.5" aria-hidden="true">
              *
            </span>
          )}
          {optional && <span className="font-normal text-ink-muted ml-1">({t('ui.common.optional')})</span>}
        </label>
        {labelAside && <div className="mb-1.5">{labelAside}</div>}
      </div>

      {Icon || trailing ? (
        <div className="relative">
          {Icon && (
            <Icon
              className="w-5 h-5 text-ink-subtle absolute left-3.5 top-[14px] pointer-events-none"
              aria-hidden="true"
            />
          )}
          {control}
          {trailing && <div className="absolute right-0.5 top-0.5">{trailing}</div>}
        </div>
      ) : (
        control
      )}

      {hint && (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="field-error" role="alert">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
};
