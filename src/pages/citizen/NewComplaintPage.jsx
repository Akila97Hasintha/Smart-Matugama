import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';
import { CATEGORIES, GN_DIVISIONS } from '../../data/gnDivisions';
import { MapPinPicker } from '../../components/forms/MapPinPicker';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { PageHeader } from '../../components/ui/PageHeader';
import { Field } from '../../components/ui/Field';
import { CategoryIcon } from '../../components/ui/CategoryIcon';
import { getCategory, getGnDivision, pick } from '../../utils/lookups';
import { formatDate } from '../../utils/formatters';
import { Check, ArrowRight, ArrowLeft, Camera, Info, CheckCircle2, Copy, Search, LayoutDashboard, Sparkles, AlertCircle } from 'lucide-react';

const SAMPLE_PHOTOS = {
  default: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=600&q=80',
  garbage: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=600&q=80',
  'road-damage': 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=600&q=80',
  'tree-safety': 'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&w=600&q=80'
};

const validCategory = (id) => (CATEGORIES.some((c) => c.id === id) ? id : 'street-light');

export const NewComplaintPage = () => {
  const { lang, t } = useLanguage();
  const { user } = useAuth();
  const { addComplaint } = useComplaints();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const stepHeadingRef = useRef(null);

  const [currentStep, setCurrentStep] = useState(1);
  const [submittedComplaint, setSubmittedComplaint] = useState(null);
  const [copied, setCopied] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    category: validCategory(searchParams.get('category')),
    gnDivision: user?.gnDivision || '792',
    village: user?.village || 'Mathugama Town',
    road: user?.road || 'Hospital Road',
    landmark: '',
    locationCoords: { lat: 6.5218, lng: 80.1147 },
    title: '',
    description: '',
    dateObserved: new Date().toISOString().split('T')[0],
    urgency: 'medium',
    photos: [],
    videos: [],
    isAnonymous: false
  });

  useEffect(() => {
    const catParam = searchParams.get('category');
    if (catParam) setFormData((prev) => ({ ...prev, category: validCategory(catParam) }));
  }, [searchParams]);

  const update = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const goToStep = (step) => {
    setCurrentStep(step);
    setErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Move focus to the new step heading for keyboard & screen reader users
    window.setTimeout(() => stepHeadingRef.current?.focus(), 50);
  };

  const validateStep = (step) => {
    const errs = {};
    if (step === 1 && !formData.category) errs.category = t('ui.complaint.errCategory');
    if (step === 2) {
      if (!formData.gnDivision) errs.gnDivision = t('ui.complaint.errGn');
      if (!formData.village.trim()) errs.village = t('ui.complaint.errVillage');
      if (!formData.road.trim()) errs.road = t('ui.complaint.errRoad');
      if (!formData.landmark.trim()) errs.landmark = t('ui.complaint.errLandmark');
    }
    if (step === 3) {
      if (!formData.title.trim()) errs.title = t('ui.complaint.errTitle');
      if (!formData.description.trim()) errs.description = t('ui.complaint.errDescription');
      else if (formData.description.trim().length < 15) errs.description = t('ui.complaint.errDescriptionShort');
      if (!formData.dateObserved) errs.dateObserved = t('ui.complaint.errDate');
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (currentStep < 4) {
      if (validateStep(currentStep)) goToStep(currentStep + 1);
      return;
    }
    const created = await addComplaint(
      {
        ...formData,
        titleEn: formData.title,
        titleSi: formData.title,
        citizenName: user?.name || 'Kasun Perera',
        citizenPhone: user?.phone || '077 123 4567'
      },
      user
    );
    setSubmittedComplaint(created);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addSamplePhoto = () => {
    const photo = SAMPLE_PHOTOS[formData.category] || SAMPLE_PHOTOS.default;
    setFormData((prev) => ({ ...prev, photos: [...prev.photos, photo] }));
  };

  const copyTrackingId = async () => {
    if (!submittedComplaint?.id) return;
    try {
      await navigator.clipboard.writeText(submittedComplaint.id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const fillSampleComplaint = () => {
    setFormData({
      category: 'street-light',
      gnDivision: '792',
      village: 'Mathugama Town',
      road: 'Hospital Road',
      landmark: 'Near Base Hospital entrance and pharmacy junction',
      locationCoords: { lat: 6.5218, lng: 80.1147 },
      title: lang === 'si' ? 'රෝහල හන්දියේ වීදි ලාම්පුව දැල්වෙන්නේ නැත' : 'Street light fixture broken at hospital road junction',
      description:
        lang === 'si'
          ? 'පසුගිය දින 3 තුළ රෝහල් ප්‍රධාන පිවිසුමේ වීදි ලාම්පුව ක්‍රියා විරහිතව පවතී. රාත්‍රී කාලයේ රෝගීන් හා ගිලන්රථ ගමනාගමනයට දැඩි අපහසුතාවයක් ඇති කරයි.'
          : 'The 60W LED street luminaire has been unlit for the past 3 consecutive nights opposite the Base Hospital entrance, creating road hazard.',
      dateObserved: new Date().toISOString().split('T')[0],
      urgency: 'high',
      photos: [SAMPLE_PHOTOS.default],
      videos: [],
      isAnonymous: false
    });
    setErrors({});
  };

  // ---------- Success screen ----------
  if (submittedComplaint) {
    return (
      <div className="page-container-narrow">
        <section className="card text-center space-y-6 animate-fadeIn" aria-labelledby="success-heading">
          <span className="w-16 h-16 rounded-full bg-primary-50 text-primary flex items-center justify-center mx-auto" aria-hidden="true">
            <CheckCircle2 className="w-10 h-10" />
          </span>
          <div className="space-y-2">
            <h1 id="success-heading" className="page-title">{t('complaintForm.successTitle')}</h1>
            <p className="lead max-w-md mx-auto">{t('complaintForm.successSubtitle')}</p>
          </div>

          <div className="rounded-xl border-2 border-dashed border-primary/40 bg-primary-50 p-4 sm:p-6 max-w-md mx-auto">
            <p className="text-sm font-semibold text-primary-800">{t('complaintForm.yourTrackingId')}</p>
            <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
              <span className="font-mono text-2xl sm:text-3xl font-bold text-primary break-all">{submittedComplaint.id}</span>
              <button type="button" onClick={copyTrackingId} className="btn-icon text-primary" aria-label={t('ui.common.copy')}>
                {copied ? <Check className="w-5 h-5" aria-hidden="true" /> : <Copy className="w-5 h-5" aria-hidden="true" />}
              </button>
            </div>
            <p className="text-sm text-primary-800 min-h-[1.5rem]" aria-live="polite">{copied ? t('ui.common.copied') : ''}</p>
          </div>

          <p className="text-base text-ink-muted max-w-md mx-auto">{t('complaintForm.saveTrackingNote')}</p>

          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <button type="button" onClick={() => navigate(`/track?id=${submittedComplaint.id}`)} className="btn-primary btn-lg">
              <Search className="w-5 h-5" aria-hidden="true" />
              <span>{t('complaintForm.trackNow')}</span>
            </button>
            {user?.role === 'citizen' && (
              <button type="button" onClick={() => navigate('/citizen/dashboard')} className="btn-secondary btn-lg">
                <LayoutDashboard className="w-5 h-5" aria-hidden="true" />
                <span>{t('complaintForm.goToDashboard')}</span>
              </button>
            )}
          </div>
        </section>
      </div>
    );
  }

  const steps = [
    t('complaintForm.step1Title'),
    t('complaintForm.step2Title'),
    t('complaintForm.step3Title'),
    t('complaintForm.step4Title')
  ];
  const stepHeadings = [
    t('ui.complaint.step1Heading'),
    t('ui.complaint.step2Heading'),
    t('ui.complaint.step3Heading'),
    t('complaintForm.reviewTitle')
  ];
  const stepHelp = [
    t('ui.complaint.step1Help'),
    t('ui.complaint.step2Help'),
    t('ui.complaint.step3Help'),
    t('complaintForm.reviewNotice')
  ];
  const selectedCategory = getCategory(formData.category);
  const errorCount = Object.values(errors).filter(Boolean).length;

  const EditLink = ({ step }) => (
    <button type="button" onClick={() => goToStep(step)} className="btn-ghost btn-sm shrink-0">
      {t('actions.edit')}
    </button>
  );

  return (
    <div className="page-container-narrow space-y-6">
      <PageHeader
        title={t('complaintForm.pageTitle')}
        subtitle={t('complaintForm.pageSubtitle')}
        actions={
          <button type="button" onClick={fillSampleComplaint} className="btn-secondary btn-sm">
            <Sparkles className="w-4 h-4 text-primary" aria-hidden="true" />
            <span>{t('ui.complaint.autoFillDemo')}</span>
          </button>
        }
      />

      {/* Progress */}
      <nav aria-label={t('ui.complaint.progress')} className="card">
        <p className="text-sm text-ink-muted sm:hidden">
          {t('ui.complaint.stepOf').replace('{n}', currentStep)}
        </p>
        <p className="font-semibold text-ink sm:hidden">{steps[currentStep - 1]}</p>
        <div className="sm:hidden mt-3 h-2 rounded-full bg-slate-200" aria-hidden="true">
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(currentStep / 4) * 100}%` }} />
        </div>
        <ol className="hidden sm:grid grid-cols-4 gap-2 text-center">
          {steps.map((label, i) => {
            const num = i + 1;
            const done = currentStep > num;
            const active = currentStep === num;
            return (
              <li key={num} className="flex flex-col items-center gap-2" aria-current={active ? 'step' : undefined}>
                <span
                  className={`w-10 h-10 rounded-full text-sm font-semibold flex items-center justify-center ${
                    done ? 'bg-primary text-white' : active ? 'bg-white text-primary border-2 border-primary ring-4 ring-primary-100' : 'bg-slate-100 text-ink-subtle'
                  }`}
                >
                  {done ? <Check className="w-5 h-5" aria-hidden="true" /> : num}
                </span>
                <span className={`text-sm ${active ? 'font-semibold text-primary' : done ? 'text-ink' : 'text-ink-muted'}`}>{label}</span>
              </li>
            );
          })}
        </ol>
      </nav>

      <form onSubmit={handleSubmit} noValidate className="card space-y-6">
        <div>
          <h2 ref={stepHeadingRef} tabIndex={-1} className="text-xl font-semibold text-ink focus:outline-none">
            {stepHeadings[currentStep - 1]}
          </h2>
          <p className="text-base text-ink-muted mt-1">{stepHelp[currentStep - 1]}</p>
        </div>

        {errorCount > 0 && (
          <div className="alert-error" role="alert">
            <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>{t('ui.complaint.errorSummary')}</span>
          </div>
        )}

        {/* STEP 1 – category */}
        {currentStep === 1 && (
          <fieldset className="animate-fadeIn">
            <legend className="sr-only">{t('complaintForm.complaintCategory')}</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CATEGORIES.map((cat) => {
                const isSelected = formData.category === cat.id;
                return (
                  <label
                    key={cat.id}
                    className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-primary/30 ${
                      isSelected ? 'border-primary bg-primary-50' : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="category"
                      value={cat.id}
                      checked={isSelected}
                      onChange={() => update('category', cat.id)}
                      className="sr-only"
                    />
                    <CategoryIcon categoryId={cat.id} size="sm" />
                    <span className="flex-1 min-w-0">
                      <span className="flex items-start justify-between gap-2">
                        <span className="font-semibold text-ink">{pick(cat, 'name', lang)}</span>
                        {isSelected && <CheckCircle2 className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />}
                      </span>
                      <span className="block text-sm text-ink-muted mt-1">{pick(cat, 'desc', lang)}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}

        {/* STEP 2 – location */}
        {currentStep === 2 && (
          <div className="space-y-5 animate-fadeIn">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field label={t('auth.gnDivision')} required error={errors.gnDivision}>
                <select value={formData.gnDivision} onChange={(e) => update('gnDivision', e.target.value)} className="select">
                  {GN_DIVISIONS.map((gn) => (
                    <option key={gn.id} value={gn.id}>{pick(gn, 'name', lang)}</option>
                  ))}
                </select>
              </Field>
              <Field label={t('auth.village')} required error={errors.village}>
                <input type="text" value={formData.village} onChange={(e) => update('village', e.target.value)} placeholder={t('auth.villagePlaceholder')} className="input" />
              </Field>
              <Field label={t('auth.roadStreet')} required error={errors.road}>
                <input type="text" value={formData.road} onChange={(e) => update('road', e.target.value)} placeholder={t('auth.roadStreetPlaceholder')} className="input" />
              </Field>
              <Field label={t('complaintForm.landmark')} required error={errors.landmark}>
                <input type="text" value={formData.landmark} onChange={(e) => update('landmark', e.target.value)} placeholder={t('complaintForm.landmarkPlaceholder')} className="input" />
              </Field>
            </div>
            <MapPinPicker coords={formData.locationCoords} onChange={(coords) => update('locationCoords', coords)} landmark={formData.landmark} />
          </div>
        )}

        {/* STEP 3 – details */}
        {currentStep === 3 && (
          <div className="space-y-5 animate-fadeIn">
            <Field label={t('complaintForm.complaintTitle')} required error={errors.title}>
              <input type="text" value={formData.title} onChange={(e) => update('title', e.target.value)} placeholder={t('complaintForm.complaintTitlePlaceholder')} className="input" />
            </Field>

            <Field
              label={t('complaintForm.description')}
              required
              error={errors.description}
              hint={t('ui.complaint.descHint')}
              labelAside={<span className="text-sm text-ink-muted font-mono" aria-live="polite">{formData.description.length} / 500</span>}
            >
              <textarea rows={5} maxLength={500} value={formData.description} onChange={(e) => update('description', e.target.value)} placeholder={t('complaintForm.descriptionPlaceholder')} className="textarea" />
            </Field>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field label={t('complaintForm.dateObserved')} required error={errors.dateObserved}>
                <input type="date" value={formData.dateObserved} max={new Date().toISOString().split('T')[0]} onChange={(e) => update('dateObserved', e.target.value)} className="input" />
              </Field>
              <Field label={t('complaintForm.urgencyLevel')}>
                <select value={formData.urgency} onChange={(e) => update('urgency', e.target.value)} className="select">
                  <option value="low">{t('complaintForm.urgencyLow')}</option>
                  <option value="medium">{t('complaintForm.urgencyMedium')}</option>
                  <option value="high">{t('complaintForm.urgencyHigh')}</option>
                  <option value="critical">{t('complaintForm.urgencyCritical')}</option>
                </select>
              </Field>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-semibold text-ink">{t('complaintForm.uploadPhotos')}</h3>
              <div className="alert-info">
                <Info className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{t('complaintForm.uploadNotice')}</span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" onClick={addSamplePhoto} className="btn-secondary">
                  <Camera className="w-5 h-5 text-primary" aria-hidden="true" />
                  <span>{t('ui.complaint.addPhoto')}</span>
                </button>
                <span className="text-sm text-ink-muted" aria-live="polite">
                  {formData.photos.length > 0 ? t('ui.complaint.photosAttached').replace('{n}', formData.photos.length) : t('ui.complaint.noPhotos')}
                </span>
              </div>
              {formData.photos.length > 0 && (
                <ul className="flex flex-wrap gap-4">
                  {formData.photos.map((photoUrl, idx) => (
                    <li key={idx} className="flex flex-col items-center gap-1">
                      <img src={photoUrl} alt={`${t('ui.track.photoAlt')} ${idx + 1}`} className="w-24 h-24 rounded-lg object-cover border border-slate-200" />
                      <button
                        type="button"
                        onClick={() => setFormData((prev) => ({ ...prev, photos: prev.photos.filter((_, i) => i !== idx) }))}
                        className="btn-ghost btn-sm text-red-700 hover:bg-red-50"
                        aria-label={`${t('ui.common.remove')} – ${t('ui.track.photoAlt')} ${idx + 1}`}
                      >
                        {t('ui.common.remove')}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* STEP 4 – review */}
        {currentStep === 4 && (
          <dl className="divide-y divide-slate-200 rounded-xl border border-slate-200 animate-fadeIn">
            <div className="flex items-start justify-between gap-3 p-4">
              <div className="flex items-start gap-3 min-w-0">
                <CategoryIcon categoryId={formData.category} size="sm" />
                <div>
                  <dt className="text-sm text-ink-muted">{t('complaintForm.complaintCategory')}</dt>
                  <dd className="font-semibold text-ink">{pick(selectedCategory, 'name', lang)}</dd>
                </div>
              </div>
              <EditLink step={1} />
            </div>
            <div className="flex items-start justify-between gap-3 p-4">
              <div className="min-w-0">
                <dt className="text-sm text-ink-muted">{t('complaintForm.locationSection')}</dt>
                <dd className="font-semibold text-ink break-words">{formData.village}, {formData.road}</dd>
                <dd className="text-sm text-ink-muted break-words">
                  {pick(getGnDivision(formData.gnDivision), 'name', lang)} · {t('complaintForm.landmark')}: {formData.landmark}
                </dd>
              </div>
              <EditLink step={2} />
            </div>
            <div className="flex items-start justify-between gap-3 p-4">
              <div className="min-w-0 space-y-1">
                <dt className="text-sm text-ink-muted">{t('complaintForm.complaintTitle')}</dt>
                <dd className="font-semibold text-ink break-words">{formData.title}</dd>
                <dd className="text-base text-ink-muted whitespace-pre-line break-words">{formData.description}</dd>
                <dd className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-muted pt-1">
                  <span>{t('complaintForm.dateObserved')}: {formatDate(formData.dateObserved, lang)}</span>
                  <span className="flex items-center gap-2">{t('complaintForm.urgencyLevel')}: <PriorityBadge priority={formData.urgency} size="sm" /></span>
                  <span>{t('ui.complaint.photosAttached').replace('{n}', formData.photos.length)}</span>
                </dd>
              </div>
              <EditLink step={3} />
            </div>
            <div className="p-4">
              <dt className="text-sm text-ink-muted">{t('ui.complaint.citizenContact')}</dt>
              <dd className="text-base text-ink">{user?.name || 'Kasun Perera'} ({user?.phone || '077 123 4567'})</dd>
            </div>
          </dl>
        )}

        <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 pt-2 border-t border-slate-200">
          {currentStep > 1 ? (
            <button type="button" onClick={() => goToStep(currentStep - 1)} className="btn-secondary">
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              <span>{t('actions.back')}</span>
            </button>
          ) : (
            <span className="hidden sm:block" />
          )}
          <button type="submit" className="btn-primary btn-lg">
            {currentStep < 4 ? (
              <>
                <span>{t('actions.next')}</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </>
            ) : (
              <>
                <span>{t('actions.submit')}</span>
                <Check className="w-5 h-5" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
