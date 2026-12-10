import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { CouncilEmblem } from '../../components/common/CouncilEmblem';
import { Field } from '../../components/ui/Field';
import { Phone, Lock, Eye, EyeOff, LogIn, Sparkles, UserPlus, ShieldCheck, BarChart3, User, Info } from 'lucide-react';

const DESTINATION = {
  citizen: '/citizen/dashboard',
  officer: '/officer/dashboard',
  chairman: '/chairman/dashboard'
};

export const LoginPage = () => {
  const { t } = useLanguage();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectedFrom = location.state?.from;

  const [mobileNumber, setMobileNumber] = useState('0771234567');
  const [password, setPassword] = useState('password123');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotNotice, setShowForgotNotice] = useState(false);
  const [errors, setErrors] = useState({});

  const handleLogin = (e) => {
    e.preventDefault();
    const errs = {};
    if (!mobileNumber.trim()) errs.mobile = t('ui.login.errMobile');
    if (!password) errs.password = t('ui.login.errPassword');
    setErrors(errs);
    if (Object.keys(errs).length) return;
    login('citizen');
    navigate(DESTINATION.citizen);
  };

  const handleQuickDemoLogin = (role) => {
    login(role);
    navigate(DESTINATION[role]);
  };

  const demoRoles = [
    { role: 'citizen', icon: User, label: t('ui.roles.citizen') },
    { role: 'officer', icon: ShieldCheck, label: t('ui.roles.officer') },
    { role: 'chairman', icon: BarChart3, label: t('ui.roles.chairman') }
  ];

  return (
    <div className="px-4 py-6 sm:py-12 flex justify-center">
      <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-card overflow-hidden">
        <div className="bg-primary px-4 sm:px-6 py-6 text-white text-center">
          <CouncilEmblem className="w-12 h-12 mx-auto mb-2" />
          <h1 className="text-2xl font-bold text-white">{t('auth.loginTitle')}</h1>
          <p className="text-base text-white/90 mt-1">{t('auth.loginSubtitle')}</p>
        </div>

        <div className="p-4 sm:p-6 space-y-6">
          {redirectedFrom && (
            <div className="alert-info" role="status">
              <Info className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{t('ui.login.signInToContinue')}</span>
            </div>
          )}

          <section className="panel space-y-3" aria-labelledby="demo-login-heading">
            <h2 id="demo-login-heading" className="text-base font-semibold text-ink flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" aria-hidden="true" />
              {t('ui.login.quickDemo')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {demoRoles.map(({ role, icon: Icon, label }) => (
                <button key={role} type="button" onClick={() => handleQuickDemoLogin(role)} className="btn-secondary btn-sm">
                  <Icon className="w-5 h-5 text-primary" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </section>

          <form onSubmit={handleLogin} noValidate className="space-y-5">
            <Field label={t('auth.mobileNumber')} icon={Phone} error={errors.mobile} required>
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder="0771234567"
                className="input"
              />
            </Field>

            <Field
              label={t('auth.password')}
              icon={Lock}
              error={errors.password}
              required
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="btn-icon"
                  aria-label={showPassword ? t('ui.common.hidePassword') : t('ui.common.showPassword')}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" aria-hidden="true" /> : <Eye className="w-5 h-5" aria-hidden="true" />}
                </button>
              }
            >
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input"
              />
            </Field>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-3 min-h-[44px] text-base text-ink cursor-pointer">
                <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="checkbox" />
                <span>{t('auth.rememberMe')}</span>
              </label>
              <button type="button" onClick={() => setShowForgotNotice(true)} className="btn-ghost btn-sm -mr-3">
                {t('auth.forgotPassword')}
              </button>
            </div>

            {showForgotNotice && (
              <div className="alert-info" role="status">
                <Info className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{t('ui.login.forgotNotice')}</span>
              </div>
            )}

            <button type="submit" className="btn-primary btn-lg w-full">
              <span>{t('ui.login.submit')}</span>
              <LogIn className="w-5 h-5" aria-hidden="true" />
            </button>

            <Link to="/register" className="btn-secondary w-full">
              <UserPlus className="w-5 h-5 text-primary" aria-hidden="true" />
              <span>{t('auth.createAccount')}</span>
            </Link>
          </form>
        </div>

        <div className="px-4 sm:px-6 py-4 bg-slate-50 border-t border-slate-200 text-center text-base text-ink-muted">
          {t('ui.login.staffPrompt')}{' '}
          <Link to="/officer/login" className="link">{t('ui.login.staffLink')}</Link>
        </div>
      </div>
    </div>
  );
};
