import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useComplaints } from '../../context/ComplaintContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { PageHeader } from '../../components/ui/PageHeader';
import { Field } from '../../components/ui/Field';
import { Modal } from '../../components/ui/Modal';
import { CategoryIcon } from '../../components/ui/CategoryIcon';
import { getCategory, getDepartment, pick } from '../../utils/lookups';
import { formatDateTime } from '../../utils/formatters';
import {
  Search, MapPin, Calendar, Building2, User, Check, Clock, AlertCircle, Star, RotateCcw, CheckCircle2, XCircle
} from 'lucide-react';

const DEMO_ID = 'MPS-2026-000125';

const STEPS = ['received', 'review', 'progress', 'resolved'];

const stepIndexFor = (status) => {
  if (status === 'submitted') return 0;
  if (status === 'in_progress') return 2;
  if (status === 'resolved' || status === 'closed' || status === 'duplicate') return 3;
  return 1; // under_review, verified, assigned, info_required, reopened
};

export const TrackComplaintPage = () => {
  const { lang, t } = useLanguage();
  const { getComplaintById, addFeedback, reopenComplaint, complaints } = useComplaints();
  const [searchParams, setSearchParams] = useSearchParams();

  // Only the ID is kept in state; the complaint itself is always read live from context.
  // (Fixes the bug where the page showed stale data after "Reopen".)
  const [activeId, setActiveId] = useState(searchParams.get('id') || DEMO_ID);
  const [trackingInput, setTrackingInput] = useState(searchParams.get('id') || DEMO_ID);
  const currentComplaint = activeId ? getComplaintById(activeId) : null;

  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');

  const [isReopenOpen, setIsReopenOpen] = useState(false);
  const [reopenReason, setReopenReason] = useState('');
  const [reopenError, setReopenError] = useState('');
  const [reopenDone, setReopenDone] = useState(false);

  useEffect(() => {
    const idParam = searchParams.get('id');
    if (idParam) {
      setActiveId(idParam.trim().toUpperCase());
      setTrackingInput(idParam);
    }
  }, [searchParams]);

  const showComplaint = (id) => {
    const clean = id.trim().toUpperCase();
    if (!clean) return;
    setTrackingInput(clean);
    setActiveId(clean);
    setReopenDone(false);
    setSearchParams({ id: clean });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    showComplaint(trackingInput);
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (currentComplaint) await addFeedback(currentComplaint.id, feedbackRating, feedbackComment);
  };

  const handleReopenSubmit = async (e) => {
    e.preventDefault();
    if (!reopenReason.trim()) {
      setReopenError(t('ui.track.reopenReasonRequired'));
      return;
    }
    await reopenComplaint(currentComplaint.id, reopenReason.trim());
    setIsReopenOpen(false);
    setReopenReason('');
    setReopenError('');
    setReopenDone(true);
  };

  const c = currentComplaint;
  const cat = c ? getCategory(c.category) : null;
  const dept = c ? getDepartment(c.assignedDept) : null;
  const activeStep = c ? stepIndexFor(c.status) : 0;

  return (
    <div className="page-container-narrow space-y-6">
      <PageHeader title={t('tracking.pageTitle')} subtitle={t('tracking.pageSubtitle')} />

      {/* Search */}
      <section className="card space-y-4" aria-label={t('actions.search')}>
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row sm:items-end gap-3">
          <Field label={t('ui.track.referenceLabel')} icon={Search} className="flex-1">
            <input
              type="text"
              value={trackingInput}
              onChange={(e) => setTrackingInput(e.target.value)}
              placeholder={t('tracking.enterTrackingPlaceholder')}
              autoComplete="off"
              spellCheck={false}
              className="input font-mono uppercase"
            />
          </Field>
          <button type="submit" className="btn-primary sm:min-h-[48px]">
            <Search className="w-5 h-5" aria-hidden="true" />
            <span>{t('tracking.trackButton')}</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-ink-muted">{t('tracking.sampleCodesTitle')}</span>
          {complaints.slice(0, 4).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => showComplaint(item.id)}
              aria-pressed={c?.id === item.id}
              className={`min-h-[44px] px-3 rounded-lg font-mono text-sm border transition-colors ${
                c?.id === item.id
                  ? 'bg-primary text-white border-primary'
                  : 'bg-white text-ink border-slate-300 hover:bg-slate-50'
              }`}
            >
              {item.id}
            </button>
          ))}
        </div>
      </section>

      {reopenDone && (
        <div className="alert-info" role="status">
          <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{t('ui.track.reopenSuccess')}</span>
        </div>
      )}

      {/* Result */}
      {c && (
        <div className="space-y-6 animate-fadeIn">
          <section className="card space-y-6" aria-labelledby="complaint-heading">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
              <div className="min-w-0">
                <p className="text-sm text-ink-muted">{t('ui.track.referenceNumber')}</p>
                <p id="complaint-heading" className="font-mono text-2xl sm:text-3xl font-bold text-ink break-all">
                  {c.id}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={c.status} size="lg" />
                <PriorityBadge priority={c.urgency} />
              </div>
            </div>

            <div>
              <h2 className="card-title">{pick(c, 'title', lang)}</h2>
              <p className="text-base text-ink-muted mt-2 whitespace-pre-line">{c.description}</p>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <CategoryIcon categoryId={c.category} size="sm" />
                <div className="min-w-0">
                  <dt className="text-sm text-ink-muted">{t('complaintForm.complaintCategory')}</dt>
                  <dd className="font-semibold text-ink">{pick(cat, 'name', lang)}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-lg bg-primary-50 text-primary flex items-center justify-center shrink-0" aria-hidden="true">
                  <MapPin className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <dt className="text-sm text-ink-muted">{t('tracking.location')}</dt>
                  <dd className="font-semibold text-ink break-words">{c.village}, {c.road}</dd>
                  <dd className="text-sm text-ink-muted break-words">GN {c.gnDivision}{c.landmark ? ` · ${c.landmark}` : ''}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-lg bg-primary-50 text-primary flex items-center justify-center shrink-0" aria-hidden="true">
                  <Calendar className="w-5 h-5" />
                </span>
                <div>
                  <dt className="text-sm text-ink-muted">{t('tracking.submittedOn')}</dt>
                  <dd className="font-semibold text-ink">{formatDateTime(c.submittedAt, lang)}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-lg bg-primary-50 text-primary flex items-center justify-center shrink-0" aria-hidden="true">
                  <Building2 className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <dt className="text-sm text-ink-muted">{t('tracking.assignedDept')}</dt>
                  <dd className="font-semibold text-ink break-words">{pick(dept, 'name', lang)}</dd>
                  <dd className="text-sm text-ink-muted flex items-center gap-1.5">
                    <User className="w-4 h-4" aria-hidden="true" />
                    <span>{t('tracking.officerInCharge')}: {c.assignedOfficer || t('ui.common.notAvailable')}</span>
                  </dd>
                </div>
              </div>
            </dl>

            {c.photos?.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-ink mb-2">{t('ui.track.photos')}</h3>
                <ul className="flex flex-wrap gap-3">
                  {c.photos.map((photo, i) => (
                    <li key={i}>
                      <a
                        href={photo}
                        target="_blank"
                        rel="noreferrer"
                        className="block w-24 h-24 rounded-lg overflow-hidden border border-slate-200 hover:opacity-90"
                      >
                        <img src={photo} alt={`${t('ui.track.photoAlt')} ${i + 1}`} className="w-full h-full object-cover" loading="lazy" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Progress stepper */}
            <div className="pt-2">
              <h3 className="text-sm font-semibold text-ink mb-4">{t('tracking.timelineTitle')}</h3>

              {c.status === 'rejected' ? (
                <div className="alert-error">
                  <XCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">{t('ui.track.rejectedTitle')}</p>
                    <p className="mt-1">{c.verification?.verificationNote || t('ui.track.rejectedBody')}</p>
                  </div>
                </div>
              ) : (
                <>
                  {c.status === 'reopened' && (
                    <div className="alert-warning mb-4">
                      <RotateCcw className="w-5 h-5 shrink-0" aria-hidden="true" />
                      <span>{t('ui.track.reopenedNotice')}</span>
                    </div>
                  )}
                  <div className="relative">
                    <div className="absolute top-4 sm:top-5 left-[12.5%] right-[12.5%] h-1 bg-slate-200 rounded-full" aria-hidden="true">
                      <div
                        className="h-full bg-primary rounded-full transition-all duration-500"
                        style={{ width: `${(activeStep / (STEPS.length - 1)) * 100}%` }}
                      />
                    </div>
                    <ol className="relative grid grid-cols-4 gap-1 text-center">
                      {STEPS.map((key, idx) => {
                        const isDone = idx < activeStep || (idx === activeStep && idx === STEPS.length - 1);
                        const isCurrent = idx === activeStep;
                        return (
                          <li key={key} className="flex flex-col items-center" aria-current={isCurrent ? 'step' : undefined}>
                            <span
                              className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm font-semibold ${
                                isDone
                                  ? 'bg-primary text-white'
                                  : isCurrent
                                  ? 'bg-white text-primary border-2 border-primary ring-4 ring-primary-100'
                                  : 'bg-white border-2 border-slate-300 text-ink-subtle'
                              }`}
                            >
                              {isDone ? <Check className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" /> : idx + 1}
                            </span>
                            <span className={`text-[11px] sm:text-sm mt-2 px-0.5 leading-tight ${idx <= activeStep ? 'font-semibold text-ink' : 'text-ink-muted'}`}>
                              {t(`ui.track.steps.${key}`)}
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                </>
              )}
            </div>
          </section>

          {/* Action log */}
          <section className="card space-y-4" aria-labelledby="log-heading">
            <h2 id="log-heading" className="card-title flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" aria-hidden="true" />
              <span>{t('tracking.fieldNotes')}</span>
            </h2>
            <ol className="relative border-l-2 border-slate-200 ml-2 space-y-6">
              {c.timeline.map((entry, idx) => (
                <li key={idx} className="ml-6 relative">
                  <span className="absolute -left-[33px] top-1 w-4 h-4 rounded-full bg-primary ring-4 ring-white" aria-hidden="true" />
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-x-3">
                    <h3 className="font-semibold text-ink">{lang === 'si' ? entry.titleSi || entry.titleEn : entry.titleEn}</h3>
                    <time className="meta" dateTime={entry.timestamp}>{formatDateTime(entry.timestamp, lang)}</time>
                  </div>
                  <p className="text-sm text-ink-muted mt-0.5">
                    {t('ui.common.by')}: <span className="font-medium text-ink">{entry.actor}</span>
                  </p>
                  {entry.note && <p className="panel text-sm text-ink mt-2">{entry.note}</p>}
                </li>
              ))}
            </ol>
          </section>

          {/* Feedback / reopen */}
          {(c.status === 'resolved' || c.status === 'closed') && (
            <section className="card space-y-4" aria-labelledby="feedback-heading">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div>
                  <h2 id="feedback-heading" className="card-title">{t('tracking.citizenFeedbackTitle')}</h2>
                  <p className="text-sm text-ink-muted mt-1">{t('tracking.feedbackNotice')}</p>
                </div>
                <button type="button" onClick={() => setIsReopenOpen(true)} className="btn-secondary shrink-0">
                  <RotateCcw className="w-5 h-5" aria-hidden="true" />
                  <span>{t('actions.reopen')}</span>
                </button>
              </div>

              {c.feedback ? (
                <div className="alert-info">
                  <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="flex items-center gap-1" aria-label={`${c.feedback.rating} / 5`}>
                      {[1, 2, 3, 4, 5].map((st) => (
                        <Star
                          key={st}
                          aria-hidden="true"
                          className={`w-5 h-5 ${st <= c.feedback.rating ? 'fill-amber-400 text-amber-500' : 'text-slate-300'}`}
                        />
                      ))}
                      <span className="ml-2 font-semibold">{c.feedback.rating} / 5</span>
                    </p>
                    {c.feedback.comment && <p>“{c.feedback.comment}”</p>}
                    <p>{t('ui.track.feedbackThanks')}</p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                  <fieldset>
                    <legend className="field-label">{t('tracking.ratePrompt')}</legend>
                    <div className="flex items-center gap-1" role="radiogroup">
                      {[1, 2, 3, 4, 5].map((st) => (
                        <button
                          key={st}
                          type="button"
                          role="radio"
                          aria-checked={feedbackRating === st}
                          aria-label={t('ui.track.starLabel').replace('{n}', st)}
                          onClick={() => setFeedbackRating(st)}
                          className="btn-icon"
                        >
                          <Star
                            aria-hidden="true"
                            className={`w-7 h-7 ${st <= feedbackRating ? 'fill-amber-400 text-amber-500' : 'text-slate-400'}`}
                          />
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <Field label={t('ui.track.feedbackComment')} optional>
                    <textarea
                      rows={3}
                      value={feedbackComment}
                      onChange={(e) => setFeedbackComment(e.target.value)}
                      placeholder={t('ui.track.feedbackPlaceholder')}
                      className="textarea"
                    />
                  </Field>
                  <button type="submit" className="btn-primary w-full sm:w-auto">
                    {t('tracking.submitFeedback')}
                  </button>
                </form>
              )}
            </section>
          )}
        </div>
      )}

      {/* Not found */}
      {activeId && !c && (
        <section className="card text-center space-y-4 animate-fadeIn" role="status">
          <span className="w-14 h-14 rounded-xl bg-red-50 text-red-700 flex items-center justify-center mx-auto" aria-hidden="true">
            <AlertCircle className="w-7 h-7" />
          </span>
          <h2 className="card-title">{t('ui.track.notFoundTitle')}</h2>
          <p className="text-base text-ink-muted max-w-md mx-auto">{t('tracking.notFound')}</p>
          <button type="button" onClick={() => showComplaint(DEMO_ID)} className="btn-secondary">
            {t('ui.track.tryDemo')} <span className="font-mono">{DEMO_ID}</span>
          </button>
        </section>
      )}

      {/* Reopen dialog */}
      <Modal
        open={isReopenOpen}
        onClose={() => setIsReopenOpen(false)}
        title={t('ui.track.reopenTitle')}
        description={t('ui.track.reopenPrompt')}
        icon={<RotateCcw className="w-6 h-6 text-amber-700" aria-hidden="true" />}
        footer={
          <>
            <button type="button" onClick={() => setIsReopenOpen(false)} className="btn-secondary">
              {t('actions.cancel')}
            </button>
            <button type="submit" form="reopen-form" className="btn-warning">
              {t('ui.track.reopenSubmit')}
            </button>
          </>
        }
      >
        <form id="reopen-form" onSubmit={handleReopenSubmit}>
          <Field label={t('ui.track.reopenReason')} required error={reopenError}>
            <textarea
              rows={4}
              value={reopenReason}
              onChange={(e) => {
                setReopenReason(e.target.value);
                if (reopenError) setReopenError('');
              }}
              placeholder={t('ui.track.reopenPlaceholder')}
              className="textarea"
            />
          </Field>
        </form>
      </Modal>
    </div>
  );
};
