import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Navbar } from '../common/Navbar';
import { Footer } from '../common/Footer';
import { MobileBottomNav } from '../common/MobileBottomNav';
import { PrototypeNoticeBanner } from '../common/PrototypeNoticeBanner';

export const MainLayout = ({ children }) => {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] btn-primary"
      >
        {t('ui.common.skipToContent')}
      </a>
      <PrototypeNoticeBanner />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 pb-20 md:pb-0 focus:outline-none">
        {children}
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
};
