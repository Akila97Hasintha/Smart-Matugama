import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { PageHeader } from '../../components/ui/PageHeader';
import { Modal } from '../../components/ui/Modal';
import { Field } from '../../components/ui/Field';
import { pick } from '../../utils/lookups';
import { formatDateTime } from '../../utils/formatters';
import { ShieldCheck, CheckCircle2, XCircle, MapPin, Phone, User, Link2, ArrowLeft, Check, Info } from 'lucide-react';

export const ComplaintVerificationPage = () => {
  const { lang, t } = useLanguage();
  const { user } = useAuth();
  const { complaints, verifyComplaint, markAsDuplicate } = useComplaints();
  const officerName = user?.name || 'Field Officer N. Jayawardena';

  const [selectedComplaintId, setSelectedComplaintId] = useState(complaints[0]?.id || '');
  const [verificationNotes, setVerificationNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectionError, setRejectionError] = useState('');
  const [isRejectMode, setIsRejectMode] = useState(false);
  const [linkTarget, setLinkTarget] = useState(null);
  const [message, setMessage] = useState(null);

  const selected = complaints.find((c) => c.id === selectedComplaintId) || complaints[0];

  const isPending = (c) => !c.verification?.isVerified && !['rejected', 'closed', 'resolved'].includes(c.status);
  const decided = selected && !isPending(selected);

  const similarComplaints = selected
    ? complaints.filter((c) => c.id !== selected.id && c.category === selected.category && c.gnDivision === selected.gnDivision)
    : [];

  const selectComplaint = (id) => {
    setSelectedComplaintId(id);
    setIsRejectMode(false);
    setVerificationNotes('');
    setRejectionReason('');
    setRejectionError('');
    setMessage(null);
  };

  const handleApprove = () => {
    verifyComplaint(selected.id, true, verificationNotes.trim() || t('ui.verify.defaultApproveNote'), officerName);
    setMessage({ type: 'success', text: t('ui.verify.approved').replace('{id}', selected.id) });
    setVerificationNotes('');
  };

  const handleReject = (e) => {
    e.preventDefault();
    if (!rejectionReason.trim()) {
      setRejectionError(t('ui.verify.errReason'));
      return;
    }
    verifyComplaint(selected.id, false, rejectionReason.trim(), officerName);
    setIsRejectMode(false);
    setRejectionReason('');
    setMessage({ type: 'info', text: t('ui.verify.rejectedMsg').replace('{id}', selected.id) });
  };

  const confirmLink = () => {
    markAsDuplicate(selected.id, linkTarget, officerName);
    setMessage({ type: 'info', text: t('ui.verify.linkedMsg').replace('{id}', selected.id).replace('{primary}', linkTarget) });
    setLinkTarget(null);
  };

  const pendingCount = complaints.filter(isPending).length;

  return (
    <div className="page-container space-y-6">
      <PageHeader
        back={
          <Link to="/officer/dashboard" className="btn-ghost btn-sm -ml-3">
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            {t('ui.verify.backToDashboard')}
          </Link>
        }
        title={t('antiSpam.title')}
        subtitle={t('antiSpam.subtitle')}
      />

      <div className="alert-info">
        <ShieldCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-semibold">{t('ui.verify.fairTitle')}</p>
          <p className="mt-0.5">{t('antiSpam.fairNotice')}</p>
        </div>
      </div>

      {/* Mobile: choose from a list box */}
      <div className="lg:hidden card">
        <label htmlFor="v-select" className="field-label">{t('ui.verify.chooseComplaint')}</label>
        <select id="v-select" value={selected?.id || ''} onChange={(e) => selectComplaint(e.target.value)} className="select">
          {complaints.map((c) => (
            <option key={c.id} value={c.id}>
              {c.id} – {isPending(c) ? t('ui.verify.needsVerification') : t('ui.verify.done')}
            </option>
          ))}
        </select>
        <p className="field-hint">{t('ui.verify.queue').replace('{n}', pendingCount)}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Desktop queue */}
        <section className="hidden lg:block lg:col-span-4" aria-labelledby="queue-heading">
          <h2 id="queue-heading" className="text-base font-semibold text-ink mb-3">
            {t('ui.verify.queue').replace('{n}', pendingCount)}
          </h2>
          <ul className="space-y-2 max-h-[720px] overflow-y-auto pr-1">
            {complaints.map((c) => {
              const active = c.id === selected?.id;
              const pending = isPending(c);
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => selectComplaint(c.id)}
                    aria-pressed={active}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-colors ${
                      active ? 'border-primary bg-primary-50' : 'border-slate-200 bg-white hover:border-slate-400'
                    }`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-semibold text-ink">{c.id}</span>
                      <span className={`badge ${pending ? 'bg-amber-50 border-amber-300 text-amber-900' : 'bg-primary-50 border-primary/30 text-primary-800'}`}>
                        {pending ? t('ui.verify.needsVerification') : t('ui.verify.done')}
                      </span>
                    </span>
                    <span className="block text-base font-medium text-ink mt-1 line-clamp-2">{pick(c, 'title', lang)}</span>
                    <span className="block text-sm text-ink-muted mt-0.5">GN {c.gnDivision} · {c.village}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Inspector */}
        {selected && (
          <section className="lg:col-span-8 card space-y-5" aria-labelledby="inspect-heading">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <p className="text-sm text-ink-muted">{t('ui.verify.inspecting')}</p>
                <h2 id="inspect-heading" className="font-mono text-2xl font-bold text-ink break-all">{selected.id}</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <StatusBadge status={selected.status} />
                <PriorityBadge priority={selected.urgency} />
              </div>
            </div>

            {message && (
              <div className={message.type === 'success' ? 'alert-info' : 'alert-warning'} role="status">
                <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{message.text}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="panel space-y-1.5">
                <h3 className="text-sm font-semibold text-ink-muted">{t('antiSpam.otpStatus')}</h3>
                <p className="flex items-center gap-2 font-semibold text-ink"><User className="w-4 h-4 text-ink-muted" aria-hidden="true" />{selected.citizenName}</p>
                <p className="flex items-center gap-2 text-ink"><Phone className="w-4 h-4 text-ink-muted" aria-hidden="true" />{selected.citizenPhone}</p>
                <p className="flex items-center gap-2 text-sm text-primary font-medium"><CheckCircle2 className="w-4 h-4" aria-hidden="true" />{t('antiSpam.otpVerified')}</p>
              </div>
              <div className="panel space-y-1.5">
                <h3 className="text-sm font-semibold text-ink-muted">{t('antiSpam.locationAssessment')}</h3>
                <p className="flex items-start gap-2 font-semibold text-ink"><MapPin className="w-4 h-4 mt-1 text-ink-muted shrink-0" aria-hidden="true" />GN {selected.gnDivision} – {selected.village}</p>
                <p className="text-ink">{selected.road}</p>
                <p className="text-sm text-ink-muted">{t('complaintForm.landmark')}: {selected.landmark}</p>
                <p className="flex items-center gap-2 text-sm text-primary font-medium"><Check className="w-4 h-4" aria-hidden="true" />{t('antiSpam.locationValid')}</p>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="card-title">{pick(selected, 'title', lang)}</h3>
              <p className="text-base text-ink-muted whitespace-pre-line">{selected.description}</p>
              <p className="meta">{t('tracking.submittedOn')}: {formatDateTime(selected.submittedAt, lang)}</p>
            </div>

            {/* Similar complaints */}
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-amber-950 flex items-center gap-2">
                  <Link2 className="w-5 h-5" aria-hidden="true" />
                  {t('antiSpam.similarDetection')}
                </h3>
                <span className="text-sm text-amber-900">{t('ui.verify.matches').replace('{n}', similarComplaints.length)}</span>
              </div>
              {similarComplaints.length === 0 ? (
                <p className="text-sm text-amber-950">{t('antiSpam.noDuplicatesFound')}</p>
              ) : (
                <>
                  <p className="text-sm text-amber-950">{t('antiSpam.similarFound')}</p>
                  <ul className="space-y-2">
                    {similarComplaints.map((sim) => (
                      <li key={sim.id} className="bg-white rounded-lg border border-amber-200 p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-mono text-sm font-semibold text-ink">{sim.id}</p>
                          <p className="text-sm text-ink-muted truncate">{pick(sim, 'title', lang)} · {sim.road}</p>
                        </div>
                        <button type="button" onClick={() => setLinkTarget(sim.id)} disabled={decided} className="btn-secondary btn-sm shrink-0">
                          <Link2 className="w-4 h-4" aria-hidden="true" />
                          {t('ui.verify.linkDuplicate')}
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            <div className="panel flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-ink-muted">{t('antiSpam.spamRiskScore')}</h3>
                <p className="font-semibold text-primary flex items-center gap-2 mt-0.5">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  {t('antiSpam.riskLow')}
                </p>
              </div>
              <p className="text-sm text-ink-muted">{t('ui.verify.riskReason')}</p>
            </div>

            {/* Decision */}
            <div className="pt-4 border-t border-slate-200 space-y-4">
              <h3 className="card-title">{t('antiSpam.officerDecision')}</h3>

              {decided ? (
                <div className="alert-info">
                  <Info className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">{t('ui.verify.decided')}</p>
                    {selected.verification?.verificationNote && <p className="mt-1">{selected.verification.verificationNote}</p>}
                  </div>
                </div>
              ) : !isRejectMode ? (
                <div className="space-y-4">
                  <Field label={t('ui.verify.notesLabel')} optional>
                    <textarea rows={3} value={verificationNotes} onChange={(e) => setVerificationNotes(e.target.value)} placeholder={t('ui.verify.notesPlaceholder')} className="textarea" />
                  </Field>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button type="button" onClick={handleApprove} className="btn-primary flex-1">
                      <Check className="w-5 h-5" aria-hidden="true" />
                      {t('antiSpam.approveComplaint')}
                    </button>
                    <button type="button" onClick={() => setIsRejectMode(true)} className="btn-secondary text-red-700 border-red-300 hover:bg-red-50">
                      <XCircle className="w-5 h-5" aria-hidden="true" />
                      {t('antiSpam.rejectComplaint')}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleReject} noValidate className="rounded-xl border border-red-300 bg-red-50 p-4 space-y-4 animate-fadeIn">
                  <Field label={t('antiSpam.rejectionReason')} required error={rejectionError}>
                    <textarea
                      rows={3}
                      autoFocus
                      value={rejectionReason}
                      onChange={(e) => { setRejectionReason(e.target.value); setRejectionError(''); }}
                      placeholder={t('antiSpam.rejectionPlaceholder')}
                      className="textarea"
                    />
                  </Field>
                  <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
                    <button type="button" onClick={() => setIsRejectMode(false)} className="btn-secondary">{t('actions.cancel')}</button>
                    <button type="submit" className="btn-danger">{t('ui.verify.confirmReject')}</button>
                  </div>
                </form>
              )}
            </div>
          </section>
        )}
      </div>

      <Modal
        open={!!linkTarget}
        onClose={() => setLinkTarget(null)}
        size="sm"
        title={t('ui.verify.linkConfirmTitle')}
        footer={
          <>
            <button type="button" onClick={() => setLinkTarget(null)} className="btn-secondary">{t('actions.cancel')}</button>
            <button type="button" onClick={confirmLink} className="btn-primary">{t('ui.verify.linkDuplicate')}</button>
          </>
        }
      >
        <p className="text-base text-ink-muted">
          {t('ui.verify.linkConfirmBody').replace('{id}', selected?.id || '').replace('{primary}', linkTarget || '')}
        </p>
      </Modal>
    </div>
  );
};
