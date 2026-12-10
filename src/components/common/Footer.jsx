import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { CouncilEmblem } from './CouncilEmblem';
import { Phone, Mail, MapPin } from 'lucide-react';

const HOTLINES = [
  { key: 'suwaSeriya', number: '1990' },
  { key: 'police', number: '119' },
  { key: 'ceb', number: '1987' },
  { key: 'disaster', number: '117' }
];

export const Footer = () => {
  const { t } = useLanguage();

  const linkClass = 'inline-flex items-center min-h-[44px] text-slate-200 hover:text-white underline-offset-2 hover:underline';

  return (
    <footer className="bg-ink text-slate-300 pt-10 pb-28 md:pb-10 on-dark">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-slate-700">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <CouncilEmblem className="w-12 h-12 shrink-0" />
              <div>
                <h2 className="text-base font-semibold text-white">{t('councilName')}</h2>
                <p className="text-sm text-slate-300">{t('ui.footer.district')}</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed">{t('ui.footer.about')}</p>
          </div>

          <nav aria-labelledby="footer-links">
            <h2 id="footer-links" className="text-base font-semibold text-white mb-2">{t('ui.footer.quickLinks')}</h2>
            <ul className="text-base">
              <li><Link to="/" className={linkClass}>{t('nav.home')}</Link></li>
              <li><Link to="/complaint/new" className={linkClass}>{t('nav.submitComplaint')}</Link></li>
              <li><Link to="/track" className={linkClass}>{t('nav.trackComplaint')}</Link></li>
              <li><Link to="/faq" className={linkClass}>{t('nav.faq')}</Link></li>
              <li><Link to="/officer/dashboard" className={linkClass}>{t('nav.officerPortal')}</Link></li>
              <li><Link to="/chairman/dashboard" className={linkClass}>{t('nav.chairmanPortal')}</Link></li>
            </ul>
          </nav>

          <div>
            <h2 className="text-base font-semibold text-white mb-2">{t('ui.footer.office')}</h2>
            <ul className="space-y-3 text-base">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{t('ui.footer.address')}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-emerald-300 shrink-0" aria-hidden="true" />
                <a href="tel:0342247220" className={linkClass}>034 224 7220</a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-emerald-300 shrink-0" aria-hidden="true" />
                <a href="mailto:info@matugama.ps.gov.lk" className={`${linkClass} break-all`}>info@matugama.ps.gov.lk</a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-base font-semibold text-white mb-3">{t('ui.footer.emergency')}</h2>
            <ul className="grid grid-cols-2 gap-3">
              {HOTLINES.map((h) => (
                <li key={h.key}>
                  <a
                    href={`tel:${h.number}`}
                    className="block rounded-lg border border-slate-600 bg-slate-800 p-3 min-h-[44px] hover:border-slate-400"
                  >
                    <span className="block text-sm text-slate-300">{t(`ui.footer.${h.key}`)}</span>
                    <span className="block text-lg font-semibold text-white">{h.number}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-sm text-slate-300">
          <p>{t('ui.footer.copyright')}</p>
          <p className="md:text-right">{t('ui.footer.disclaimer')}</p>
        </div>
      </div>
    </footer>
  );
};
