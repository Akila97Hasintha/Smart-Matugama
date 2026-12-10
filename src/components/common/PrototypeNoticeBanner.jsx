import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';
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
 * Prototype notice + the single demo role switcher for the whole app.
 */
export const PrototypeNoticeBanner = () => {
  const { t } = useLanguage();
  const { user, switchRole } = useAuth();
  const { resetToMockData } = useComplaints();
  const navigate = useNavigate();
  const location = useLocation();
  const [dismissed, setDismissed] = useState(readDismissed);
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (dismissed) return null;

  const handleRoleChange = (role) => {
    switchRole(role);
    if (role === 'officer') navigate('/officer/dashboard');
    else if (role === 'chairman') navigate('/chairman/dashboard');
    else if (role === 'citizen' && /^\/(officer|chairman)/.test(location.pathname)) navigate('/citizen/dashboard');
    else if (role === 'guest' && /^\/(officer|chairman|citizen)/.test(location.pathname)) navigate('/');
  };

  const dismiss = () => {
    try {
      window.sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      /* storage unavailable – dismiss for this view only */
    }
    setDismissed(true);
  };

  const handleReset = () => {
    resetToMockData();
    setConfirmOpen(false);
  };

  return (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="flex items-center gap-2 text-sm min-w-0 flex-1 basis-full md:basis-auto">
          <span className="badge bg-amber-100 border-amber-300 text-amber-900 shrink-0">
            <FlaskConical className="w-4 h-4" aria-hidden="true" />
            {t('ui.banner.badge')}
          </span>
          <span className="hidden sm:inline">{t('prototypeNotice')}</span>
          <span className="sm:hidden">{t('ui.banner.short')}</span>
        </p>

        <div className="flex items-center gap-2 w-full md:w-auto md:ml-auto min-w-0">
          <label htmlFor="demo-role" className="sr-only sm:not-sr-only text-sm font-medium whitespace-nowrap">
            {t('ui.banner.roleLabel')}
          </label>
          <select
            id="demo-role"
            value={user?.role || 'guest'}
            onChange={(e) => handleRoleChange(e.target.value)}
            className="flex-1 md:flex-none w-full md:w-auto min-w-0 min-h-[44px] rounded-lg border border-amber-300 bg-white pl-3 pr-8 text-sm font-medium text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
          >
            <option value="citizen">{t('ui.roles.citizen')} – Kasun Perera</option>
            <option value="officer">{t('ui.roles.officer')} – Dr. N. Jayawardena</option>
            <option value="chairman">{t('ui.roles.chairman')}</option>
            <option value="guest">{t('ui.roles.guest')}</option>
          </select>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="btn-icon text-amber-900 hover:bg-amber-100 sm:w-auto sm:px-3 sm:gap-2"
            aria-label={t('ui.banner.reset')}
          >
            <RefreshCw className="w-5 h-5" aria-hidden="true" />
            <span className="hidden sm:inline text-sm font-medium">{t('ui.banner.reset')}</span>
          </button>

          <button type="button" onClick={dismiss} className="btn-icon text-amber-900 hover:bg-amber-100" aria-label={t('ui.banner.dismiss')}>
            <X className="w-5 h-5" aria-hidden="true" />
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
