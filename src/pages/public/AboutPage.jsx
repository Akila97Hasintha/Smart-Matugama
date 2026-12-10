import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { CouncilEmblem } from '../../components/common/CouncilEmblem';
import { Users, Target, Smartphone, PlusCircle } from 'lucide-react';

export const AboutPage = () => {
  const { t } = useLanguage();

  const blocks = [
    { icon: Target, title: t('ui.about.visionTitle'), body: t('ui.about.vision') },
    { icon: Users, title: t('ui.about.missionTitle'), body: t('ui.about.mission') }
  ];

  return (
    <div className="page-container-narrow space-y-8">
      <header className="text-center space-y-4">
        <CouncilEmblem className="w-16 h-16 mx-auto" />
        <h1 className="page-title">{t('ui.about.title')}</h1>
        <p className="lead max-w-2xl mx-auto">{t('ui.about.intro')}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {blocks.map(({ icon: Icon, title, body }) => (
          <section key={title} className="card">
            <span className="w-12 h-12 rounded-lg bg-primary-50 text-primary flex items-center justify-center" aria-hidden="true">
              <Icon className="w-6 h-6" />
            </span>
            <h2 className="card-title mt-4">{title}</h2>
            <p className="text-base text-ink-muted mt-2">{body}</p>
          </section>
        ))}
      </div>

      <section className="card space-y-3">
        <h2 className="text-xl font-semibold text-ink flex items-center gap-2">
          <Smartphone className="w-6 h-6 text-primary" aria-hidden="true" />
          {t('ui.about.purposeTitle')}
        </h2>
        <p className="text-base text-ink-muted">{t('ui.about.purpose')}</p>
        <div className="pt-2">
          <Link to="/complaint/new" className="btn-primary">
            <PlusCircle className="w-5 h-5" aria-hidden="true" />
            {t('actions.submitAComplaint')}
          </Link>
        </div>
      </section>
    </div>
  );
};
