const locale = (lang) => (lang === 'si' ? 'si-LK' : 'en-GB');

export const formatDate = (dateString, lang = 'si') => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString(locale(lang), {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const formatDateTime = (dateString, lang = 'si') => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleString(locale(lang), {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatComplaintId = (id) => {
  return (id || '').toUpperCase().trim();
};

export const formatNumber = (value, lang = 'si', digits = 0) =>
  Number(value || 0).toLocaleString(locale(lang), { maximumFractionDigits: digits, minimumFractionDigits: digits });
