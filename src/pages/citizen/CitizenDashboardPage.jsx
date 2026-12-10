import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';
import { GN_DIVISIONS } from '../../data/gnDivisions';
import { normalizePhone } from '../../services/localBackend';
import { StatusBadge } from '../../components/common/StatusBadge';
import { CategoryIcon } from '../../components/ui/CategoryIcon';
import { Modal } from '../../components/ui/Modal';
import { Field } from '../../components/ui/Field';
import { pick, isResolved } from '../../utils/lookups';
import { formatDate } from '../../utils/formatters';
import { PlusCircle, Search, ClipboardList, HelpCircle, ChevronRight, Pencil, Phone, MapPin, BadgeCheck } from 'lucide-react';

export const CitizenDashboardPage = () => {
  const { lang, t } = useLanguage();
  const { user, updateProfile } = useAuth();
  const { complaints } = useComplaints();

  const [profileOpen, setProfileOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    gnDivision: user?.gnDivision || '792',
    village: user?.village || '',
    road: user?.road || ''
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const userPhoneNorm = normalizePhone(user?.phone || '');
  const citizenComplaints = complaints.filter(
    (c) => !userPhoneNorm || normalizePhone(c.citizenPhone) === userPhoneNorm
  );

  const total = citizenComplaints.length;
  const inProgress = citizenComplaints.filter((c) =>
    ['in_progress', 'assigned', 'under_review', 'verified', 'reopened', 'info_required'].includes(c.status)
  ).length;
  const resolved = citizenComplaints.filter(isResolved).length;

  const displayName = lang === 'si' ? user?.nameSi || user?.name : user?.name;

  const stats = [
    { label: t('ui.dashboard.total'), value: total, dot: 'bg-slate-500' },
    { label: t('ui.dashboard.inProgress'), value: inProgress, dot: 'bg-amber-600' },
    { label: t('ui.dashboard.resolved'), value: resolved, dot: 'bg-emerald-500' }
  ];

  const actions = [
    { to: '/complaint/new', icon: PlusCircle, label: t('nav.submitComplaint'), primary: true },
    { to: '/track', icon: Search, label: t('nav.trackComplaint') },
    { to: '/citizen/my-complaints', icon: ClipboardList, label: t('nav.myComplaints') },
    { to: '/faq', icon: HelpCircle, label: t('nav.faq') }
  ];

  const openProfileEdit = () => {
    setProfileForm({
      name: user?.name || '',
      gnDivision: user?.gnDivision || '792',
      village: user?.village || '',
      road: user?.road || ''
    });
    setProfileOpen(true);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      setSavingProfile(true);
      await updateProfile(profileForm);
      setProfileOpen(false);
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="page-container space-y-6">
      {/* Profile */}
      <section className="card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" aria-labelledby="profile-name">
        <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0">
          <img src={user?.avatar} alt="" className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border border-slate-200 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <h1 id="profile-name" className="text-xl sm:text-2xl font-bold text-ink break-words">{displayName}</h1>
              <button type="button" onClick={openProfileEdit} className="btn-icon shrink-0" aria-label={t('ui.dashboard.editProfile')}>
                <Pencil className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-muted">
              <li className="flex items-center gap-1.5">
                <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{user?.phone}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>GN {user?.gnDivision} – {user?.village || 'Mathugama'}</span>
              </li>
              <li className="flex items-center gap-1.5 text-primary">
                <BadgeCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t('ui.dashboard.verified')}</span>
              </li>
            </ul>
          </div>
        </div>
        <Link to="/complaint/new" className="btn-primary w-full sm:w-auto shrink-0">
          <PlusCircle className="w-5 h-5" aria-hidden="true" />
          <span>{t('actions.submitAComplaint')}</span>
        </Link>
      </section>

      {/* Stats */}
      <section aria-label={t('ui.dashboard.summary')} className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-3 sm:gap-4">
        {stats.map((s) => (
          <div key={s.label} className="card-flat text-center sm:text-left">
            <span className="text-2xl sm:text-3xl font-bold text-ink tabular-nums block">{s.value}</span>
            <span className="text-xs sm:text-sm text-ink-muted flex items-center justify-center sm:justify-start gap-1.5 mt-1">
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${s.dot}`} aria-hidden="true" />
              <span>{s.label}</span>
            </span>
          </div>
        ))}
      </section>

      {/* Quick actions */}
      <nav aria-label={t('ui.dashboard.quickActions')} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {actions.map(({ to, icon: Icon, label, primary }) => (
          <Link
            key={to}
            to={to}
            className={`flex flex-col items-center justify-center gap-2 min-h-[88px] p-3 rounded-xl border text-center font-medium transition-colors ${
              primary ? 'bg-primary-50 border-primary/30 text-primary-800 hover:bg-primary-100' : 'bg-white border-slate-200 text-ink hover:border-slate-400'
            }`}
          >
            <Icon className="w-6 h-6" aria-hidden="true" />
            <span className="text-sm">{label}</span>
          </Link>
        ))}
      </nav>

      {/* Recent complaints */}
      <section className="card space-y-4" aria-labelledby="recent-heading">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-slate-200">
          <div>
            <h2 id="recent-heading" className="card-title">{t('nav.myComplaints')}</h2>
            <p className="text-sm text-ink-muted">{t('ui.dashboard.recentSubtitle')}</p>
          </div>
          <Link to="/citizen/my-complaints" className="btn-ghost btn-sm">
            {t('ui.common.viewAll')}
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {citizenComplaints.length === 0 ? (
          <div className="text-center py-6 space-y-3">
            <p className="text-base text-ink-muted">{t('ui.dashboard.empty')}</p>
            <Link to="/complaint/new" className="btn-primary btn-sm">
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              <span>{t('actions.submitAComplaint')}</span>
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {citizenComplaints.slice(0, 5).map((complaint) => (
              <li key={complaint.id}>
                <Link
                  to={`/track?id=${complaint.id}`}
                  className="flex items-center gap-3 p-3 sm:p-4 rounded-lg border border-slate-200 hover:border-primary/40 hover:bg-slate-50 transition-colors"
                >
                  <CategoryIcon categoryId={complaint.category} size="sm" />
                  <span className="flex-1 min-w-0">
                    <span className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-mono text-sm font-semibold text-ink">{complaint.id}</span>
                      <span className="meta">{formatDate(complaint.submittedAt, lang)}</span>
                    </span>
                    <span className="block text-base font-medium text-ink truncate">{pick(complaint, 'title', lang)}</span>
                    <span className="block text-sm text-ink-muted truncate">{complaint.village}, {complaint.road}</span>
                    <span className="sm:hidden mt-1 inline-block"><StatusBadge status={complaint.status} size="sm" /></span>
                  </span>
                  <span className="hidden sm:inline-flex"><StatusBadge status={complaint.status} size="sm" /></span>
                  <ChevronRight className="w-5 h-5 text-ink-subtle shrink-0" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Modal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        size="sm"
        title={t('ui.dashboard.editProfile')}
        footer={
          <>
            <button type="button" onClick={() => setProfileOpen(false)} className="btn-secondary">{t('actions.cancel')}</button>
            <button type="submit" form="profile-form" disabled={savingProfile} className="btn-primary">
              {lang === 'si' ? 'සුරකින්න' : 'Save Profile'}
            </button>
          </>
        }
      >
        <form id="profile-form" onSubmit={handleProfileSave} className="space-y-4">
          <Field label={t('auth.fullName')} required>
            <input
              type="text"
              value={profileForm.name}
              onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
              className="input"
              required
            />
          </Field>
          <Field label={t('auth.gnDivision')}>
            <select
              value={profileForm.gnDivision}
              onChange={(e) => setProfileForm((p) => ({ ...p, gnDivision: e.target.value }))}
              className="select"
            >
              {GN_DIVISIONS.map((g) => (
                <option key={g.id} value={g.id}>{pick(g, 'name', lang)}</option>
              ))}
            </select>
          </Field>
          <Field label={t('auth.village')}>
            <input
              type="text"
              value={profileForm.village}
              onChange={(e) => setProfileForm((p) => ({ ...p, village: e.target.value }))}
              className="input"
            />
          </Field>
          <Field label={t('auth.road')}>
            <input
              type="text"
              value={profileForm.road}
              onChange={(e) => setProfileForm((p) => ({ ...p, road: e.target.value }))}
              className="input"
            />
          </Field>
        </form>
      </Modal>
    </div>
  );
};
