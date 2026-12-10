import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatTile } from '../../components/ui/StatTile';
import { Modal } from '../../components/ui/Modal';
import { Field } from '../../components/ui/Field';
import { GN_DIVISIONS, DEPARTMENTS, STATUS_CONFIG } from '../../data/gnDivisions';
import { getCategory, getDepartment, pick, isOverdue, isResolved } from '../../utils/lookups';
import { formatDate } from '../../utils/formatters';
import { ShieldCheck, Search, Eye, Camera, Check, MapPin, Settings2, CheckCircle2, SearchX } from 'lucide-react';

const STATUS_OPTIONS = ['submitted', 'under_review', 'verified', 'assigned', 'in_progress', 'resolved', 'closed', 'info_required', 'duplicate'];
const PRIORITIES = ['critical', 'high', 'medium', 'low'];

export const OfficerDashboardPage = () => {
  const { lang, t } = useLanguage();
  const { user, can } = useAuth();
  const { complaints, updateComplaintStatus, markAsDuplicate } = useComplaints();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [gnFilter, setGnFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  const [activeComplaint, setActiveComplaint] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [assignedDept, setAssignedDept] = useState('');
  const [officerNote, setOfficerNote] = useState('');
  const [evidencePhoto, setEvidencePhoto] = useState('');
  const [duplicatePrimaryId, setDuplicatePrimaryId] = useState('');
  const [duplicateError, setDuplicateError] = useState('');
  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);

  const officerName = user?.name || 'Field Officer N. Jayawardena';

  // Stats
  const totalAssigned = complaints.length;
  const pendingVerification = complaints.filter((c) => !c.verification?.isVerified && c.status !== 'rejected' && !isResolved(c)).length;
  const inProgress = complaints.filter((c) => c.status === 'in_progress').length;
  const resolved = complaints.filter(isResolved).length;
  const overdue = complaints.filter((c) => isOverdue(c)).length;

  const q = searchQuery.trim().toLowerCase();
  const filteredComplaints = complaints.filter((c) => {
    const matchesSearch = !q || [c.id, c.citizenName, c.road, c.titleEn, c.titleSi].some((v) => (v || '').toLowerCase().includes(q));
    return (
      matchesSearch &&
      (statusFilter === 'all' || c.status === statusFilter) &&
      (gnFilter === 'all' || c.gnDivision === gnFilter) &&
      (priorityFilter === 'all' || c.urgency === priorityFilter)
    );
  });

  const statusLabel = (key) => (lang === 'si' ? STATUS_CONFIG[key]?.labelSi : STATUS_CONFIG[key]?.labelEn) || key;

  const openManage = (complaint) => {
    setActiveComplaint(complaint);
    setNewStatus(complaint.status);
    setAssignedDept(complaint.assignedDept);
    setOfficerNote('');
    setEvidencePhoto('');
    setDuplicatePrimaryId('');
    setDuplicateError('');
  };

  const closeManage = () => setActiveComplaint(null);

  const showToast = (msg) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 4000);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!activeComplaint) return;

    try {
      if (newStatus === 'duplicate') {
        const primary = duplicatePrimaryId.trim().toUpperCase();
        if (!primary) return setDuplicateError(t('ui.officer.errDuplicateRequired'));
        if (primary === activeComplaint.id) return setDuplicateError(t('ui.officer.errDuplicateSelf'));
        if (!complaints.some((c) => c.id === primary)) return setDuplicateError(t('ui.officer.errDuplicateNotFound'));
        await markAsDuplicate(activeComplaint.id, primary);
      } else {
        await updateComplaintStatus(
          activeComplaint.id,
          newStatus,
          officerNote.trim() || t('ui.officer.defaultNote'),
          evidencePhoto || null,
          assignedDept
        );
      }
      showToast(t('ui.officer.saved').replace('{id}', activeComplaint.id));
      closeManage();
    } catch (err) {
      showToast(err?.message || 'Could not save update.');
    }
  };

  const ManageButton = ({ complaint }) => (
    <button type="button" onClick={() => openManage(complaint)} className="btn-primary btn-sm">
      <Settings2 className="w-4 h-4" aria-hidden="true" />
      {t('ui.officer.manage')}
    </button>
  );

  const ViewLink = ({ id }) => (
    <Link to={`/track?id=${id}`} className="btn-icon border border-slate-300" aria-label={`${t('ui.officer.view')} ${id}`}>
      <Eye className="w-5 h-5" aria-hidden="true" />
    </Link>
  );

  return (
    <div className="page-container space-y-6">
      {toast && (
        <div role="status" className="fixed bottom-20 md:bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-50 sm:max-w-sm bg-ink text-white px-4 py-3 rounded-lg shadow-elevated flex items-start gap-3 text-base animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}

      <PageHeader
        eyebrow={t('nav.officerPortal')}
        title={t('officer.portalTitle')}
        subtitle={`${officerName} · ${pick(getDepartment(user?.department || 'dept-health'), 'name', lang)}`}
        actions={
          can('complaints.verify') && (
            <Link to="/officer/verification" className="btn-primary w-full sm:w-auto">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              <span>{t('officer.antiSpamHub')}</span>
            </Link>
          )
        }
      />

      <section aria-label={t('ui.chairman.kpis')} className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatTile label={t('officer.assignedComplaints')} value={totalAssigned} note={t('ui.officer.activeRecords')} dot="bg-slate-500" />
        <StatTile label={t('officer.pendingVerification')} value={pendingVerification} note={t('ui.officer.needsInspection')} dot="bg-amber-600" />
        <StatTile label={t('officer.inProgress')} value={inProgress} note={t('ui.officer.crewsDispatched')} dot="bg-blue-600" />
        <StatTile label={t('officer.resolvedToday')} value={resolved} note={t('ui.officer.closedTickets')} dot="bg-emerald-500" />
        <div className="col-span-2 md:col-span-1">
          <StatTile label={t('officer.overdueComplaints')} value={overdue} note={t('ui.chairman.overdueNote')} dot="bg-red-600" />
        </div>
      </section>

      {/* Filters */}
      <section className="card" aria-label={t('ui.common.filters')}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">
          <div className="sm:col-span-2 lg:col-span-4">
            <label htmlFor="o-search" className="field-label">{t('actions.search')}</label>
            <div className="relative">
              <Search className="w-5 h-5 text-ink-subtle absolute left-3.5 top-[14px] pointer-events-none" aria-hidden="true" />
              <input id="o-search" type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={t('ui.officer.searchPlaceholder')} className="input input-with-icon" />
            </div>
          </div>
          <div className="lg:col-span-3">
            <label htmlFor="o-status" className="field-label">{t('officer.tableHeaders.status')}</label>
            <select id="o-status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="select">
              <option value="all">{t('ui.myComplaints.allStatuses')}</option>
              {Object.keys(STATUS_CONFIG).map((key) => (
                <option key={key} value={key}>{statusLabel(key)}</option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-3">
            <label htmlFor="o-gn" className="field-label">{t('officer.tableHeaders.gn')}</label>
            <select id="o-gn" value={gnFilter} onChange={(e) => setGnFilter(e.target.value)} className="select">
              <option value="all">{t('chairman.filters.allDivisions')}</option>
              {GN_DIVISIONS.map((g) => (
                <option key={g.id} value={g.id}>{pick(g, 'name', lang)}</option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-2">
            <label htmlFor="o-priority" className="field-label">{t('officer.tableHeaders.priority')}</label>
            <select id="o-priority" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="select">
              <option value="all">{t('ui.priority.all')}</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>{t(`ui.priority.${p}`)}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <p className="text-sm text-ink-muted" aria-live="polite">{t('ui.myComplaints.results').replace('{n}', filteredComplaints.length)}</p>

      {filteredComplaints.length === 0 ? (
        <div className="card text-center space-y-2">
          <SearchX className="w-10 h-10 text-ink-subtle mx-auto" aria-hidden="true" />
          <h2 className="card-title">{t('ui.common.noResults')}</h2>
          <p className="text-base text-ink-muted">{t('ui.common.tryAdjusting')}</p>
        </div>
      ) : (
        <>
          {/* Mobile & tablet: cards */}
          <ul className="space-y-3 lg:hidden">
            {filteredComplaints.map((c) => (
              <li key={c.id} className="card space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-ink">{c.id}</span>
                  <div className="flex flex-wrap gap-2">
                    <PriorityBadge priority={c.urgency} size="sm" />
                    <StatusBadge status={c.status} size="sm" />
                  </div>
                </div>
                <p className="font-semibold text-ink">{pick(c, 'title', lang)}</p>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  <div>
                    <dt className="text-ink-muted">{t('officer.tableHeaders.citizen')}</dt>
                    <dd className="text-ink">{c.citizenName}</dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">{t('officer.tableHeaders.category')}</dt>
                    <dd className="text-ink">{pick(getCategory(c.category), 'short', lang)}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-ink-muted">{t('officer.tableHeaders.road')}</dt>
                    <dd className="text-ink">GN {c.gnDivision} · {c.road}</dd>
                  </div>
                </dl>
                <div className="flex items-center gap-2 pt-1">
                  <ManageButton complaint={c} />
                  <ViewLink id={c.id} />
                </div>
              </li>
            ))}
          </ul>

          {/* Desktop: table */}
          <div className="hidden lg:block card p-0 sm:p-0 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">{t('officer.assignedComplaints')}</caption>
              <thead className="bg-slate-50 text-ink-muted border-b border-slate-200">
                <tr>
                  <th scope="col" className="py-3 px-4 font-semibold">{t('officer.tableHeaders.id')}</th>
                  <th scope="col" className="py-3 px-4 font-semibold">{t('officer.tableHeaders.citizen')}</th>
                  <th scope="col" className="py-3 px-4 font-semibold">{t('officer.tableHeaders.road')}</th>
                  <th scope="col" className="py-3 px-4 font-semibold">{t('officer.tableHeaders.status')}</th>
                  <th scope="col" className="py-3 px-4 font-semibold text-right">{t('officer.tableHeaders.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredComplaints.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50 align-top">
                    <td className="py-3 px-4">
                      <div className="font-mono font-semibold text-ink whitespace-nowrap">{c.id}</div>
                      <div className="text-ink-muted whitespace-nowrap">{formatDate(c.submittedAt, lang)}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-ink">{c.citizenName}</div>
                      <div className="text-ink-muted whitespace-nowrap">{c.citizenPhone}</div>
                    </td>
                    <td className="py-3 px-4 text-ink">
                      <div className="font-medium">{pick(getCategory(c.category), 'short', lang)}</div>
                      <div className="text-ink-muted">GN {c.gnDivision} · {c.road}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-col items-start gap-1.5">
                        <StatusBadge status={c.status} size="sm" />
                        <PriorityBadge priority={c.urgency} size="sm" />
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <ManageButton complaint={c} />
                        <ViewLink id={c.id} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Manage dialog */}
      <Modal
        open={!!activeComplaint}
        onClose={closeManage}
        size="lg"
        title={`${t('officer.manageModalTitle')} · ${activeComplaint?.id || ''}`}
        footer={
          <>
            <button type="button" onClick={closeManage} className="btn-secondary">{t('actions.cancel')}</button>
            <button type="submit" form="manage-form" className="btn-primary">{t('ui.officer.saveUpdate')}</button>
          </>
        }
      >
        {activeComplaint && (
          <form id="manage-form" onSubmit={handleSave} noValidate className="space-y-5">
            <div className="panel space-y-1">
              <p className="font-semibold text-ink">{pick(activeComplaint, 'title', lang)}</p>
              <p className="text-sm text-ink-muted">{activeComplaint.description}</p>
              <p className="text-sm text-ink-muted flex items-start gap-1.5 pt-1">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{activeComplaint.village}, {activeComplaint.road} · {t('complaintForm.landmark')}: {activeComplaint.landmark}</span>
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field label={t('officer.changeStatus')}>
                <select value={newStatus} onChange={(e) => { setNewStatus(e.target.value); setDuplicateError(''); }} className="select">
                  {STATUS_OPTIONS.map((key) => (
                    <option key={key} value={key}>{statusLabel(key)}</option>
                  ))}
                </select>
              </Field>
              <Field label={t('officer.assignDepartment')}>
                <select value={assignedDept} onChange={(e) => setAssignedDept(e.target.value)} className="select" disabled={newStatus === 'duplicate'}>
                  {DEPARTMENTS.map((d) => (
                    <option key={d.id} value={d.id}>{pick(d, 'name', lang)}</option>
                  ))}
                </select>
              </Field>
            </div>

            {newStatus === 'duplicate' && (
              <Field label={t('ui.officer.duplicateLabel')} required error={duplicateError} hint={t('ui.officer.duplicateHint')}>
                <input
                  type="text"
                  value={duplicatePrimaryId}
                  onChange={(e) => { setDuplicatePrimaryId(e.target.value); setDuplicateError(''); }}
                  placeholder="MPS-2026-000125"
                  className="input font-mono uppercase"
                />
              </Field>
            )}

            {newStatus !== 'duplicate' && (
              <>
                <Field label={t('officer.addInternalNote')} optional>
                  <textarea rows={3} value={officerNote} onChange={(e) => setOfficerNote(e.target.value)} placeholder={t('officer.addNotePlaceholder')} className="textarea" />
                </Field>

                <div>
                  <p className="field-label">{t('officer.uploadEvidence')}</p>
                  <div className="flex flex-wrap items-center gap-3">
                    <button type="button" onClick={() => setEvidencePhoto('https://images.unsplash.com/photo-1584467735871-8e85353a8413?auto=format&fit=crop&w=600&q=80')} className="btn-secondary">
                      <Camera className="w-5 h-5 text-primary" aria-hidden="true" />
                      <span>{t('ui.officer.attachEvidence')}</span>
                    </button>
                    {evidencePhoto && (
                      <span className="text-sm text-primary font-medium flex items-center gap-1.5" role="status">
                        <Check className="w-5 h-5" aria-hidden="true" />
                        {t('ui.officer.evidenceAttached')}
                      </span>
                    )}
                  </div>
                </div>
              </>
            )}
          </form>
        )}
      </Modal>
    </div>
  );
};
