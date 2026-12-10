import { CATEGORIES, DEPARTMENTS, GN_DIVISIONS, STATUS_CONFIG } from '../data/gnDivisions';

export const getCategory = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];

export const getDepartment = (id) => DEPARTMENTS.find((d) => d.id === id) || DEPARTMENTS[DEPARTMENTS.length - 1];

export const getGnDivision = (id) => GN_DIVISIONS.find((g) => g.id === id) || null;

export const getStatus = (status) => STATUS_CONFIG[status] || STATUS_CONFIG.submitted;

/** Pick the Sinhala or English field of a bilingual record, e.g. pick(cat, 'name', lang). */
export const pick = (record, base, lang) => {
  if (!record) return '';
  const si = record[`${base}Si`];
  const en = record[`${base}En`];
  return lang === 'si' ? si || en || '' : en || si || '';
};

export const RESOLVED_STATUSES = ['resolved', 'closed'];
export const ACTIVE_STATUSES = ['under_review', 'verified', 'assigned', 'in_progress', 'reopened', 'info_required'];

export const isResolved = (c) => RESOLVED_STATUSES.includes(c.status);

/** Open complaints older than `days` days. */
export const isOverdue = (c, days = 4) => {
  if (isResolved(c) || c.status === 'rejected') return false;
  const diffDays = (Date.now() - new Date(c.submittedAt).getTime()) / (1000 * 3600 * 24);
  return diffDays >= days;
};

/** Resolution time in days, using the first resolved/closed timeline entry. */
export const resolutionDays = (c) => {
  const done = (c.timeline || []).find((e) => RESOLVED_STATUSES.includes(e.status));
  if (!done) return null;
  const diff = (new Date(done.timestamp).getTime() - new Date(c.submittedAt).getTime()) / (1000 * 3600 * 24);
  return diff >= 0 ? diff : null;
};

export const averageResolutionDays = (list) => {
  const values = list.map(resolutionDays).filter((v) => v !== null);
  if (values.length === 0) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
};
