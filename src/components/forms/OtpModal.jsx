import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Modal } from '../ui/Modal';
import { ShieldCheck, Sparkles, AlertCircle, ArrowRight, RefreshCw } from 'lucide-react';

const EMPTY = ['', '', '', '', '', ''];

export const OtpModal = ({ isOpen, phone, onVerify, onClose }) => {
  const { t } = useLanguage();
  const [digits, setDigits] = useState(EMPTY);
  const [mockGeneratedCode, setMockGeneratedCode] = useState('742819');
  const [timer, setTimer] = useState(45);
  const [error, setError] = useState('');
  const inputsRef = useRef([]);

  const newCode = () => Math.floor(100000 + Math.random() * 900000).toString();

  useEffect(() => {
    if (isOpen) {
      setMockGeneratedCode(newCode());
      setDigits(EMPTY);
      setTimer(45);
      setError('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || timer <= 0) return undefined;
    const interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    return () => clearInterval(interval);
  }, [isOpen, timer]);

  const focusBox = (i) => inputsRef.current[i]?.focus();

  const handleDigitChange = (index, raw) => {
    const value = raw.replace(/\D/g, '');
    if (value.length > 1) {
      // Paste or autofill of several digits
      const next = [...digits];
      value.slice(0, 6 - index).split('').forEach((d, i) => { next[index + i] = d; });
      setDigits(next);
      focusBox(Math.min(index + value.length, 5));
    } else {
      const next = [...digits];
      next[index] = value;
      setDigits(next);
      if (value && index < 5) focusBox(index + 1);
    }
    setError('');
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) focusBox(index - 1);
    if (e.key === 'ArrowLeft' && index > 0) focusBox(index - 1);
    if (e.key === 'ArrowRight' && index < 5) focusBox(index + 1);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const entered = digits.join('');
    if (entered.length < 6) {
      setError(t('ui.otp.errIncomplete'));
      return;
    }
    onVerify(entered);
  };

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      size="sm"
      title={t('auth.otpTitle')}
      icon={<ShieldCheck className="w-7 h-7 text-primary" aria-hidden="true" />}
      description={
        <>
          {t('auth.otpDesc')} <strong className="text-ink">{phone || '077 123 4567'}</strong>
        </>
      }
    >
      <div className="alert-warning">
        <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
        <div className="flex-1 space-y-2">
          <p className="font-semibold">{t('auth.otpNotice')}</p>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              {t('ui.otp.simulatedCode')} <strong className="font-mono text-base">{mockGeneratedCode}</strong>
            </span>
            <button type="button" onClick={() => setDigits(mockGeneratedCode.split(''))} className="btn-ghost btn-sm">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>{t('ui.otp.autoFill')}</span>
            </button>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <fieldset>
          <legend className="field-label">{t('auth.enterOtp')}</legend>
          <div className="flex justify-between sm:justify-center gap-2">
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
                aria-invalid={error ? true : undefined}
                onChange={(e) => handleDigitChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                onFocus={(e) => e.target.select()}
                className="w-11 h-13 sm:w-12 sm:h-14 text-center font-mono text-xl font-semibold rounded-lg border border-slate-400 bg-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            ))}
          </div>
        </fieldset>

        {error && (
          <p className="field-error justify-center" role="alert">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}

        <button type="submit" className="btn-primary btn-lg w-full">
          <span>{t('auth.verifyAndComplete')}</span>
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200 text-sm text-ink-muted">
          {timer > 0 ? (
            <span aria-live="polite">{t('ui.otp.resendIn').replace('{n}', timer)}</span>
          ) : (
            <button
              type="button"
              onClick={() => { setTimer(45); setMockGeneratedCode(newCode()); }}
              className="btn-ghost btn-sm -ml-3"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              {t('auth.resendOtp')}
            </button>
          )}
          <span>{t('ui.otp.provider')}</span>
        </div>
      </form>
    </Modal>
  );
};
