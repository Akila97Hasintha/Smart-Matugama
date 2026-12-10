import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { MapPin, Navigation, CheckCircle2 } from 'lucide-react';

// Simulated map extent around Matugama town
const NORTH = 6.54;
const WEST = 80.095;
const LAT_SPAN = 0.035; // ~4 km
const LNG_SPAN = 0.045; // ~5 km

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

export const MapPinPicker = ({ coords, onChange, landmark }) => {
  const { t } = useLanguage();
  const [gpsSimulated, setGpsSimulated] = useState(false);
  const current = coords || { lat: 6.5218, lng: 80.1147 };

  const handleMapClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    onChange({
      lat: Number((NORTH - y * LAT_SPAN).toFixed(4)),
      lng: Number((WEST + x * LNG_SPAN).toFixed(4))
    });
    setGpsSimulated(false);
  };

  const simulateGps = () => {
    setGpsSimulated(true);
    onChange({ lat: 6.5224, lng: 80.1158 });
  };

  const left = clamp(((current.lng - WEST) / LNG_SPAN) * 100, 6, 94);
  const top = clamp(((NORTH - current.lat) / LAT_SPAN) * 100, 12, 92);

  const label = 'absolute bg-white/95 border border-slate-300 px-2 py-0.5 rounded text-caption text-ink pointer-events-none whitespace-nowrap';

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-ink flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary" aria-hidden="true" />
            {t('complaintForm.mapPinTitle')}
            <span className="font-normal text-ink-muted">({t('ui.common.optional')})</span>
          </h3>
          <p className="text-sm text-ink-muted mt-0.5">{t('complaintForm.mapPinSubtitle')}</p>
        </div>
        <button type="button" onClick={simulateGps} className="btn-secondary btn-sm shrink-0">
          {gpsSimulated ? (
            <CheckCircle2 className="w-5 h-5 text-primary" aria-hidden="true" />
          ) : (
            <Navigation className="w-5 h-5 text-primary" aria-hidden="true" />
          )}
          <span>{t('complaintForm.gpsButton')}</span>
        </button>
      </div>

      <div
        role="img"
        aria-label={t('ui.map.ariaLabel')}
        onClick={handleMapClick}
        className="relative w-full h-56 sm:h-72 rounded-xl overflow-hidden border border-slate-300 bg-[#E8ECE9] cursor-crosshair"
      >
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 700 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect x="20" y="10" width="140" height="90" rx="24" fill="#D3E8D0" />
          <rect x="460" y="170" width="200" height="100" rx="20" fill="#D3E8D0" />
          <ellipse cx="560" cy="60" rx="70" ry="40" fill="#D3E8D0" />
          <path d="M 0 150 Q 120 130, 240 170 T 480 140 T 700 180" fill="none" stroke="#BAE6FD" strokeWidth="14" />
          <path d="M 0 150 Q 120 130, 240 170 T 480 140 T 700 180" fill="none" stroke="#7DD3FC" strokeWidth="6" />
          <path d="M 20 240 L 260 120 L 680 70" fill="none" stroke="#FED7AA" strokeWidth="10" />
          <path d="M 20 240 L 260 120 L 680 70" fill="none" stroke="#EA580C" strokeWidth="4" />
          <path d="M 260 120 L 440 220 L 700 250" fill="none" stroke="#FED7AA" strokeWidth="9" />
          <path d="M 260 120 L 440 220 L 700 250" fill="none" stroke="#EA580C" strokeWidth="3" />
          <path d="M 260 120 L 240 0" fill="none" stroke="#CBD5E1" strokeWidth="7" />
          <path d="M 260 120 L 240 0" fill="none" stroke="#FFFFFF" strokeWidth="3" />
          <path d="M 150 170 L 190 250" fill="none" stroke="#FFFFFF" strokeWidth="4" />
          <path d="M 330 90 L 360 20" fill="none" stroke="#FFFFFF" strokeWidth="4" />
          <path d="M 340 160 L 420 130" fill="none" stroke="#FFFFFF" strokeWidth="4" />
        </svg>

        <span className={`${label} font-semibold`} style={{ left: '37%', top: '36%' }}>{t('ui.map.office')}</span>
        <span className={`${label} hidden sm:block`} style={{ left: '6%', top: '12%' }}>{t('ui.map.hospital')}</span>
        <span className={`${label} hidden sm:block`} style={{ right: '6%', bottom: '10%' }}>{t('ui.map.agalawatta')}</span>
        <span className={`${label} hidden sm:block`} style={{ right: '12%', top: '8%' }}>{t('ui.map.station')}</span>

        {/* Pin */}
        <div
          className="absolute -translate-x-1/2 -translate-y-full transition-all duration-300 pointer-events-none"
          style={{ left: `${left}%`, top: `${top}%` }}
          aria-hidden="true"
        >
          <div className="bg-red-700 text-white p-2 rounded-full shadow-md ring-4 ring-white">
            <MapPin className="w-5 h-5" />
          </div>
        </div>

        <span className="absolute bottom-2 left-2 bg-ink/90 text-white text-caption px-2.5 py-1 rounded-md pointer-events-none">
          {t('ui.map.hint')}
        </span>
      </div>

      <p className="text-sm text-ink-muted" aria-live="polite">
        <span className="font-semibold text-ink">{t('ui.map.selected')}:</span>{' '}
        <span className="font-mono">{current.lat.toFixed(4)}° N, {current.lng.toFixed(4)}° E</span>
        {gpsSimulated && <> · {t('ui.map.gpsDone')}</>}
        {landmark ? <> · {t('complaintForm.landmark')}: {landmark}</> : null}
      </p>
    </div>
  );
};
