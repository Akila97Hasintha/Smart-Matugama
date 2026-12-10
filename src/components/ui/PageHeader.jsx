import React from 'react';

/** Consistent page heading block: optional eyebrow, title, subtitle and actions. */
export const PageHeader = ({ eyebrow, title, subtitle, actions, back, align = 'left' }) => {
  const centered = align === 'center';
  return (
    <header
      className={`flex flex-col gap-4 ${
        centered ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between'
      }`}
    >
      <div className={`min-w-0 ${centered ? 'max-w-2xl' : ''}`}>
        {back && <div className="mb-2">{back}</div>}
        {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
        <h1 className="page-title break-words">{title}</h1>
        {subtitle && <p className="lead mt-2 max-w-2xl">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3 shrink-0">{actions}</div>}
    </header>
  );
};
