import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { CouncilEmblem } from '../../components/common/CouncilEmblem';
import { Field } from '../../components/ui/Field';
import { Lock, User, Sparkles, ArrowRight, ArrowLeft, Info } from 'lucide-react';

export const OfficerLoginPage = () => {
  const { t } = useLanguage();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState('officer.nimal@ps.gov.lk');
  const [password, setPassword] = useState('officer123');
  const [errors, setErrors] = useState({});

  const signIn = () => {
    login('officer');
    navigate('/officer/dashboard');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!username.trim()) errs.username = t('ui.officerLogin.errUsername');
    if (!password) errs.password = t('ui.login.errPassword');
    setErrors(errs);
    if (Object.keys(errs).length === 0) signIn();
  };

  return (
    <div className="px-4 py-6 sm:py-12 flex justify-center">
      <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-card overflow-hidden">
        <div className="bg-ink px-4 sm:px-6 py-6 text-white text-center on-dark">
          <CouncilEmblem className="w-12 h-12 mx-auto mb-2" />
          <h1 className="text-2xl font-bold text-white">{t('ui.officerLogin.title')}</h1>
          <p className="text-base text-slate-200 mt-1">{t('ui.officerLogin.subtitle')}</p>
        </div>

        <div className="p-4 sm:p-6 space-y-6">
          {location.state?.from && (
            <div className="alert-info" role="status">
              <Info className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{t('ui.login.signInToContinue')}</span>
            </div>
          )}

          <section className="panel space-y-3" aria-labelledby="officer-demo-heading">
            <h2 id="officer-demo-heading" className="text-base font-semibold text-ink flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" aria-hidden="true" />
              {t('ui.officerLogin.demoHeading')}
            </h2>
            <p className="text-sm text-ink-muted">{t('ui.officerLogin.demoName')}</p>
            <button type="button" onClick={signIn} className="btn-primary w-full">
              {t('ui.officerLogin.oneClick')}
            </button>
          </section>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <Field label={t('ui.officerLogin.staffId')} icon={User} required error={errors.username}>
              <input type="text" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} className="input" />
            </Field>
            <Field label={t('auth.password')} icon={Lock} required error={errors.password}>
              <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" />
            </Field>
            <button type="submit" className="btn btn-lg w-full bg-ink text-white hover:bg-slate-800">
              <span>{t('ui.officerLogin.submit')}</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </form>

          <div className="flex flex-col sm:flex-row sm:justify-between gap-2">
            <Link to="/" className="btn-ghost btn-sm -ml-3">
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              {t('ui.common.backToHome')}
            </Link>
            <Link to="/login" className="btn-ghost btn-sm">{t('ui.officerLogin.citizenLink')}</Link>
          </div>
        </div>
      </div>
    </div>
  );
};
