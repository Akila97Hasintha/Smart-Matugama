import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { defaultDashboardFor } from '../../data/roles';
import { CouncilEmblem } from '../../components/common/CouncilEmblem';
import { Field } from '../../components/ui/Field';
import { Lock, User, Sparkles, ArrowRight, ArrowLeft, Info, Eye, EyeOff, Shield, AlertCircle } from 'lucide-react';

const DEMO_STAFF_ACCOUNTS = [
  {
    key: 'admin',
    email: 'admin@matugama.ps.gov.lk',
    pass: 'admin123',
    labelEn: 'Admin (Staff Access)',
    labelSi: 'පරිපාලක (Admin)'
  },
  {
    key: 'verification_officer',
    email: 'officer.nimal@ps.gov.lk',
    pass: 'officer123',
    labelEn: 'Verification Officer',
    labelSi: 'සත්‍යාපන නිලධාරි'
  },
  {
    key: 'field_officer',
    email: 'works.kamal@ps.gov.lk',
    pass: 'officer123',
    labelEn: 'Field Officer',
    labelSi: 'ක්ෂේත්‍ර නිලධාරි'
  },
  {
    key: 'chairman',
    email: 'chairman@matugama.ps.gov.lk',
    pass: 'chairman123',
    labelEn: 'Chairman',
    labelSi: 'සභාපති'
  }
];

export const OfficerLoginPage = () => {
  const { lang, t } = useLanguage();
  const { loginStaff, backendMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState('admin@matugama.ps.gov.lk');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [errors, setErrors] = useState({});

  const performLogin = async (emailVal, passVal) => {
    try {
      setLoading(true);
      setAuthError('');
      const signedIn = await loginStaff(emailVal, passVal);
      const from = location.state?.from;
      if (from && !from.startsWith('/login') && !from.startsWith('/staff') && !from.startsWith('/officer/login')) {
        navigate(from, { replace: true });
      } else {
        navigate(defaultDashboardFor(signedIn), { replace: true });
      }
    } catch (err) {
      setAuthError(err?.message || 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!identifier.trim()) errs.username = t('ui.officerLogin.errUsername');
    if (!password) errs.password = t('ui.login.errPassword');
    setErrors(errs);
    if (Object.keys(errs).length === 0) {
      performLogin(identifier, password);
    }
  };

  return (
    <div className="px-4 py-6 sm:py-12 flex justify-center">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
        <div className="bg-ink px-4 sm:px-6 py-6 text-white text-center on-dark">
          <CouncilEmblem className="w-12 h-12 mx-auto mb-2" />
          <h1 className="text-2xl font-bold text-white">
            {lang === 'si' ? 'කාර්ය මණ්ඩල හා පරිපාලක පිවිසුම' : 'Council Staff & Admin Portal'}
          </h1>
          <p className="text-sm sm:text-base text-slate-200 mt-1">
            {lang === 'si'
              ? 'මතුගම ප්‍රාදේශීය සභාව · පරිපාලක, සභාපති සහ නිලධාරීන් සඳහා'
              : 'Matugama Pradeshiya Sabha · Role-based access for Admin, Chairman & Officers'}
          </p>
        </div>

        <div className="p-4 sm:p-6 space-y-5">
          {location.state?.from && (
            <div className="alert-info" role="status">
              <Info className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{t('ui.login.signInToContinue')}</span>
            </div>
          )}

          <section className="panel space-y-3" aria-labelledby="officer-demo-heading">
            <div className="flex items-center justify-between gap-2">
              <h2 id="officer-demo-heading" className="text-sm sm:text-base font-semibold text-ink flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                {lang === 'si' ? 'ආදර්ශන කාර්ය මණ්ඩල ගිණුම්' : 'Quick Staff Role Login'}
              </h2>
              <span className="text-xs px-2 py-0.5 rounded-full bg-white border border-slate-200 text-ink-muted">
                {backendMode === 'server' ? 'API Live' : 'Demo Store'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DEMO_STAFF_ACCOUNTS.map((acc) => (
                <button
                  key={acc.key}
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setIdentifier(acc.email);
                    setPassword(acc.pass);
                    performLogin(acc.email, acc.pass);
                  }}
                  className="btn-secondary btn-sm justify-start text-left"
                >
                  <Shield className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  <span className="truncate">{lang === 'si' ? acc.labelSi : acc.labelEn}</span>
                </button>
              ))}
            </div>
          </section>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Field label={t('ui.officerLogin.staffId')} icon={User} required error={errors.username}>
              <input
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => { setIdentifier(e.target.value); setErrors((p) => ({ ...p, username: '' })); setAuthError(''); }}
                placeholder="admin@matugama.ps.gov.lk"
                className="input"
              />
            </Field>
            <Field
              label={t('auth.password')}
              icon={Lock}
              required
              error={errors.password}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="btn-icon"
                  aria-label={showPassword ? t('ui.common.hidePassword') : t('ui.common.showPassword')}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" aria-hidden="true" /> : <Eye className="w-5 h-5" aria-hidden="true" />}
                </button>
              }
            >
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: '' })); setAuthError(''); }}
                className="input"
              />
            </Field>

            {authError && (
              <div className="alert-error" role="alert">
                <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{authError}</span>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn btn-lg w-full bg-ink text-white hover:bg-slate-800">
              <span>{lang === 'si' ? 'කාර්ය මණ්ඩල පුවරුවට පිවිසෙන්න' : 'Sign In to Staff Portal'}</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </form>

          <div className="flex flex-col sm:flex-row sm:justify-between gap-2 pt-2 border-t border-slate-200">
            <Link to="/" className="btn-ghost btn-sm -ml-3 sm:ml-0">
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              {t('ui.common.backToHome')}
            </Link>
            <Link to="/login" className="btn-ghost btn-sm">
              {lang === 'si' ? 'පුරවැසියෙක්ද? OTP මගින් පිවිසෙන්න' : 'Citizen? Sign in with Phone OTP'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
