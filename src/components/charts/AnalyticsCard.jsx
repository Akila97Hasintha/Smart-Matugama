import React, { useId } from 'react';

export const AnalyticsCard = ({ title, subtitle, children, action }) => {
  const headingId = useId();
  return (
    <section className="card h-full space-y-4" aria-labelledby={headingId}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={headingId} className="card-title">{title}</h2>
          {subtitle && <p className="text-sm text-ink-muted mt-0.5">{subtitle}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div>{children}</div>
    </section>
  );
};
