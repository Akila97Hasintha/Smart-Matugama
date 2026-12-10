import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useDismiss } from '../../hooks/useDismiss';
import { CouncilEmblem } from './CouncilEmblem';
import {
  Menu, X, User, LogOut, LayoutDashboard, PlusCircle, Search, ShieldCheck,
  BarChart3, ChevronDown, ClipboardList, Info, Phone, HelpCircle, Home, Trees
} from 'lucide-react';

const dashboardFor = (role) =>
  role === 'officer' ? '/officer/dashboard' : role === 'chairman' ? '/chairman/dashboard' : '/citizen/dashboard';

export const Navbar = () => {
  const { lang, toggleLanguage, t } = useLanguage();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  useDismiss(userMenuRef, () => setUserMenuOpen(false), userMenuOpen);

  // Close menus whenever the page changes
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const roleLabel = user ? t(`ui.roles.${user.role}`) : t('ui.roles.guest');

  const desktopLinks = [
    { to: '/', label: lang === 'si' ? 'මුල් පිටුව' : t('nav.home'), end: true },
    { to: '/submit', label: lang === 'si' ? 'පැමිණිල්ලක් ඉදිරිපත් කරන්න' : t('nav.submitComplaint') },
    { to: '/track', label: lang === 'si' ? 'පැමිණිලි තත්වය' : t('nav.trackComplaint') },
    { to: '/contact', label: lang === 'si' ? 'සහාය' : (t('nav.contact') || 'Support') },
    { to: '/about', label: lang === 'si' ? 'අප ගැන' : t('nav.about') },
    ...(user ? [{ to: dashboardFor(user.role), label: user.role === 'citizen' ? t('nav.dashboard') : user.role === 'officer' ? t('nav.officerPortal') : t('nav.chairmanPortal') }] : [])
  ];

  const desktopLinkClass = ({ isActive }) =>
    `inline-flex items-center min-h-[50px] px-3.5 text-[15px] font-semibold border-b-[3px] transition-colors whitespace-nowrap ${
      isActive
        ? 'border-[#0B4F32] text-[#0B4F32]'
        : 'border-transparent text-slate-700 hover:text-[#0B4F32] hover:border-slate-300'
    }`;

  const drawerLinkClass = ({ isActive }) =>
    `flex items-center gap-3 min-h-[48px] px-3 rounded-lg text-base font-medium whitespace-nowrap ${
      isActive ? 'bg-primary-50 text-primary' : 'text-ink hover:bg-slate-100'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-2xs">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 h-18 whitespace-nowrap">
          {/* Left side: Sri Lankan Emblem + stacked title + subtle divider + stacked green SMART MATHUGAMA */}
          <div className="flex items-center shrink-0">
            <Link to="/" className="flex items-center gap-2.5 min-h-[44px]">
              <CouncilEmblem className="w-10 h-10 lg:w-11 lg:h-11 shrink-0" />
              <div className="flex flex-col justify-center leading-tight">
                <span className="text-sm lg:text-base font-bold text-slate-900 whitespace-nowrap">
                  {lang === 'si' ? 'මතුගම ප්‍රාදේශීය සභාව' : 'Matugama Pradeshiya Sabha'}
                </span>
                <span className="text-xs text-slate-500 font-medium whitespace-nowrap">
                  {lang === 'si' ? 'Matugama Pradeshiya Sabha' : 'Western Province'}
                </span>
              </div>
            </Link>

            {/* Subtle vertical divider */}
            <div className="h-8 w-px bg-slate-300 mx-3 sm:mx-4 shrink-0" aria-hidden="true" />

            {/* Stacked bold green SMART MATHUGAMA */}
            <Link to="/" className="flex items-center gap-1.5 min-h-[44px]">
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

          {/* Center navigation links */}
          <nav aria-label={t('ui.nav.primaryNav')} className="hidden lg:flex items-center self-stretch gap-1 xl:gap-2">
            {desktopLinks.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={desktopLinkClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Right side: Language pill toggle & Login / Profile pill */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Compact pill / segmented language toggle */}
            <div className="inline-flex items-center rounded-full bg-slate-100 p-0.5 border border-slate-200 text-xs font-semibold whitespace-nowrap">
              <button
                type="button"
                onClick={() => lang !== 'si' && toggleLanguage()}
                className={`px-3 py-1 rounded-full transition-colors whitespace-nowrap ${
                  lang === 'si' ? 'bg-[#0B4F32] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
                aria-label="Switch to Sinhala"
              >
                සිංහල
              </button>
              <button
                type="button"
                onClick={() => lang !== 'en' && toggleLanguage()}
                className={`px-3 py-1 rounded-full transition-colors whitespace-nowrap ${
                  lang === 'en' ? 'bg-[#0B4F32] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
                aria-label="Switch to English"
              >
                English
              </button>
            </div>

            {/* Primary dark green Login button / User menu */}
            <div className="hidden sm:block">
              {user ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((v) => !v)}
                    aria-expanded={userMenuOpen}
                    aria-haspopup="menu"
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#0B4F32] hover:bg-[#083e27] text-white text-sm font-semibold transition-colors shadow-xs whitespace-nowrap"
                  >
                    <User className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate max-w-[120px]">{user.name || roleLabel}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-white/80 shrink-0" aria-hidden="true" />
                  </button>

                  {userMenuOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-elevated border border-slate-200 py-2 animate-fadeIn z-50"
                    >
                      <div className="px-4 py-2 border-b border-slate-200">
                        <p className="font-semibold text-ink truncate">{user.name}</p>
                        <p className="text-sm text-ink-muted">{user.phone}</p>
                        <span className="badge mt-2 bg-primary-50 border-primary/30 text-primary">{roleLabel}</span>
                      </div>
                      <div className="py-1">
                        <Link
                          role="menuitem"
                          to={dashboardFor(user.role)}
                          className="flex items-center gap-3 min-h-[44px] px-4 text-base text-ink hover:bg-slate-100"
                        >
                          <LayoutDashboard className="w-5 h-5 text-ink-muted" aria-hidden="true" />
                          <span>
                            {user.role === 'citizen'
                              ? t('nav.dashboard')
                              : user.role === 'officer'
                              ? t('nav.officerPortal')
                              : t('nav.chairmanPortal')}
                          </span>
                        </Link>
                        {user.role === 'citizen' && (
                          <Link
                            role="menuitem"
                            to="/citizen/my-complaints"
                            className="flex items-center gap-3 min-h-[44px] px-4 text-base text-ink hover:bg-slate-100"
                          >
                            <ClipboardList className="w-5 h-5 text-ink-muted" aria-hidden="true" />
                            <span>{t('nav.myComplaints')}</span>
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
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#0B4F32] hover:bg-[#083e27] text-white text-sm font-semibold transition-colors shadow-xs whitespace-nowrap"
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
              <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
                <img src={user.avatar} alt="" className="w-10 h-10 rounded-full object-cover" />
                <div className="min-w-0">
                  <p className="font-semibold text-ink truncate">{user.name}</p>
                  <p className="text-sm text-ink-muted">{roleLabel}</p>
                </div>
              </div>
            )}

            <div className="space-y-1">
              <NavLink to="/" end className={drawerLinkClass}>
                <Home className="w-5 h-5 text-ink-muted" aria-hidden="true" />
                {lang === 'si' ? 'මුල් පිටුව' : t('nav.home')}
              </NavLink>
              <NavLink to="/submit" className={drawerLinkClass}>
                <PlusCircle className="w-5 h-5 text-[#0B4F32]" aria-hidden="true" />
                {lang === 'si' ? 'පැමිණිල්ලක් ඉදිරිපත් කරන්න' : t('nav.submitComplaint')}
              </NavLink>
              <NavLink to="/track" className={drawerLinkClass}>
                <Search className="w-5 h-5 text-ink-muted" aria-hidden="true" />
                {lang === 'si' ? 'පැමිණිලි තත්වය' : t('nav.trackComplaint')}
              </NavLink>
              <NavLink to="/contact" className={drawerLinkClass}>
                <Phone className="w-5 h-5 text-ink-muted" aria-hidden="true" />
                {lang === 'si' ? 'සහාය' : (t('nav.contact') || 'Support')}
              </NavLink>
              <NavLink to="/about" className={drawerLinkClass}>
                <Info className="w-5 h-5 text-ink-muted" aria-hidden="true" />
                {lang === 'si' ? 'අප ගැන' : t('nav.about')}
              </NavLink>
              {user?.role === 'citizen' && (
                <>
                  <NavLink to="/citizen/dashboard" className={drawerLinkClass}>
                    <LayoutDashboard className="w-5 h-5 text-ink-muted" aria-hidden="true" />
                    {t('nav.dashboard')}
                  </NavLink>
                  <NavLink to="/citizen/my-complaints" className={drawerLinkClass}>
                    <ClipboardList className="w-5 h-5 text-ink-muted" aria-hidden="true" />
                    {t('nav.myComplaints')}
                  </NavLink>
                </>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-1">
              <p className="px-3 text-sm font-semibold text-ink-muted">{t('ui.nav.staffPortals')}</p>
              <NavLink to="/officer/dashboard" className={drawerLinkClass}>
                <ShieldCheck className="w-5 h-5 text-ink-muted" aria-hidden="true" />
                {t('nav.officerPortal')}
              </NavLink>
              <NavLink to="/chairman/dashboard" className={drawerLinkClass}>
                <BarChart3 className="w-5 h-5 text-ink-muted" aria-hidden="true" />
                {t('nav.chairmanPortal')}
              </NavLink>
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-1">
              <NavLink to="/faq" className={drawerLinkClass}>
                <HelpCircle className="w-5 h-5 text-ink-muted" aria-hidden="true" />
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
                    <span>{lang === 'si' ? 'පිවිසුම' : t('nav.login')}</span>
                  </Link>
                  <Link to="/register" className="btn-secondary">{t('nav.register')}</Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
