import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useComplaints } from '../../context/ComplaintContext';
import { CATEGORIES, GN_DIVISIONS } from '../../data/gnDivisions';
import { FAQS } from '../../data/faqs';
import { CategoryCard } from '../../components/cards/CategoryCard';
import { FaqList } from '../../components/common/FaqList';
import { isResolved, averageResolutionDays } from '../../utils/lookups';
import { formatNumber } from '../../utils/formatters';
import {
  PlusCircle, Search, ShieldCheck, CheckCircle2, Phone, ArrowRight,
  FileCheck, Lightbulb, Trash2, Droplets, Trees, MoreHorizontal
} from 'lucide-react';
import heroBg from '../../assets/hero-bg.jpg';

// Custom Road Icon for "Road Issues"
const RoadIcon = ({ className, style }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    style={style}
    aria-hidden="true"
  >
    <path d="M4 19L8.5 5h7L20 19" />
    <line x1="12" y1="8" x2="12" y2="10" />
    <line x1="12" y1="14" x2="12" y2="16" />
  </svg>
);

const HERO_CATEGORIES = [
  {
    id: 'street-light',
    titleSi: 'වීදි ලාම්පු ගැටලු',
    titleEn: 'Street Light',
    icon: Lightbulb,
    iconColor: '#D97706',
    bgColor: '#FEF3C7',
  },
  {
    id: 'garbage',
    titleSi: 'කසළ එකතු කිරීම',
    titleEn: 'Garbage Collection',
    icon: Trash2,
    iconColor: '#16A34A',
    bgColor: '#DCFCE7',
  },
  {
    id: 'road-damage',
    titleSi: 'මාර්ග ගැටලු',
    titleEn: 'Road Issues',
    icon: RoadIcon,
    iconColor: '#334155',
    bgColor: '#F1F5F9',
  },
  {
    id: 'drainage',
    titleSi: 'කාණු / ජල ගැටලු',
    titleEn: 'Drainage / Water',
    icon: Droplets,
    iconColor: '#0284C7',
    bgColor: '#E0F2FE',
  },
  {
    id: 'tree-safety',
    titleSi: 'ගස් / ආරක්ෂාව',
    titleEn: 'Tree & Safety',
    icon: Trees,
    iconColor: '#059669',
    bgColor: '#D1FAE5',
  },
  {
    id: 'other',
    titleSi: 'වෙනත්',
    titleEn: 'Other',
    icon: MoreHorizontal,
    iconColor: '#0D9488',
    bgColor: '#CCFBF1',
  },
];

