import React from 'react';

export const CouncilEmblem = ({ className = "w-10 h-10" }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    {/* Outer decorative ring */}
    <circle cx="50" cy="50" r="47" stroke="#C59B27" strokeWidth="3" fill="#FFFDF5" />
    <circle cx="50" cy="50" r="43" stroke="#800000" strokeWidth="1.5" />
    {/* Lotus petals / Sun rays ring */}
    {[...Array(16)].map((_, i) => {
      const angle = (i * 360) / 16;
      return (
        <rect
          key={i}
          x="48.5"
          y="7"
          width="3"
          height="5"
          fill="#C59B27"
          transform={`rotate(${angle} 50 50)`}
          rx="1"
        />
      );
    })}
    {/* Inner maroon circle */}
    <circle cx="50" cy="50" r="34" fill="#800000" stroke="#C59B27" strokeWidth="2" />
    {/* Golden Lion silhouette representation */}
    <path
      d="M44 32C42 30 38 31 36 34C34 37 36 41 38 43C37 45 35 48 35 52C35 57 38 61 41 63L39 70H44L46 64C48 64 51 64 54 62L56 70H61L59 60C62 57 64 53 64 48C64 42 60 38 55 37C55 35 53 32 49 32C46 32 44.5 33 44 32Z"
      fill="#FDB813"
    />
    {/* Sword in hand */}
    <path
      d="M57 32L68 25L69 27L58 34Z"
      fill="#FFF"
    />
    <rect x="56" y="32" width="3" height="4" fill="#C59B27" />
    {/* Base scroll */}
    <path
      d="M26 73C34 70 66 70 74 73C70 76 30 76 26 73Z"
      fill="#C59B27"
    />
  </svg>
);

export const BrandLogo = ({ size = "normal" }) => {
  const isLarge = size === "large";
  return (
    <div className="flex items-center gap-2.5">
      <div className={`relative flex items-center justify-center ${isLarge ? 'w-12 h-12' : 'w-10 h-10'} rounded-xl bg-primary text-white`}>
        {/* Stylized leafy mountain/roof icon */}
        <svg aria-hidden="true" viewBox="0 0 24 24" className={`${isLarge ? 'w-7 h-7' : 'w-5 h-5'}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L2 12h3v8h6v-6h2v6h6v-8h3L12 2z" fill="rgba(255,255,255,0.15)" />
          <path d="M7 16c1.5-2 3.5-3 5-3s3.5 1 5 3" stroke="#FDE047" strokeWidth="2.5" />
          <circle cx="12" cy="7" r="2.5" fill="#FDE047" stroke="none" />
        </svg>
      </div>
      <div>
        <div className={`font-bold text-primary leading-tight ${isLarge ? 'text-2xl' : 'text-lg sm:text-xl'}`}>
          SMART <span className="text-primary-light">MATHUGAMA</span>
        </div>
        <div className="text-sm text-ink-muted mt-0.5">
          Citizen Portal • Matugama PS
        </div>
      </div>
    </div>
  );
};
