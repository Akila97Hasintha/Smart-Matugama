import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { defaultDashboardFor } from '../../data/roles';
import { Home, PlusCircle, ClipboardList, User, ShieldCheck, BarChart3, Users } from 'lucide-react';

export const MobileBottomNav = () => {
  const { lang, t } = useLanguage();
  const { user, isStaff, can, canAny } = useAuth();
  const location = useLocation();

  const onStaffRoute =
    location.pathname.startsWith('/officer') ||
    location.pathname.startsWith('/chairman') ||
    location.pathname.startsWith('/admin');

  if (onStaffRoute && !isStaff) return null;

  if (onStaffRoute && isStaff) {
    const staffItems = [
      ...(canAny(['complaints.update', 'complaints.view_all'])
        ? [{ to: '/officer/dashboard', icon: ClipboardList, label: lang === 'si' ? 'පැමිණිලි' : 'Tickets' }]
        : []),
      ...(can('complaints.verify')
        ? [{ to: '/officer/verification', icon: ShieldCheck, label: lang === 'si' ? 'සත්‍යාපන' : 'Verify' }]
        : []),
      ...(can('analytics.view')
        ? [{ to: '/chairman/dashboard', icon: BarChart3, label: lang === 'si' ? 'විශ්ලේෂණ' : 'Analytics' }]
        : []),
      ...(canAny(['staff.manage', 'staff.view'])
        ? [{ to: '/admin/staff', icon: Users, label: lang === 'si' ? 'කාර්ය මණ්ඩල' : 'Staff' }]
        : [])
    ];

    if (staffItems.length === 0) return null;

    return (
      <nav
        aria-label={t('ui.nav.staffPortals')}
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="grid" style={{ gridTemplateColumns: `repeat(${staffItems.length}, minmax(0, 1fr))` }}>
          {staffItems.map(({ to, icon: Icon, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1 min-h-[60px] px-1 text-center border-t-[3px] ${
                    isActive ? 'border-primary text-primary font-semibold' : 'border-transparent text-ink-muted'
                  }`
                }
              >
                <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="text-[11px] leading-tight truncate max-w-full">{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  const accountPath = user ? defaultDashboardFor(user) : '/login';

  const items = [
    { to: '/', icon: Home, label: t('nav.home'), end: true },
    { to: '/complaint/new', icon: PlusCircle, label: t('ui.common.new') },
    user && !isStaff
      ? { to: '/citizen/my-complaints', icon: ClipboardList, label: t('ui.common.complaints') }
      : { to: '/track', icon: ClipboardList, label: lang === 'si' ? 'තත්වය' : 'Track' },
    { to: accountPath, icon: User, label: user ? t('ui.common.account') : t('nav.login') }
  ];

  return (
    <nav
      aria-label={t('ui.nav.bottomNav')}
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="grid grid-cols-4">
        {items.map(({ to, icon: Icon, label, end }) => (
          <li key={to + label}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 min-h-[60px] px-1 text-center border-t-[3px] ${
                  isActive ? 'border-primary text-primary font-semibold' : 'border-transparent text-ink-muted'
                }`
              }
            >
              <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="text-[11px] leading-tight truncate max-w-full">{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};
