import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useDismiss } from '../../hooks/useDismiss';
import { defaultDashboardFor, getRoleMeta } from '../../data/roles';
import { CouncilEmblem } from './CouncilEmblem';
import {
  Menu, X, User, LogOut, LayoutDashboard, PlusCircle, Search, ShieldCheck,
  BarChart3, ChevronDown, ClipboardList, Info, Phone, HelpCircle, Home, Trees, Users
} from 'lucide-react';

export const Navbar = () => {
  const { lang, toggleLanguage, t } = useLanguage();
  const { user, roleKey, isStaff, can, canAny, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  useDismiss(userMenuRef, () => setUserMenuOpen(false), userMenuOpen);

  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const roleMeta = getRoleMeta(roleKey);
  const roleLabel = user ? (lang === 'si' ? roleMeta.labelSi : roleMeta.labelEn) : t('ui.roles.guest');
  const myPortalPath = defaultDashboardFor(user);

  const desktopLinks = [
    { to: '/', label: lang === 'si' ? 'මුල් පිටුව' : t('nav.home'), end: true },
    { to: '/submit', label: lang === 'si' ? 'පැමිණිලි කරන්න' : t('nav.submitComplaint') },
    { to: '/track', label: lang === 'si' ? 'තත්වය බලන්න' : t('nav.trackComplaint') },
    { to: '/contact', label: lang === 'si' ? 'සහාය' : (t('nav.contact') || 'Support') },
    { to: '/about', label: lang === 'si' ? 'අප ගැන' : t('nav.about') },
    ...(user
      ? [
          {
            to: myPortalPath,
            label:
              roleKey === 'admin'
                ? (lang === 'si' ? 'පරිපාලක' : 'Admin')
                : roleKey === 'chairman'
                ? t('nav.chairmanPortal')
                : isStaff
                ? t('nav.officerPortal')
                : t('nav.dashboard')
          }
        ]
      : [])
  ];

  const desktopLinkClass = ({ isActive }) =>
    `inline-flex items-center min-h-[50px] px-2.5 xl:px-3.5 text-sm xl:text-[15px] font-semibold border-b-[3px] transition-colors whitespace-nowrap ${
      isActive
        ? 'border-[#0B4F32] text-[#0B4F32]'
        : 'border-transparent text-slate-700 hover:text-[#0B4F32] hover:border-slate-300'
    }`;

  const drawerLinkClass = ({ isActive }) =>
    `flex items-center gap-3 min-h-[48px] px-3 rounded-lg text-base font-medium ${
      isActive ? 'bg-primary-50 text-primary' : 'text-ink hover:bg-slate-100'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-2xs">
      <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 sm:gap-4 h-16 sm:h-18">
          {/* Left brand */}
          <div className="flex items-center min-w-0 shrink">
            <Link to="/" className="flex items-center gap-2 min-h-[44px] min-w-0">
              <CouncilEmblem className="w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11 shrink-0" />
              <div className="flex flex-col justify-center leading-tight min-w-0">
                <span className="text-xs sm:text-sm lg:text-base font-bold text-slate-900 truncate">
                  {lang === 'si' ? 'මතුගම ප්‍රාදේශීය සභාව' : 'Matugama Pradeshiya Sabha'}
                </span>
                <span className="text-[11px] sm:text-xs text-slate-500 font-medium truncate">
                  {lang === 'si' ? 'Matugama Pradeshiya Sabha' : 'Western Province'}
                </span>
              </div>
            </Link>

            <div className="hidden xl:block h-8 w-px bg-slate-300 mx-4 shrink-0" aria-hidden="true" />

            <Link to="/" className="hidden xl:flex items-center gap-1.5 min-h-[44px] shrink-0">
              <Trees className="w-5 h-5 text-[#0B4F32] shrink-0" aria-hidden="true" />
              <div className="flex flex-col justify-center leading-tight">
                <span className="text-xs font-black text-[#0B4F32] tracking-wider uppercase whitespace-nowrap">
                  SMART
                </span>
                <span className="text-xs font-black text-[#0B4F32] tracking-wider uppercase whitespace-nowrap">
                  MATHUGAMA
                </span>
              </div>
            </Link>
          </div>

          {/* Center desktop navigation links */}
          <nav aria-label={t('ui.nav.primaryNav')} className="hidden lg:flex items-center self-stretch gap-0.5 xl:gap-1.5">
            {desktopLinks.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={desktopLinkClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Language toggle (compact on very small screens) */}
            <div className="inline-flex items-center rounded-full bg-slate-100 p-0.5 border border-slate-200 text-[11px] sm:text-xs font-semibold whitespace-nowrap">
              <button
                type="button"
                onClick={() => lang !== 'si' && toggleLanguage()}
                className={`px-2 sm:px-3 py-1 rounded-full transition-colors ${
                  lang === 'si' ? 'bg-[#0B4F32] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
                aria-label="Switch to Sinhala"
              >
                <span className="sm:hidden">සිං</span>
                <span className="hidden sm:inline">සිංහල</span>
              </button>
              <button
                type="button"
                onClick={() => lang !== 'en' && toggleLanguage()}
                className={`px-2 sm:px-3 py-1 rounded-full transition-colors ${
                  lang === 'en' ? 'bg-[#0B4F32] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
                aria-label="Switch to English"
              >
                <span className="sm:hidden">EN</span>
                <span className="hidden sm:inline">English</span>
              </button>
            </div>

            {/* Login / User menu */}
            <div className="hidden sm:block">
              {user ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((v) => !v)}
                    aria-expanded={userMenuOpen}
                    aria-haspopup="menu"
                    className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#0B4F32] hover:bg-[#083e27] text-white text-sm font-semibold transition-colors shadow-xs whitespace-nowrap"
                  >
                    <User className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate max-w-[110px]">{user.name || roleLabel}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-white/80 shrink-0" aria-hidden="true" />
                  </button>

                  {userMenuOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-elevated border border-slate-200 py-2 animate-fadeIn z-50"
                    >
                      <div className="px-4 py-2 border-b border-slate-200">
                        <p className="font-semibold text-ink truncate">{lang === 'si' ? user.nameSi || user.name : user.name}</p>
                        <p className="text-sm text-ink-muted truncate">{user.email || user.phone}</p>
                        <span className={`badge mt-2 text-xs ${roleMeta.badgeClass}`}>{roleLabel}</span>
                      </div>
                      <div className="py-1">
                        {roleKey === 'citizen' && (
                          <>
                            <Link role="menuitem" to="/citizen/dashboard" className="flex items-center gap-3 min-h-[44px] px-4 text-base text-ink hover:bg-slate-100">
                              <LayoutDashboard className="w-5 h-5 text-ink-muted" aria-hidden="true" />
                              <span>{t('nav.dashboard')}</span>
                            </Link>
                            <Link role="menuitem" to="/citizen/my-complaints" className="flex items-center gap-3 min-h-[44px] px-4 text-base text-ink hover:bg-slate-100">
                              <ClipboardList className="w-5 h-5 text-ink-muted" aria-hidden="true" />
                              <span>{t('nav.myComplaints')}</span>
                            </Link>
                          </>
                        )}
                        {canAny(['complaints.update', 'complaints.view_all']) && isStaff && (
                          <Link role="menuitem" to="/officer/dashboard" className="flex items-center gap-3 min-h-[44px] px-4 text-base text-ink hover:bg-slate-100">
                            <ClipboardList className="w-5 h-5 text-ink-muted" aria-hidden="true" />
                            <span>{t('nav.officerPortal')}</span>
                          </Link>
                        )}
                        {can('complaints.verify') && (
                          <Link role="menuitem" to="/officer/verification" className="flex items-center gap-3 min-h-[44px] px-4 text-base text-ink hover:bg-slate-100">
                            <ShieldCheck className="w-5 h-5 text-ink-muted" aria-hidden="true" />
                            <span>{t('officer.antiSpamHub')}</span>
                          </Link>
                        )}
                        {can('analytics.view') && (
                          <Link role="menuitem" to="/chairman/dashboard" className="flex items-center gap-3 min-h-[44px] px-4 text-base text-ink hover:bg-slate-100">
                            <BarChart3 className="w-5 h-5 text-ink-muted" aria-hidden="true" />
                            <span>{t('nav.chairmanPortal')}</span>
                          </Link>
                        )}
                        {canAny(['staff.manage', 'staff.view']) && (
                          <Link role="menuitem" to="/admin/staff" className="flex items-center gap-3 min-h-[44px] px-4 text-base text-ink hover:bg-slate-100">
                            <Users className="w-5 h-5 text-primary" aria-hidden="true" />
                            <span>{lang === 'si' ? 'කාර්ය මණ්ඩල ප්‍රවේශ පාලනය' : 'Staff & Access Control'}</span>
                          </Link>
                        )}
                      </div>
                      <div className="border-t border-slate-200 pt-1">
                        <button
                          role="menuitem"
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 min-h-[44px] px-4 text-base text-red-700 hover:bg-red-50 text-left"
                        >
                          <LogOut className="w-5 h-5" aria-hidden="true" />
                          <span>{t('nav.logout')}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0B4F32] hover:bg-[#083e27] text-white text-sm font-semibold transition-colors shadow-xs whitespace-nowrap"
                >
                  <User className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{lang === 'si' ? 'පිවිසුම' : 'Login'}</span>
                </Link>
              )}
            </div>

            {/* Mobile / tablet menu toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="btn-icon lg:hidden"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={mobileMenuOpen ? t('ui.common.closeMenu') : t('ui.common.openMenu')}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" aria-hidden="true" /> : <Menu className="w-6 h-6" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile / tablet drawer */}
      {mobileMenuOpen && (
        <div id="mobile-menu" className="lg:hidden border-t border-slate-200 bg-white max-h-[calc(100vh-4rem)] overflow-y-auto animate-fadeIn">
          <nav aria-label={t('ui.nav.primaryNav')} className="max-w-6xl mx-auto px-4 sm:px-6 py-4 space-y-4">
            {user && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <img src={user.avatar} alt="" className="w-10 h-10 rounded-full object-cover shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink truncate">{lang === 'si' ? user.nameSi || user.name : user.name}</p>
                  <p className="text-xs text-ink-muted truncate">{roleLabel}</p>
                </div>
              </div>
            )}

            <div className="space-y-1">
              <NavLink to="/" end className={drawerLinkClass}>
                <Home className="w-5 h-5 text-ink-muted shrink-0" aria-hidden="true" />
                {lang === 'si' ? 'මුල් පිටුව' : t('nav.home')}
              </NavLink>
              <NavLink to="/submit" className={drawerLinkClass}>
                <PlusCircle className="w-5 h-5 text-[#0B4F32] shrink-0" aria-hidden="true" />
                {lang === 'si' ? 'පැමිණිල්ලක් ඉදිරිපත් කරන්න' : t('nav.submitComplaint')}
              </NavLink>
              <NavLink to="/track" className={drawerLinkClass}>
                <Search className="w-5 h-5 text-ink-muted shrink-0" aria-hidden="true" />
                {lang === 'si' ? 'පැමිණිලි තත්වය' : t('nav.trackComplaint')}
              </NavLink>
              <NavLink to="/contact" className={drawerLinkClass}>
                <Phone className="w-5 h-5 text-ink-muted shrink-0" aria-hidden="true" />
                {lang === 'si' ? 'සහාය' : (t('nav.contact') || 'Support')}
              </NavLink>
              <NavLink to="/about" className={drawerLinkClass}>
                <Info className="w-5 h-5 text-ink-muted shrink-0" aria-hidden="true" />
                {lang === 'si' ? 'අප ගැන' : t('nav.about')}
              </NavLink>
              {roleKey === 'citizen' && (
                <>
                  <NavLink to="/citizen/dashboard" className={drawerLinkClass}>
                    <LayoutDashboard className="w-5 h-5 text-ink-muted shrink-0" aria-hidden="true" />
                    {t('nav.dashboard')}
                  </NavLink>
                  <NavLink to="/citizen/my-complaints" className={drawerLinkClass}>
                    <ClipboardList className="w-5 h-5 text-ink-muted shrink-0" aria-hidden="true" />
                    {t('nav.myComplaints')}
                  </NavLink>
                </>
              )}
            </div>

            {isStaff ? (
              <div className="pt-3 border-t border-slate-200 space-y-1">
                <p className="px-3 text-xs font-semibold text-ink-muted uppercase tracking-wider">{t('ui.nav.staffPortals')}</p>
                {canAny(['complaints.update', 'complaints.view_all']) && (
                  <NavLink to="/officer/dashboard" className={drawerLinkClass}>
                    <ClipboardList className="w-5 h-5 text-ink-muted shrink-0" aria-hidden="true" />
                    {t('nav.officerPortal')}
                  </NavLink>
                )}
                {can('complaints.verify') && (
                  <NavLink to="/officer/verification" className={drawerLinkClass}>
                    <ShieldCheck className="w-5 h-5 text-ink-muted shrink-0" aria-hidden="true" />
                    {t('officer.antiSpamHub')}
                  </NavLink>
                )}
                {can('analytics.view') && (
                  <NavLink to="/chairman/dashboard" className={drawerLinkClass}>
                    <BarChart3 className="w-5 h-5 text-ink-muted shrink-0" aria-hidden="true" />
                    {t('nav.chairmanPortal')}
                  </NavLink>
                )}
                {canAny(['staff.manage', 'staff.view']) && (
                  <NavLink to="/admin/staff" className={drawerLinkClass}>
                    <Users className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                    {lang === 'si' ? 'කාර්ය මණ්ඩල ප්‍රවේශ පාලනය' : 'Staff & Access Control'}
                  </NavLink>
                )}
              </div>
            ) : (
              <div className="pt-3 border-t border-slate-200 space-y-1">
                <NavLink to="/staff/login" className={drawerLinkClass}>
                  <ShieldCheck className="w-5 h-5 text-ink-muted shrink-0" aria-hidden="true" />
                  {lang === 'si' ? 'කාර්ය මණ්ඩල / පරිපාලක පිවිසුම' : 'Staff & Admin Login'}
                </NavLink>
              </div>
            )}

            <div className="pt-3 border-t border-slate-200 space-y-1">
              <NavLink to="/faq" className={drawerLinkClass}>
                <HelpCircle className="w-5 h-5 text-ink-muted shrink-0" aria-hidden="true" />
                {t('nav.faq')}
              </NavLink>
            </div>

            <div className="pt-3 border-t border-slate-200">
              {user ? (
                <button type="button" onClick={handleLogout} className="btn-secondary w-full text-red-700">
                  <LogOut className="w-5 h-5" aria-hidden="true" />
                  <span>{t('nav.logout')}</span>
                </button>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Link to="/login" className="btn bg-[#0B4F32] text-white hover:bg-[#083e27]">
                    <User className="w-4 h-4 mr-1.5" />
                    <span>{lang === 'si' ? 'පුරවැසි OTP පිවිසුම' : 'Citizen OTP Login'}</span>
                  </Link>
                  <Link to="/staff/login" className="btn-secondary">
                    <ShieldCheck className="w-4 h-4 mr-1.5" />
                    <span>{lang === 'si' ? 'කාර්ය මණ්ඩල පිවිසුම' : 'Staff Login'}</span>
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
