import React from 'react';

/** KPI tile used on staff dashboards. `dot` is a Tailwind bg-* colour class. */
export const StatTile = ({ label, value, note, dot = 'bg-slate-500' }) => (
  <div className="card-flat flex flex-col gap-1">
    <span className="text-sm font-medium text-ink-muted flex items-start gap-2">
      <span className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1.5 ${dot}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
    <span className="text-3xl font-bold text-ink tabular-nums">{value}</span>
    {note && <span className="text-sm text-ink-muted">{note}</span>}
  </div>
);
