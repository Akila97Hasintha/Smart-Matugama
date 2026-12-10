import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useComplaints } from '../../context/ComplaintContext';
import { CATEGORIES, GN_DIVISIONS, DEPARTMENTS } from '../../data/gnDivisions';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PageHeader } from '../../components/ui/PageHeader';
import { AnalyticsCard } from '../../components/charts/AnalyticsCard';
import { StatTile } from "../../components/ui/StatTile";
import { getDepartment, isOverdue, isResolved, averageResolutionDays, pick } from '../../utils/lookups';
import { formatNumber } from '../../utils/formatters';
import {
  BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { AlertTriangle, Download, FileText, CheckCircle2, MapPin, Filter, RotateCcw } from 'lucide-react';

const DAY = 1000 * 3600 * 24;

// Historical monthly intake (sample data – the demo store only holds recent records)
const MONTHLY_SAMPLE = [
  { m: 5, received: 45, resolved: 41 },
  { m: 6, received: 52, resolved: 48 },
  { m: 7, received: 60, resolved: 57 },
  { m: 8, received: 78, resolved: 70 },
  { m: 9, received: 95, resolved: 88 },
  { m: 10, received: 110, resolved: 101 }
];

const CHART = {
  primary: '#006B45',
  emerald: '#10B981',
  amber: '#B45309',
  indigo: '#4F46E5',
  blue: '#2563EB',
  red: '#B91C1C',
  grid: '#E2E8F0',
  axis: '#475569'
};

const inDateRange = (c, range) => {
  const submitted = new Date(c.submittedAt).getTime();
  const now = Date.now();
  if (range === '30d') return now - submitted <= 30 * DAY;
  if (range === 'quarter') return now - submitted <= 90 * DAY;
  if (range === 'year') return new Date(c.submittedAt).getFullYear() === new Date().getFullYear();
  return true;
};

export const ChairmanDashboardPage = () => {
  const { lang, t } = useLanguage();
  const { complaints } = useComplaints();

  const [dateFilter, setDateFilter] = useState('30d');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [gnFilter, setGnFilter] = useState('all');
  const [toastMessage, setToastMessage] = useState('');
  const toastTimer = useRef(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMessage(''), 4000);
  };

  // All metrics and charts are derived from the filtered list (bug fix: filters used to do nothing)
  const filtered = useMemo(
    () =>
      complaints.filter(
        (c) =>
          inDateRange(c, dateFilter) &&
          (categoryFilter === 'all' || c.category === categoryFilter) &&
          (gnFilter === 'all' || c.gnDivision === gnFilter)
      ),
    [complaints, dateFilter, categoryFilter, gnFilter]
  );

  const filtersActive = dateFilter !== '30d' || categoryFilter !== 'all' || gnFilter !== 'all';

  const total = filtered.length;
  const resolved = filtered.filter(isResolved).length;
  const inProgress = filtered.filter((c) => ['in_progress', 'assigned', 'verified'].includes(c.status)).length;
  const underReview = filtered.filter((c) => ['under_review', 'info_required', 'reopened'].includes(c.status)).length;
  const submitted = filtered.filter((c) => c.status === 'submitted').length;
  const rejected = filtered.filter((c) => c.status === 'rejected').length;
  const overdue = filtered.filter((c) => isOverdue(c)).length;
  const avgDays = averageResolutionDays(filtered);
  const resolutionRate = total ? (resolved / total) * 100 : 0;

  const categoryChartData = CATEGORIES.map((cat) => ({
    name: pick(cat, 'short', lang),
    value: filtered.filter((c) => c.category === cat.id).length,
    fill: cat.iconColor || cat.color
  }));

  const gnChartData = GN_DIVISIONS.map((gn) => ({
    name: `GN ${gn.code}`,
    fullName: pick(gn, 'name', lang),
    value: filtered.filter((c) => c.gnDivision === gn.id).length
  }))
    .filter((d) => d.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);

  const deptChartData = DEPARTMENTS.map((dept) => {
    const list = filtered.filter((c) => c.assignedDept === dept.id);
    return {
      name: pick(dept, 'name', lang),
      total: list.length,
      resolved: list.filter(isResolved).length
    };
  }).filter((d) => d.total > 0);

  const monthFmt = new Intl.DateTimeFormat(lang === 'si' ? 'si-LK' : 'en-GB', { month: 'short' });
  const monthlyTrendsData = MONTHLY_SAMPLE.map((row) => ({
    month: monthFmt.format(new Date(2026, row.m, 1)),
    received: row.received,
    resolved: row.resolved
  }));

  const statusPieData = [
    { name: t('statuses.resolved'), value: resolved, color: CHART.emerald },
    { name: t('statuses.in_progress'), value: inProgress, color: CHART.amber },
    { name: t('statuses.under_review'), value: underReview, color: CHART.indigo },
    { name: t('statuses.submitted'), value: submitted, color: CHART.blue },
    { name: t('statuses.rejected'), value: rejected, color: CHART.red }
  ].filter((d) => d.value > 0);

  const alerts = filtered
    .filter((c) => !isResolved(c) && c.status !== 'rejected' && (c.urgency === 'critical' || isOverdue(c) || c.urgency === 'high'))
    .sort((a, b) => (a.urgency === 'critical' ? -1 : 0) - (b.urgency === 'critical' ? -1 : 0))
    .slice(0, 4);

  const resetFilters = () => {
    setDateFilter('30d');
    setCategoryFilter('all');
    setGnFilter('all');
  };

  const axisProps = { stroke: CHART.axis, fontSize: 13, tickLine: false };
  const emptyChart = (
    <div className="h-full flex items-center justify-center text-base text-ink-muted">{t('ui.common.noResults')}</div>
  );

  return (
    <div className="page-container space-y-6">
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-50 sm:max-w-sm bg-ink text-white px-4 py-3 rounded-lg shadow-elevated flex items-start gap-3 text-base animate-fadeIn"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      <PageHeader
        eyebrow={t('ui.chairman.chamber')}
        title={t('chairman.dashboardTitle')}
        subtitle={t('chairman.dashboardSubtitle')}
        actions={
          <>
            <button type="button" onClick={() => showToast(t('chairman.downloadPdfSuccess'))} className="btn-secondary">
              <Download className="w-5 h-5" aria-hidden="true" />
              <span>{t('actions.exportPdf')}</span>
            </button>
            <button type="button" onClick={() => showToast(t('chairman.downloadExcelSuccess'))} className="btn-primary">
              <FileText className="w-5 h-5" aria-hidden="true" />
              <span>{t('actions.exportExcel')}</span>
            </button>
          </>
        }
      />

      {/* Filters */}
      <section className="card" aria-labelledby="filters-heading">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 id="filters-heading" className="text-base font-semibold text-ink flex items-center gap-2">
            <Filter className="w-5 h-5 text-primary" aria-hidden="true" />
            {t('ui.common.filters')}
          </h2>
          {filtersActive && (
            <button type="button" onClick={resetFilters} className="btn-ghost btn-sm">
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              {t('actions.reset')}
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="f-range" className="field-label">{t('chairman.filters.timeRange')}</label>
            <select id="f-range" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="select">
              <option value="30d">{t('chairman.filters.last30Days')}</option>
              <option value="quarter">{t('chairman.filters.lastQuarter')}</option>
              <option value="year">{t('chairman.filters.thisYear')}</option>
            </select>
          </div>
          <div>
            <label htmlFor="f-cat" className="field-label">{t('complaintForm.complaintCategory')}</label>
            <select id="f-cat" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="select">
              <option value="all">{t('chairman.filters.allCategories')}</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{pick(c, 'name', lang)}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="f-gn" className="field-label">{t('auth.gnDivision')}</label>
            <select id="f-gn" value={gnFilter} onChange={(e) => setGnFilter(e.target.value)} className="select">
              <option value="all">{t('chairman.filters.allDivisions')}</option>
              {GN_DIVISIONS.map((g) => (
                <option key={g.id} value={g.id}>{pick(g, 'name', lang)}</option>
              ))}
            </select>
          </div>
        </div>
        <p className="text-sm text-ink-muted mt-4" aria-live="polite">
          {t('ui.chairman.showing').replace('{n}', total)}
        </p>
      </section>

      {/* KPIs */}
      <section aria-label={t('ui.chairman.kpis')} className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        <StatTile label={t('ui.chairman.total')} value={formatNumber(total, lang)} dot="bg-slate-500" />
        <StatTile label={t('officer.inProgress')} value={formatNumber(inProgress, lang)} dot="bg-amber-600" />
        <StatTile
          label={t('statuses.resolved')}
          value={formatNumber(resolved, lang)}
          note={`${formatNumber(resolutionRate, lang, 0)}% ${t('ui.chairman.resolutionRate')}`}
          dot="bg-emerald-500"
        />
        <StatTile label={t('statuses.under_review')} value={formatNumber(underReview, lang)} dot="bg-indigo-600" />
        <StatTile label={t('ui.chairman.overdue')} value={formatNumber(overdue, lang)} note={t('ui.chairman.overdueNote')} dot="bg-red-600" />
        <StatTile
          label={t('chairman.avgResolutionTime')}
          value={avgDays === null ? '—' : `${formatNumber(avgDays, lang, 1)}`}
          note={avgDays === null ? t('ui.chairman.noResolvedYet') : t('chairman.days')}
          dot="bg-primary"
        />
      </section>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <AnalyticsCard
            title={t('chairman.charts.monthlyTrends')}
            subtitle={t('ui.chairman.monthlySub')}
            action={<span className="badge bg-slate-50 border-slate-300 text-ink-muted">{t('ui.common.sampleData')}</span>}
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyTrendsData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} vertical={false} />
                  <XAxis dataKey="month" {...axisProps} />
                  <YAxis {...axisProps} allowDecimals={false} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 13 }} />
                  <Area type="monotone" dataKey="received" name={t('ui.chairman.received')} stroke={CHART.primary} strokeWidth={2} fill={CHART.primary} fillOpacity={0.12} />
                  <Area type="monotone" dataKey="resolved" name={t('ui.chairman.resolvedSeries')} stroke={CHART.emerald} strokeWidth={2} fill={CHART.emerald} fillOpacity={0.12} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </AnalyticsCard>
        </div>

        <div className="lg:col-span-5">
          <AnalyticsCard title={t('chairman.charts.categoryDistribution')} subtitle={t('ui.chairman.categorySub')}>
            <div className="h-72 w-full">
              {total === 0 ? emptyChart : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryChartData} layout="vertical" margin={{ left: 0, right: 16 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} horizontal={false} />
                    <XAxis type="number" {...axisProps} allowDecimals={false} />
                    <YAxis type="category" dataKey="name" {...axisProps} width={96} tickFormatter={(v) => (v.length > 13 ? `${v.slice(0, 12)}…` : v)} />
                    <Tooltip />
                    <Bar dataKey="value" name={t('ui.chairman.complaints')} radius={[0, 6, 6, 0]}>
                      {categoryChartData.map((entry, index) => (
                        <Cell key={index} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </AnalyticsCard>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <AnalyticsCard title={t('chairman.charts.gnDistribution')} subtitle={t('ui.chairman.gnSub')}>
            <div className="h-72 w-full">
              {gnChartData.length === 0 ? emptyChart : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={gnChartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} vertical={false} />
                    <XAxis dataKey="name" {...axisProps} />
                    <YAxis {...axisProps} allowDecimals={false} />
                    <Tooltip labelFormatter={(label, payload) => payload?.[0]?.payload?.fullName || label} />
                    <Bar dataKey="value" name={t('ui.chairman.complaints')} fill={CHART.primary} radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </AnalyticsCard>
        </div>

        <div className="lg:col-span-5">
          <AnalyticsCard title={t('chairman.charts.statusBreakdown')} subtitle={t('ui.chairman.statusSub')}>
            <div className="h-72 w-full">
              {statusPieData.length === 0 ? emptyChart : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusPieData} cx="50%" cy="45%" innerRadius={50} outerRadius={85} paddingAngle={2} dataKey="value">
                      {statusPieData.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 13 }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </AnalyticsCard>
        </div>
      </div>

      {/* Department performance */}
      <AnalyticsCard title={t('chairman.charts.deptPerformance')} subtitle={t('ui.chairman.deptSub')}>
        <div className="h-72 w-full">
          {deptChartData.length === 0 ? emptyChart : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChartData} layout="vertical" margin={{ left: 0, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} horizontal={false} />
                <XAxis type="number" {...axisProps} allowDecimals={false} />
                <YAxis type="category" dataKey="name" {...axisProps} width={118} tickFormatter={(v) => (v.length > 16 ? `${v.slice(0, 15)}…` : v)} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 13 }} />
                <Bar dataKey="total" name={t('ui.chairman.total')} fill={CHART.primary} radius={[0, 4, 4, 0]} />
                <Bar dataKey="resolved" name={t('statuses.resolved')} fill={CHART.emerald} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </AnalyticsCard>

      {/* Alerts */}
      <section className="card space-y-4" aria-labelledby="alerts-heading">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <h2 id="alerts-heading" className="card-title flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-700" aria-hidden="true" />
            {t('chairman.alertsTitle')}
          </h2>
          <span className="badge bg-red-50 border-red-300 text-red-800">{t('ui.chairman.requiresAttention')}: {alerts.length}</span>
        </div>

        {alerts.length === 0 ? (
          <p className="text-base text-ink-muted">{t('ui.chairman.noAlerts')}</p>
        ) : (
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {alerts.map((c) => (
              <li key={c.id} className="panel flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link to={`/track?id=${c.id}`} className="font-mono font-semibold text-ink underline underline-offset-2 hover:text-primary">
                    {c.id}
                  </Link>
                  <div className="flex flex-wrap gap-2">
                    <PriorityBadge priority={c.urgency} size="sm" />
                    <StatusBadge status={c.status} size="sm" />
                  </div>
                </div>
                <h3 className="font-semibold text-ink">{pick(c, 'title', lang)}</h3>
                <p className="text-sm text-ink-muted flex items-start gap-1.5">
                  <MapPin className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{c.village}, {c.road}</span>
                </p>
                <p className="text-sm text-ink-muted">
                  {t('tracking.assignedDept')}: <span className="text-ink">{pick(getDepartment(c.assignedDept), 'name', lang)}</span>
                </p>
                <button
                  type="button"
                  onClick={() => showToast(t('ui.chairman.escalated').replace('{name}', c.assignedOfficer || '—').replace('{id}', c.id))}
                  className="btn-secondary btn-sm self-start"
                >
                  {t('ui.chairman.escalate')}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
