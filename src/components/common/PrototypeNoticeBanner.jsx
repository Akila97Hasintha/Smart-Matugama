import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';
import { defaultDashboardFor } from '../../data/roles';
import { Modal } from '../ui/Modal';
import { X, RefreshCw, FlaskConical } from 'lucide-react';

const DISMISS_KEY = 'smart_mathugama_banner_dismissed';

const readDismissed = () => {
  try {
    return window.sessionStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
};

/**
 * Prototype notice + quick demo role switcher.
 */
export const PrototypeNoticeBanner = () => {
  const { lang, t } = useLanguage();
  const { roleKey, switchRole, backendMode } = useAuth();
  const { resetToMockData } = useComplaints();
  const navigate = useNavigate();
  const location = useLocation();
  const [dismissed, setDismissed] = useState(readDismissed);
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (dismissed) return null;

  const handleRoleChange = async (role) => {
    const signedIn = await switchRole(role);
    if (!signedIn) {
      if (/^\/(officer|chairman|citizen|admin)/.test(location.pathname)) navigate('/');
      return;
    }
    navigate(defaultDashboardFor(signedIn));
  };

  const dismiss = () => {
    try {
      window.sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      /* storage unavailable */
    }
    setDismissed(true);
  };

  const handleReset = async () => {
    await resetToMockData();
    setConfirmOpen(false);
  };

  return (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-950">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <p className="flex items-center gap-2 text-xs sm:text-sm min-w-0 flex-1 basis-full lg:basis-auto">
          <span className="badge bg-amber-100 border-amber-300 text-amber-900 shrink-0 text-xs py-0.5">
            <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
            {t('ui.banner.badge')}
          </span>
          <span className="hidden md:inline truncate">{t('prototypeNotice')}</span>
          <span className="md:hidden truncate">{t('ui.banner.short')}</span>
          <span className="hidden sm:inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-white/80 border border-amber-300 text-amber-900 shrink-0">
            <span className={`w-2 h-2 rounded-full ${backendMode === 'server' ? 'bg-emerald-600' : 'bg-amber-600'}`} />
            {backendMode === 'server' ? 'API Connected' : 'Local Demo Store'}
          </span>
        </p>

        <div className="flex items-center gap-1.5 sm:gap-2 w-full lg:w-auto lg:ml-auto min-w-0">
          <label htmlFor="demo-role" className="sr-only sm:not-sr-only text-xs sm:text-sm font-medium whitespace-nowrap">
            {t('ui.banner.roleLabel')}
          </label>
          <select
            id="demo-role"
            value={roleKey}
            onChange={(e) => handleRoleChange(e.target.value)}
            className="flex-1 lg:flex-none min-w-0 min-h-[38px] sm:min-h-[40px] rounded-lg border border-amber-300 bg-white pl-2.5 pr-7 text-xs sm:text-sm font-medium text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
          >
            <option value="guest">{t('ui.roles.guest')} ({lang === 'si' ? 'පිවිසී නැත' : 'Signed out'})</option>
            <option value="citizen">{t('ui.roles.citizen')} – Kasun Perera (OTP)</option>
            <option value="field_officer">{lang === 'si' ? 'ක්ෂේත්‍ර නිලධාරි' : 'Field Officer'} – Eng. Kamal</option>
            <option value="verification_officer">{lang === 'si' ? 'සත්‍යාපන නිලධාරි' : 'Verification Officer'} – Dr. Nimal</option>
            <option value="chairman">{t('ui.roles.chairman')}</option>
            <option value="admin">{lang === 'si' ? 'පරිපාලක (Admin)' : 'System Admin (Staff Access)'}</option>
          </select>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="btn-icon min-h-[38px] min-w-[38px] text-amber-900 hover:bg-amber-100 sm:w-auto sm:px-2.5 sm:gap-1.5"
            aria-label={t('ui.banner.reset')}
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline text-xs font-medium">{t('ui.banner.reset')}</span>
          </button>

          <button
            type="button"
            onClick={dismiss}
            className="btn-icon min-h-[38px] min-w-[38px] text-amber-900 hover:bg-amber-100"
            aria-label={t('ui.banner.dismiss')}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        size="sm"
        title={t('ui.banner.resetTitle')}
        description={t('ui.banner.resetBody')}
        footer={
          <>
            <button type="button" onClick={() => setConfirmOpen(false)} className="btn-secondary">
              {t('actions.cancel')}
            </button>
            <button type="button" onClick={handleReset} className="btn-danger">
              {t('ui.banner.resetConfirm')}
            </button>
          </>
        }
      >
        <p className="text-base text-ink-muted">{t('ui.banner.resetNote')}</p>
      </Modal>
    </div>
  );
};