export const HomePage = () => {
  const { lang, t } = useLanguage();
  const { complaints } = useComplaints();

  // Live figures from the demo data (no invented numbers)
  const total = complaints.length;
  const resolvedRate = total ? (complaints.filter(isResolved).length / total) * 100 : 0;
  const avgDays = averageResolutionDays(complaints);

  const steps = [
    { n: 1, title: t('home.step1Title'), desc: t('home.step1Desc'), icon: FileCheck, note: t('ui.home.photosOptional') },
    { n: 2, title: t('home.step2Title'), desc: t('home.step2Desc'), icon: ShieldCheck, note: t('ui.home.fieldOfficer') },
    { n: 3, title: t('home.step3Title'), desc: t('home.step3Desc'), icon: CheckCircle2, note: t('ui.home.liveTracking') }
  ];

  const stats = [
    { value: formatNumber(total, lang), label: t('home.totalComplaints') },
    { value: `${formatNumber(resolvedRate, lang)}%`, label: t('home.resolvedRate') },
    { value: avgDays === null ? '—' : `${formatNumber(avgDays, lang, 1)} ${t('ui.common.days')}`, label: t('home.avgResolution') },
    { value: formatNumber(GN_DIVISIONS.length, lang), label: t('home.activeDivisions') }
  ];

  return (
    <div>
      {/* 2. FULL-WIDTH EDGE-TO-EDGE HERO BANNER */}
      <section className="relative w-full overflow-hidden bg-[#063721] text-white">
        {/* Background scenic greenery image */}
        <div className="absolute inset-0 z-0">
          <img
            src={heroBg}
            alt="Mathugama scenic landscape"
            className="w-full h-full object-cover object-center lg:object-[center_35%]"
          />
          {/* Left-to-right dark forest green gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#063721]/95 via-[#09472B]/80 to-[#09472B]/25" />
          {/* Subtle bottom vignette to blend smoothly */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#063721]/80 via-transparent to-black/10 pointer-events-none" />
        </div>

        {/* Hero Top Content: Left Column (5 cols) & Right Floating 3x2 Grid (7 cols) */}
        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 pt-8 sm:pt-14 pb-6 sm:pb-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
          {/* Left Column (5 cols) */}
          <div className="lg:col-span-5 text-white space-y-3 sm:space-y-5 text-center lg:text-left">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-[#D9F99D] tracking-tight leading-none uppercase drop-shadow-sm">
              SMART<br />MATHUGAMA
            </h1>
            <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-white leading-snug font-sinhala drop-shadow-sm">
              මතුගම ජනතා සේවා පැමිණිලි කළමනාකරණ පද්ධතිය
            </p>
            <p className="text-sm sm:text-lg text-emerald-100/90 font-medium leading-relaxed drop-shadow-xs">
              Smart Citizen Complaint Management System
            </p>
          </div>

          {/* Right Column (7 cols) – Floating 3x2 Category Grid */}
          <div className="lg:col-span-7 flex justify-center lg:justify-end">
            <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4 max-w-2xl">
              {HERO_CATEGORIES.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/submit?category=${cat.id}`}
                  className="bg-white/95 hover:bg-white rounded-xl shadow-lg hover:shadow-xl p-3 sm:p-5 flex flex-col items-center justify-center text-center transition-all duration-200 hover:-translate-y-1 group border border-white/60 min-h-[106px] sm:min-h-[130px]"
                >
                  <span
                    className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0 mb-2 transition-transform duration-200 group-hover:scale-110"
                    style={{ backgroundColor: cat.bgColor }}
                    aria-hidden="true"
                  >
                    <cat.icon className="w-5 h-5 sm:w-6 sm:h-6" style={{ color: cat.iconColor }} />
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-[#0A5C36] transition-colors leading-tight">
                    {cat.titleSi}
                  </span>
                  <span className="text-[11px] sm:text-xs text-slate-500 font-medium mt-1 leading-tight">
                    {cat.titleEn}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* 3. BOTTOM CENTERED DUAL ACTION BUTTONS (INSIDE HERO BANNER) */}
        <div className="relative z-10 w-full max-w-2xl mx-auto px-4 sm:px-6 pt-4 pb-12 sm:pb-16 flex flex-col sm:flex-row gap-4 justify-center items-center">
          {/* Left button (Primary): Dark green */}
          <Link
            to="/submit"
            className="w-full sm:w-1/2 flex items-center justify-center gap-3.5 px-6 py-4 rounded-xl sm:rounded-full bg-[#0A5C36] hover:bg-[#08482a] text-white shadow-xl hover:shadow-2xl transition-all duration-200 group text-left min-h-[56px]"
          >
            <PlusCircle className="w-6 h-6 text-white shrink-0 group-hover:scale-110 transition-transform" aria-hidden="true" />
            <div className="flex flex-col leading-tight">
              <span className="text-base font-bold text-white tracking-tight">පැමිණිල්ලක් ඉදිරිපත් කරන්න</span>
              <span className="text-xs text-emerald-100 font-normal">Submit a Complaint</span>
            </div>
          </Link>

          {/* Right button (Secondary): Crisp white */}
          <Link
            to="/track"
            className="w-full sm:w-1/2 flex items-center justify-center gap-3.5 px-6 py-4 rounded-xl sm:rounded-full bg-white hover:bg-slate-50 text-slate-900 shadow-xl hover:shadow-2xl transition-all duration-200 group text-left border border-white/80 min-h-[56px]"
          >
            <Search className="w-6 h-6 text-[#0A5C36] shrink-0 group-hover:scale-110 transition-transform" aria-hidden="true" />
            <div className="flex flex-col leading-tight">
              <span className="text-base font-bold text-slate-900 tracking-tight">පැමිණිලි තත්වය බලන්න</span>
              <span className="text-xs text-slate-500 font-normal">Track Complaint</span>
            </div>
          </Link>
        </div>
      </section>

      {/* LOWER SECTIONS */}
      <div className="space-y-12 sm:space-y-16 py-12 sm:py-16">
        {/* HOW IT WORKS */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8" aria-labelledby="how-heading">
          <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
            <p className="eyebrow">{t('ui.home.stepsEyebrow')}</p>
            <h2 id="how-heading" className="section-title">{t('home.howItWorksTitle')}</h2>
            <p className="lead">{t('home.howItWorksSubtitle')}</p>
          </div>
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {steps.map(({ n, title, desc, icon: Icon, note }) => (
              <li key={n} className="card flex flex-col">
                <span className="w-12 h-12 rounded-full bg-primary-50 text-primary text-xl font-bold flex items-center justify-center" aria-hidden="true">
                  {n}
                </span>
                <h3 className="card-title mt-4">{title}</h3>
                <p className="text-base text-ink-muted mt-2 flex-1">{desc}</p>
                <p className="mt-4 pt-3 border-t border-slate-200 flex items-center gap-2 text-sm font-medium text-primary">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                  {note}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* STATS */}
        <section className="bg-white border-y border-slate-200" aria-labelledby="stats-heading">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
            <div className="text-center mb-8">
              <h2 id="stats-heading" className="section-title">{t('home.statsTitle')}</h2>
              <p className="lead mt-2">{t('ui.home.statsSubtitle')}</p>
            </div>
            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((s) => (
                <div key={s.label} className="rounded-xl bg-primary-50 border border-primary/20 p-4 sm:p-6 text-center flex flex-col-reverse">
                  <dt className="text-sm sm:text-base text-ink-muted">{s.label}</dt>
                  <dd className="text-3xl sm:text-4xl font-bold text-primary mt-1 tabular-nums">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* CATEGORIES */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8" aria-labelledby="services-heading">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
            <div>
              <p className="eyebrow">{t('ui.home.servicesEyebrow')}</p>
              <h2 id="services-heading" className="section-title mt-1">{t('ui.home.servicesTitle')}</h2>
            </div>
            <Link to="/submit" className="btn-ghost -ml-3 sm:ml-0">
              {t('ui.home.fullForm')}
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Link>
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {CATEGORIES.map((cat) => (
              <li key={cat.id}>
                <CategoryCard category={cat} />
              </li>
            ))}
          </ul>
        </section>

        {/* FAQ */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6" aria-labelledby="faq-heading">
          <div className="text-center mb-8 space-y-2">
            <p className="eyebrow">{t('nav.faq')}</p>
            <h2 id="faq-heading" className="section-title">{t('ui.home.faqTitle')}</h2>
          </div>
          <FaqList items={FAQS.filter((f) => f.home)} />
          <div className="text-center mt-6">
            <Link to="/faq" className="btn-secondary">
              {t('ui.home.allFaqs')}
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* CONTACT */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-primary/30 bg-primary-50 p-4 sm:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-ink">{t('ui.home.helpTitle')}</h2>
              <p className="text-base text-ink-muted max-w-xl">{t('ui.home.helpBody')}</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <a href="tel:0342247220" className="btn-primary btn-lg">
                <Phone className="w-5 h-5" aria-hidden="true" />
                <span>034 224 7220</span>
              </a>
              <Link to="/contact" className="btn-secondary btn-lg">{t('ui.home.officeDetails')}</Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
