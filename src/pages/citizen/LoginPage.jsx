import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { GN_DIVISIONS } from '../../data/gnDivisions';
import { CouncilEmblem } from '../../components/common/CouncilEmblem';
import { Field } from '../../components/ui/Field';
import { pick } from '../../utils/lookups';
import { isValidSriLankanMobile } from '../../services/localBackend';
import {
  Phone, ShieldCheck, ArrowRight, ArrowLeft, Sparkles, UserPlus, Info, RefreshCw, User, MapPin, AlertCircle
} from 'lucide-react';

const EMPTY_DIGITS = ['', '', '', '', '', ''];

export const LoginPage = () => {
  const { lang, t } = useLanguage();
  const { requestCitizenOtp, verifyCitizenOtp, switchRole, backendMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectedFrom = location.state?.from;

  const [step, setStep] = useState('phone'); // 'phone' | 'otp'
  const [phone, setPhone] = useState('0771234567');
  const [otpChallenge, setOtpChallenge] = useState(null);
  const [digits, setDigits] = useState(EMPTY_DIGITS);
  const [fullName, setFullName] = useState('');
  const [gnDivision, setGnDivision] = useState('792');
  const [timer, setTimer] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inputsRef = useRef([]);

  useEffect(() => {
    if (step !== 'otp' || timer <= 0) return undefined;
    const id = setInterval(() => setTimer((prev) => prev - 1), 1000);
    return () => clearInterval(id);
  }, [step, timer]);

  const sendOtp = async (targetPhone = phone) => {
    if (!isValidSriLankanMobile(targetPhone)) {
      setError(
        lang === 'si'
          ? 'කරුණාකර වලංගු ශ්‍රී ලංකා ජංගම දුරකථන අංකයක් ඇතුළත් කරන්න (උදා: 0771234567).'
          : 'Enter a valid Sri Lankan mobile number (e.g. 0771234567).'
      );
      return;
    }
    try {
      setLoading(true);
      setError('');
      const res = await requestCitizenOtp(targetPhone);
      setOtpChallenge(res);
      setDigits(EMPTY_DIGITS);
      setTimer(45);
      setStep('otp');
      window.setTimeout(() => inputsRef.current[0]?.focus(), 80);
    } catch (err) {
      setError(err?.message || 'Could not send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneSubmit = (e) => {
    e.preventDefault();
    sendOtp(phone);
  };

  const handleDigitChange = (index, raw) => {
    const clean = raw.replace(/\D/g, '');
    if (clean.length > 1) {
      const next = [...digits];
      clean.slice(0, 6 - index).split('').forEach((d, i) => { next[index + i] = d; });
      setDigits(next);
      inputsRef.current[Math.min(index + clean.length, 5)]?.focus();
    } else {
      const next = [...digits];
      next[index] = clean;
      setDigits(next);
      if (clean && index < 5) inputsRef.current[index + 1]?.focus();
    }
    setError('');
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) inputsRef.current[index - 1]?.focus();
    if (e.key === 'ArrowLeft' && index > 0) inputsRef.current[index - 1]?.focus();
    if (e.key === 'ArrowRight' && index < 5) inputsRef.current[index + 1]?.focus();
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    const code = digits.join('');
    if (code.length < 6) {
      setError(t('ui.otp.errIncomplete'));
      return;
    }
    if (otpChallenge?.isNewCitizen && !fullName.trim()) {
      setError(lang === 'si' ? 'කරුණාකර ඔබේ සම්පූර්ණ නම ඇතුළත් කරන්න.' : 'Please enter your full name to create your citizen profile.');
      return;
    }
    try {
      setLoading(true);
      setError('');
      await verifyCitizenOtp({
        phone,
        otp: code,
        fullName: fullName.trim(),
        gnDivision
      });
      navigate('/citizen/dashboard');
    } catch (err) {
      setError(err?.message || 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoCitizen = async () => {
    try {
      setLoading(true);
      setError('');
      await switchRole('citizen');
      navigate('/citizen/dashboard');
    } catch (err) {
      setError(err?.message || 'Demo login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-4 py-6 sm:py-12 flex justify-center">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
        <div className="bg-primary px-4 sm:px-6 py-6 text-white text-center on-dark">
          <CouncilEmblem className="w-12 h-12 mx-auto mb-2" />
          <h1 className="text-2xl font-bold text-white">
            {lang === 'si' ? 'පුරවැසි පිවිසුම (OTP)' : 'Citizen Sign-In via OTP'}
          </h1>
          <p className="text-sm sm:text-base text-white/90 mt-1">
            {lang === 'si'
              ? 'ඔබේ ජංගම දුරකථන අංකයට ලැබෙන OTP කේතය මගින් ආරක්ෂිතව පිවිසෙන්න'
              : 'Sign in securely using your Sri Lankan mobile number and 6-digit OTP'}
          </p>
        </div>

        <div className="p-4 sm:p-6 space-y-5">
          {redirectedFrom && (
            <div className="alert-info" role="status">
              <Info className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{t('ui.login.signInToContinue')}</span>
            </div>
          )}

          {step === 'phone' ? (
            <>
              <section className="panel space-y-3" aria-labelledby="demo-citizen-heading">
                <div className="flex items-center justify-between gap-2">
                  <h2 id="demo-citizen-heading" className="text-sm sm:text-base font-semibold text-ink flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                    {lang === 'si' ? 'ඉක්මන් ආදර්ශන පිවිසුම' : 'Quick Demo Citizen Sign-In'}
                  </h2>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-white border border-slate-200 text-ink-muted">
                    {backendMode === 'server' ? 'API Live' : 'Demo Store'}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleDemoCitizen}
                  className="btn-secondary w-full"
                >
                  <User className="w-4 h-4 text-primary" aria-hidden="true" />
                  <span>{lang === 'si' ? 'කසුන් පෙරේරා ලෙස පිවිසෙන්න (077 123 4567)' : 'Sign in as Kasun Perera (077 123 4567)'}</span>
                </button>
              </section>

              <form onSubmit={handlePhoneSubmit} noValidate className="space-y-4">
                <Field
                  label={t('auth.mobileNumber')}
                  icon={Phone}
                  required
                  hint={
                    lang === 'si'
                      ? 'නව අංකයක් වුවද OTP කේතයෙන් එසැණින් ගිණුම සෑදිය හැක.'
                      : 'Existing or new citizens can sign in directly with any 07X number.'
                  }
                >
                  <input
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => { setPhone(e.target.value); setError(''); }}
                    placeholder="0771234567"
                    className="input"
                  />
                </Field>

                {error && (
                  <p className="field-error" role="alert">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{error}</span>
                  </p>
                )}

                <button type="submit" disabled={loading} className="btn-primary btn-lg w-full">
                  <span>{lang === 'si' ? 'OTP කේතය ලබාගන්න' : 'Send 6-Digit OTP'}</span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>

                <Link to="/register" className="btn-secondary w-full">
                  <UserPlus className="w-5 h-5 text-primary" aria-hidden="true" />
                  <span>{t('auth.createAccount')}</span>
                </Link>
              </form>
            </>
          ) : (
            <form onSubmit={handleVerifySubmit} noValidate className="space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
                <div className="min-w-0">
                  <p className="text-xs text-ink-muted">{lang === 'si' ? 'OTP යවන ලද අංකය' : 'OTP sent to'}</p>
                  <p className="font-mono font-semibold text-ink">{otpChallenge?.maskedPhone || phone}</p>
                </div>
                <button
                  type="button"
                  onClick={() => { setStep('phone'); setError(''); }}
                  className="btn-ghost btn-sm"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>{lang === 'si' ? 'අංකය වෙනස් කරන්න' : 'Change'}</span>
                </button>
              </div>

              {otpChallenge?.demoOtp && (
                <div className="alert-warning">
                  <ShieldCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <div className="flex-1 space-y-1.5 min-w-0">
                    <p className="font-semibold text-sm">
                      {lang === 'si' ? 'ආදර්ශන SMS OTP කේතය' : 'Demo SMS OTP Code'}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-lg font-bold tracking-wider">{otpChallenge.demoOtp}</span>
                      <button
                        type="button"
                        onClick={() => setDigits(otpChallenge.demoOtp.split(''))}
                        className="btn-ghost btn-sm"
                      >
                        <Sparkles className="w-4 h-4" aria-hidden="true" />
                        <span>{t('ui.otp.autoFill')}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {otpChallenge?.existingName && (
                <div className="alert-info">
                  <User className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>
                    {lang === 'si'
                      ? `ආයුබෝවන් ${otpChallenge.existingName}! OTP ඇතුළත් කර පිවිසෙන්න.`
                      : `Welcome back, ${otpChallenge.existingName}! Enter the OTP to continue.`}
                  </span>
                </div>
              )}

              {otpChallenge?.isNewCitizen && (
                <div className="panel space-y-3">
                  <p className="text-sm font-semibold text-ink">
                    {lang === 'si' ? 'නව පුරවැසි විස්තර (එක් වරක් පමණි)' : 'New Citizen Quick Profile'}
                  </p>
                  <Field label={t('auth.fullName')} icon={User} required>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => { setFullName(e.target.value); setError(''); }}
                      placeholder={lang === 'si' ? 'උදා: නිමල් බණ්ඩාර' : 'e.g. Nimal Bandara'}
                      className="input"
                    />
                  </Field>
                  <Field label={t('auth.gnDivision')} icon={MapPin}>
                    <select value={gnDivision} onChange={(e) => setGnDivision(e.target.value)} className="select">
                      {GN_DIVISIONS.map((g) => (
                        <option key={g.id} value={g.id}>{pick(g, 'name', lang)}</option>
                      ))}
                    </select>
                  </Field>
                </div>
              )}

              <fieldset>
                <legend className="field-label">{t('auth.enterOtp')}</legend>
                <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
                  {digits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => { inputsRef.current[idx] = el; }}
                      type="text"
                      inputMode="numeric"
                      autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                      maxLength={6}
                      value={digit}
                      aria-label={t('ui.otp.digitLabel').replace('{n}', idx + 1)}
                      onChange={(e) => handleDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(idx, e)}
                      onFocus={(e) => e.target.select()}
                      className="w-full h-12 sm:h-14 text-center font-mono text-lg sm:text-xl font-semibold rounded-lg border border-slate-400 bg-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  ))}
                </div>
              </fieldset>

              {error && (
                <p className="field-error" role="alert">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </p>
              )}

              <button type="submit" disabled={loading} className="btn-primary btn-lg w-full">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                <span>{lang === 'si' ? 'තහවුරු කර පිවිසෙන්න' : 'Verify & Sign In'}</span>
              </button>

              <div className="flex items-center justify-between text-sm text-ink-muted pt-2 border-t border-slate-200">
                {timer > 0 ? (
                  <span>{t('ui.otp.resendIn').replace('{n}', timer)}</span>
                ) : (
                  <button type="button" onClick={() => sendOtp(phone)} className="btn-ghost btn-sm -ml-3">
                    <RefreshCw className="w-4 h-4" aria-hidden="true" />
                    {t('auth.resendOtp')}
                  </button>
                )}
                <span>{t('ui.otp.provider')}</span>
              </div>
            </form>
          )}
        </div>

        <div className="px-4 sm:px-6 py-4 bg-slate-50 border-t border-slate-200 text-center text-sm sm:text-base text-ink-muted">
          {lang === 'si' ? 'ප්‍රාදේශීය සභා කාර්ය මණ්ඩලය හෝ පරිපාලකද?' : 'Council Staff or Administrator?'}{' '}
          <Link to="/staff/login" className="link">
            {lang === 'si' ? 'කාර්ය මණ්ඩල පිවිසුම' : 'Staff & Admin Login'}
          </Link>
        </div>
      </div>
    </div>
  );
};
