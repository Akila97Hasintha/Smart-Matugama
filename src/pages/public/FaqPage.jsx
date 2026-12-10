import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { FAQS } from '../../data/faqs';
import { FaqList } from '../../components/common/FaqList';
import { PageHeader } from '../../components/ui/PageHeader';
import { Phone } from 'lucide-react';

export const FaqPage = () => {
  const { t } = useLanguage();

  return (
    <div className="page-container-narrow space-y-8">
      <PageHeader title={t('ui.faq.title')} subtitle={t('ui.faq.subtitle')} />

      <FaqList items={FAQS} defaultOpen={FAQS[0].id} />

      <section className="card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="card-title">{t('ui.faq.stillNeedHelp')}</h2>
          <p className="text-base text-ink-muted mt-1">{t('ui.faq.contactBody')}</p>
        </div>
        <Link to="/contact" className="btn-primary shrink-0">
          <Phone className="w-5 h-5" aria-hidden="true" />
          {t('nav.contact')}
        </Link>
      </section>
    </div>
  );
};
