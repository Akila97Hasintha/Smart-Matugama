import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { CouncilEmblem } from '../../components/common/CouncilEmblem';
import { PageHeader } from '../../components/ui/PageHeader';
import { Field } from '../../components/ui/Field';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, Info } from 'lucide-react';

const EMPTY = { name: '', phone: '', subject: '', message: '' };

export const ContactPage = () => {
  const { t } = useLanguage();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = t('ui.contact.errName');
    if (!form.phone.trim()) errs.phone = t('ui.contact.errPhone');
    if (!form.subject.trim()) errs.subject = t('ui.contact.errSubject');
    if (!form.message.trim()) errs.message = t('ui.contact.errMessage');
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSubmitted(true);
    setForm(EMPTY);
  };

  const phones = [
    { number: '0342247220', display: '034 224 7220', label: t('ui.contact.phoneMain') },
    { number: '0342247221', display: '034 224 7221', label: t('ui.contact.phoneTech') },
    { number: '0342247222', display: '034 224 7222', label: t('ui.contact.phoneHealth') }
  ];

  return (
    <div className="page-container space-y-8">
      <PageHeader title={t('ui.contact.title')} subtitle={t('ui.contact.subtitle')} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Office details */}
        <section className="lg:col-span-5 card space-y-6" aria-labelledby="office-heading">
          <div className="flex items-center gap-3">
            <CouncilEmblem className="w-12 h-12 shrink-0" />
            <div>
              <h2 id="office-heading" className="card-title">{t('councilName')}</h2>
              <p className="text-sm text-ink-muted">{t('ui.contact.mainOffice')}</p>
            </div>
          </div>

          <dl className="space-y-5 text-base">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <dt className="font-semibold text-ink">{t('ui.contact.addressLabel')}</dt>
                <dd className="text-ink-muted">{t('ui.footer.address')}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <dt className="font-semibold text-ink">{t('ui.contact.phonesLabel')}</dt>
                {phones.map((p) => (
                  <dd key={p.number}>
                    <a href={`tel:${p.number}`} className="inline-flex flex-wrap items-center gap-x-2 min-h-[44px] text-ink-muted hover:text-primary">
                      <span className="font-semibold text-primary underline underline-offset-2">{p.display}</span>
                      <span>{p.label}</span>
                    </a>
                  </dd>
                ))}
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0">
                <dt className="font-semibold text-ink">{t('ui.contact.emailLabel')}</dt>
                <dd><a href="mailto:info@matugama.ps.gov.lk" className="link break-all">info@matugama.ps.gov.lk</a></dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <dt className="font-semibold text-ink">{t('ui.contact.hoursLabel')}</dt>
                <dd className="text-ink-muted">{t('ui.contact.hoursWeek')}</dd>
                <dd className="text-ink-muted">{t('ui.contact.hoursCounter')}</dd>
              </div>
            </div>
          </dl>
        </section>

        {/* Inquiry form */}
        <section className="lg:col-span-7 card space-y-5" aria-labelledby="form-heading">
          <div>
            <h2 id="form-heading" className="card-title">{t('ui.contact.formTitle')}</h2>
            <p className="text-base text-ink-muted mt-1">
              {t('ui.contact.formNote')}{' '}
              <Link to="/complaint/new" className="link">{t('nav.submitComplaint')}</Link>
            </p>
          </div>

          {submitted ? (
            <div className="space-y-4">
              <div className="alert-info" role="status">
                <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{t('ui.contact.sent')}</span>
              </div>
              <button type="button" onClick={() => setSubmitted(false)} className="btn-secondary">
                {t('ui.contact.sendAnother')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Field label={t('ui.contact.name')} required error={errors.name}>
                  <input type="text" autoComplete="name" value={form.name} onChange={(e) => update('name', e.target.value)} placeholder={t('ui.contact.namePlaceholder')} className="input" />
                </Field>
                <Field label={t('ui.contact.phone')} required error={errors.phone}>
                  <input type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} placeholder="07X XXX XXXX" className="input" />
                </Field>
              </div>
              <Field label={t('ui.contact.subject')} required error={errors.subject}>
                <input type="text" value={form.subject} onChange={(e) => update('subject', e.target.value)} placeholder={t('ui.contact.subjectPlaceholder')} className="input" />
              </Field>
              <Field label={t('ui.contact.message')} required error={errors.message}>
                <textarea rows={5} value={form.message} onChange={(e) => update('message', e.target.value)} placeholder={t('ui.contact.messagePlaceholder')} className="textarea" />
              </Field>
              <p className="text-sm text-ink-muted flex items-start gap-2">
                <Info className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                {t('ui.contact.demoNote')}
              </p>
              <button type="submit" className="btn-primary w-full sm:w-auto">
                <Send className="w-5 h-5" aria-hidden="true" />
                {t('ui.contact.send')}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};
