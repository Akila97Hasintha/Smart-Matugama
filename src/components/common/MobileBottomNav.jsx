import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { Home, PlusCircle, ClipboardList, User } from 'lucide-react';

export const MobileBottomNav = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const location = useLocation();

  // Staff portals use their own page navigation
  if (location.pathname.startsWith('/officer') || location.pathname.startsWith('/chairman')) return null;

  const accountPath = user
    ? user.role === 'citizen' ? '/citizen/dashboard' : user.role === 'officer' ? '/officer/dashboard' : '/chairman/dashboard'
    : '/login';

  const items = [
    { to: '/', icon: Home, label: t('nav.home'), end: true },
    { to: '/complaint/new', icon: PlusCircle, label: t('ui.common.new') },
    user?.role === 'citizen'
      ? { to: '/citizen/my-complaints', icon: ClipboardList, label: t('ui.common.complaints') }
      : { to: '/track', icon: ClipboardList, label: t('nav.trackComplaint') },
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
              <Icon className="w-6 h-6" aria-hidden="true" />
              <span className="text-caption leading-tight">{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};
