import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';
import { normalizePhone } from '../../services/localBackend';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { PageHeader } from '../../components/ui/PageHeader';
import { CategoryIcon } from '../../components/ui/CategoryIcon';
import { CATEGORIES, STATUS_CONFIG } from '../../data/gnDivisions';
import { getCategory, pick } from '../../utils/lookups';
import { formatDate } from '../../utils/formatters';
import { Search, PlusCircle, MapPin, ChevronRight, ArrowUpDown, SearchX } from 'lucide-react';

export const MyComplaintsPage = () => {
  const { lang, t } = useLanguage();
  const { user } = useAuth();
  const { complaints } = useComplaints();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [sortOrder, setSortOrder] = useState('desc');

  const userPhoneNorm = normalizePhone(user?.phone || '');
  const ownComplaints = complaints.filter(
    (c) => !userPhoneNorm || normalizePhone(c.citizenPhone) === userPhoneNorm
  );

  const term = searchTerm.trim().toLowerCase();
  const filtered = ownComplaints
    .filter((c) => {
      const matchesSearch =
        !term ||
        [c.id, c.titleEn, c.titleSi, c.road, c.village].some((v) => (v || '').toLowerCase().includes(term));
      const matchesCategory = selectedCategory === 'all' || c.category === selectedCategory;
      const matchesStatus = selectedStatus === 'all' || c.status === selectedStatus;
      return matchesSearch && matchesCategory && matchesStatus;
    })
    .sort((a, b) => {
      const diff = new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
      return sortOrder === 'desc' ? -diff : diff;
    });

  return (
    <div className="page-container space-y-6">
      <PageHeader
        title={t('nav.myComplaints')}
        subtitle={t('ui.myComplaints.subtitle')}
        actions={
          <Link to="/complaint/new" className="btn-primary">
            <PlusCircle className="w-5 h-5" aria-hidden="true" />
            <span>{t('actions.submitAComplaint')}</span>
          </Link>
        }
      />

      <section className="card" aria-label={t('ui.common.filters')}>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5">
            <label htmlFor="mc-search" className="field-label">{t('actions.search')}</label>
            <div className="relative">
              <Search className="w-5 h-5 text-ink-subtle absolute left-3.5 top-[14px] pointer-events-none" aria-hidden="true" />
              <input
                id="mc-search"
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t('ui.myComplaints.searchPlaceholder')}
                className="input input-with-icon"
              />
            </div>
          </div>
          <div className="md:col-span-3">
            <label htmlFor="mc-cat" className="field-label">{t('complaintForm.complaintCategory')}</label>
            <select id="mc-cat" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="select">
              <option value="all">{t('chairman.filters.allCategories')}</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{pick(c, 'name', lang)}</option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label htmlFor="mc-status" className="field-label">{t('officer.tableHeaders.status')}</label>
            <select id="mc-status" value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} className="select">
              <option value="all">{t('ui.myComplaints.allStatuses')}</option>
              {Object.values(STATUS_CONFIG).map((s) => (
                <option key={s.key} value={s.key}>{lang === 'si' ? s.labelSi : s.labelEn}</option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <button
              type="button"
              onClick={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
              className="btn-secondary w-full min-h-[48px]"
              aria-label={`${t('ui.myComplaints.sort')}: ${sortOrder === 'desc' ? t('ui.myComplaints.newest') : t('ui.myComplaints.oldest')}`}
            >
              <ArrowUpDown className="w-5 h-5" aria-hidden="true" />
              <span>{sortOrder === 'desc' ? t('ui.myComplaints.newest') : t('ui.myComplaints.oldest')}</span>
            </button>
          </div>
        </div>
      </section>

      <p className="text-sm text-ink-muted" aria-live="polite">
        {t('ui.myComplaints.results').replace('{n}', filtered.length)}
      </p>

      {filtered.length === 0 ? (
        <div className="card text-center space-y-2">
          <SearchX className="w-10 h-10 text-ink-subtle mx-auto" aria-hidden="true" />
          <h2 className="card-title">{t('ui.common.noResults')}</h2>
          <p className="text-base text-ink-muted">{t('ui.common.tryAdjusting')}</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((complaint) => {
            const cat = getCategory(complaint.category);
            return (
              <li key={complaint.id}>
                <Link
                  to={`/track?id=${complaint.id}`}
                  className="card-interactive flex flex-col sm:flex-row sm:items-center gap-4"
                >
                  <span className="flex items-start gap-4 flex-1 min-w-0">
                    <CategoryIcon categoryId={complaint.category} size="md" />
                    <span className="min-w-0 space-y-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-semibold text-ink">{complaint.id}</span>
                        <PriorityBadge priority={complaint.urgency} size="sm" />
                        <span className="meta">{formatDate(complaint.submittedAt, lang)}</span>
                      </span>
                      <span className="block text-lg font-semibold text-ink break-words">{pick(complaint, 'title', lang)}</span>
                      <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-muted">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" aria-hidden="true" />
                          {complaint.village}, {complaint.road}
                        </span>
                        <span>{pick(cat, 'name', lang)}</span>
                      </span>
                    </span>
                  </span>
                  <span className="flex items-center justify-between sm:justify-end gap-3 pt-3 sm:pt-0 border-t sm:border-0 border-slate-200">
                    <StatusBadge status={complaint.status} />
                    <span className="flex items-center gap-1 text-sm font-semibold text-primary">
                      {t('actions.viewDetails')}
                      <ChevronRight className="w-5 h-5" aria-hidden="true" />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
