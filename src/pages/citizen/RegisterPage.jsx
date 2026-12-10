import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { GN_DIVISIONS } from '../../data/gnDivisions';
import { CouncilEmblem } from '../../components/common/CouncilEmblem';
import { OtpModal } from '../../components/forms/OtpModal';
import { Field } from '../../components/ui/Field';
import { User, Phone, Mail, MapPin, Lock, Eye, EyeOff, ShieldCheck, ArrowRight, ArrowLeft, Check, Sparkles } from 'lucide-react';

const PasswordToggle = ({ shown, onToggle, t }) => (
  <button
    type="button"
    onClick={onToggle}
    className="btn-icon"
    aria-label={shown ? t('ui.common.hidePassword') : t('ui.common.showPassword')}
    aria-pressed={shown}
  >
    {shown ? <EyeOff className="w-5 h-5" aria-hidden="true" /> : <Eye className="w-5 h-5" aria-hidden="true" />}
  </button>
);

export const RegisterPage = () => {
  const { lang, t } = useLanguage();
  const { registerCitizen } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isOtpOpen, setIsOtpOpen] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    mobileNumber: '',
    email: '',
    gnDivision: '792',
    village: '',
    road: '',
    password: '',
    confirmPassword: '',
    privacyConsent: false
  });
  const [errors, setErrors] = useState({});

  const update = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validateStep = (currentStep) => {
    const errs = {};
    if (currentStep === 1) {
      if (!formData.fullName.trim()) errs.fullName = t('ui.register.errFullName');
      if (!formData.mobileNumber.trim()) errs.mobileNumber = t('ui.register.errMobile');
      else if (!/^(07\d{8})$/.test(formData.mobileNumber.replace(/[\s-]/g, ''))) errs.mobileNumber = t('ui.register.errMobileFormat');
    } else if (currentStep === 2) {
      if (!formData.gnDivision) errs.gnDivision = t('ui.register.errGn');
      if (!formData.village.trim()) errs.village = t('ui.register.errVillage');
      if (!formData.road.trim()) errs.road = t('ui.register.errRoad');
    } else if (currentStep === 3) {
      if (!formData.password) errs.password = t('ui.register.errPassword');
      else if (formData.password.length < 6) errs.password = t('ui.register.errPasswordLength');
      if (formData.password !== formData.confirmPassword) errs.confirmPassword = t('ui.register.errPasswordMatch');
      if (!formData.privacyConsent) errs.privacyConsent = t('ui.register.errConsent');
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleBack = () => setStep((prev) => prev - 1);

  // One submit handler for every step. Pressing Enter on step 1 or 2 now
  // moves to the next step instead of validating step 3 (bug fix).
  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!validateStep(step)) return;
    if (step < 3) {
      setStep(step + 1);
    } else {
      setIsOtpOpen(true);
    }
  };

  const handleOtpVerified = async () => {
    setIsOtpOpen(false);
    await registerCitizen(formData);
    navigate('/citizen/dashboard');
  };

  const fillDemoValues = () => {
    setFormData({
      fullName: 'Kasun Chamara Perera',
      mobileNumber: '0771234567',
      email: 'kasun.perera@example.lk',
      gnDivision: '792',
      village: 'Mathugama Town',
      road: 'Hospital Road',
      password: 'password123',
      confirmPassword: 'password123',
      privacyConsent: true
    });
    setErrors({});
  };

  const steps = [t('auth.step1'), t('auth.step2'), t('auth.step3')];

  return (
    <div className="px-4 py-6 sm:py-12 flex justify-center">
      <div className="w-full max-w-lg bg-white rounded-xl border border-slate-200 shadow-card overflow-hidden">
        <div className="bg-primary px-4 sm:px-6 py-6 text-white text-center on-dark">
          <CouncilEmblem className="w-12 h-12 mx-auto mb-2" />
          <h1 className="text-2xl font-bold text-white">{t('auth.registerTitle')}</h1>
          <p className="text-base text-white/90 mt-1">{t('auth.registerSubtitle')}</p>
          <button
            type="button"
            onClick={fillDemoValues}
            className="mt-4 btn btn-sm bg-white/15 hover:bg-white/25 text-white border border-white/40"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>{t('actions.demoAutoFill')}</span>
          </button>
        </div>

        {/* Progress */}
        <div className="px-4 sm:px-6 pt-6">
          <p className="text-sm text-ink-muted text-center">
            {t('ui.register.stepOf').replace('{n}', step)}
          </p>
          <ol className="flex items-center justify-center gap-2 mt-3">
            {[1, 2, 3].map((s) => (
              <li key={s} className="flex items-center" aria-current={step === s ? 'step' : undefined}>
                <span
                  className={`w-10 h-10 rounded-full text-sm font-semibold flex items-center justify-center ${
                    step > s
                      ? 'bg-primary text-white'
                      : step === s
                      ? 'bg-white text-primary border-2 border-primary ring-4 ring-primary-100'
                      : 'bg-slate-100 text-ink-subtle'
                  }`}
                >
                  {step > s ? <Check className="w-5 h-5" aria-hidden="true" /> : s}
                  <span className="sr-only">{steps[s - 1]}</span>
                </span>
                {s < 3 && <span className={`w-10 sm:w-14 h-1 mx-1.5 rounded-full ${step > s ? 'bg-primary' : 'bg-slate-200'}`} aria-hidden="true" />}
              </li>
            ))}
          </ol>
          <h2 className="text-lg font-semibold text-ink text-center mt-3">{steps[step - 1]}</h2>
        </div>

        <form onSubmit={handleFormSubmit} noValidate className="p-4 sm:p-6 space-y-5">
          {step === 1 && (
            <div className="space-y-5 animate-fadeIn">
              <Field label={t('auth.fullName')} required icon={User} error={errors.fullName}>
                <input
                  type="text"
                  autoComplete="name"
                  value={formData.fullName}
                  onChange={(e) => update('fullName', e.target.value)}
                  placeholder={t('auth.fullNamePlaceholder')}
                  className="input"
                />
              </Field>
              <Field label={t('auth.mobileNumber')} required icon={Phone} error={errors.mobileNumber} hint={t('ui.register.mobileHint')}>
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={formData.mobileNumber}
                  onChange={(e) => update('mobileNumber', e.target.value)}
                  placeholder="0771234567"
                  className="input"
                />
              </Field>
              <Field label={t('auth.emailOptional')} icon={Mail}>
                <input
                  type="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={(e) => update('email', e.target.value)}
                  placeholder={t('auth.emailPlaceholder')}
                  className="input"
                />
              </Field>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5 animate-fadeIn">
              <Field label={t('auth.gnDivision')} required error={errors.gnDivision}>
                <select
                  value={formData.gnDivision}
                  onChange={(e) => {
                    const sel = GN_DIVISIONS.find((g) => g.id === e.target.value);
                    setFormData((prev) => ({
                      ...prev,
                      gnDivision: e.target.value,
                      village: sel ? (lang === 'si' ? sel.villageSi : sel.villageEn).split(',')[0] : prev.village
                    }));
                  }}
                  className="select"
                >
                  {GN_DIVISIONS.map((gn) => (
                    <option key={gn.id} value={gn.id}>{lang === 'si' ? gn.nameSi : gn.nameEn}</option>
                  ))}
                </select>
              </Field>
              <Field label={t('auth.village')} required icon={MapPin} error={errors.village}>
                <input
                  type="text"
                  value={formData.village}
                  onChange={(e) => update('village', e.target.value)}
                  placeholder={t('auth.villagePlaceholder')}
                  className="input"
                />
              </Field>
              <Field label={t('auth.roadStreet')} required error={errors.road}>
                <input
                  type="text"
                  autoComplete="address-line1"
                  value={formData.road}
                  onChange={(e) => update('road', e.target.value)}
                  placeholder={t('auth.roadStreetPlaceholder')}
                  className="input"
                />
              </Field>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5 animate-fadeIn">
              <Field
                label={t('auth.password')}
                required
                icon={Lock}
                error={errors.password}
                hint={t('ui.register.passwordHint')}
                trailing={<PasswordToggle shown={showPassword} onToggle={() => setShowPassword(!showPassword)} t={t} />}
              >
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={(e) => update('password', e.target.value)}
                  className="input"
                />
              </Field>
              <Field
                label={t('auth.confirmPassword')}
                required
                icon={Lock}
                error={errors.confirmPassword}
                trailing={<PasswordToggle shown={showConfirmPassword} onToggle={() => setShowConfirmPassword(!showConfirmPassword)} t={t} />}
              >
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={formData.confirmPassword}
                  onChange={(e) => update('confirmPassword', e.target.value)}
                  className="input"
                />
              </Field>
              <div>
                <label className="flex items-start gap-3 min-h-[44px] text-base text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.privacyConsent}
                    onChange={(e) => update('privacyConsent', e.target.checked)}
                    aria-invalid={errors.privacyConsent ? true : undefined}
                    aria-describedby={errors.privacyConsent ? 'consent-error' : undefined}
                    className="checkbox mt-1"
                  />
                  <span>{t('auth.privacyConsent')}</span>
                </label>
                {errors.privacyConsent && (
                  <p id="consent-error" className="field-error" role="alert">{errors.privacyConsent}</p>
                )}
              </div>
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
            {step > 1 && (
              <button type="button" onClick={handleBack} className="btn-secondary sm:w-1/3">
                <ArrowLeft className="w-5 h-5" aria-hidden="true" />
                <span>{t('actions.back')}</span>
              </button>
            )}
            <button type="submit" className="btn-primary btn-lg flex-1">
              {step < 3 ? (
                <>
                  <span>{t('actions.next')}</span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </>
              ) : (
                <>
                  <span>{t('ui.register.submit')}</span>
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </form>

        <div className="px-4 sm:px-6 py-4 bg-slate-50 border-t border-slate-200 text-center text-base text-ink-muted">
          {t('ui.register.haveAccount')}{' '}
          <Link to="/login" className="link">{t('nav.login')}</Link>
        </div>
      </div>

      <OtpModal isOpen={isOtpOpen} phone={formData.mobileNumber} onVerify={handleOtpVerified} onClose={() => setIsOtpOpen(false)} />
    </div>
  );
};
