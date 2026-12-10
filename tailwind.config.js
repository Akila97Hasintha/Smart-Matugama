import plugin from 'tailwindcss/plugin';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#006B45',
          dark: '#004F33',
          light: '#0A8F5E',
          hover: '#005939',
          50: '#F0FDF4',
          100: '#DCFCE7',
          600: '#006B45',
          700: '#005336',
          800: '#003F29',
          900: '#002B1C',
        },
        secondary: {
          DEFAULT: '#10B981',
          light: '#34D399',
          dark: '#059669',
        },
        surface: {
          light: '#F0FDF4',
          subtle: '#F8FAFC',
          card: '#FFFFFF',
          border: '#E2E8F0',
        },
        ink: {
          DEFAULT: '#1F2937',
          muted: '#4B5563',
          subtle: '#6B7280',
        },
        gov: {
          green: '#006B45',
          gold: '#C59B27',
          maroon: '#800000',
          dark: '#1F2937',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans Sinhala', 'system-ui', 'sans-serif'],
        sinhala: ['Noto Sans Sinhala', 'Inter', 'sans-serif'],
      },
      fontSize: {
        // Caption: dates & meta only. Never smaller than 13px.
        caption: ['0.8125rem', { lineHeight: '1.4' }],
      },
      spacing: {
        13: '3.25rem',
        18: '4.5rem',
      },
      minHeight: {
        touch: '44px',
      },
      minWidth: {
        touch: '44px',
      },
      scale: {
        98: '0.98',
      },
      backdropBlur: {
        xs: '2px',
      },
      dropShadow: {
        xs: '0 1px 1px rgba(0, 0, 0, 0.05)',
      },
      boxShadow: {
        '2xs': '0 1px 0 rgba(16, 24, 40, 0.04)',
        xs: '0 1px 2px rgba(16, 24, 40, 0.05)',
        card: '0 1px 2px rgba(16, 24, 40, 0.06), 0 1px 3px rgba(16, 24, 40, 0.04)',
        soft: '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
        elevated: '0 10px 30px -5px rgba(0, 0, 0, 0.12), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.2s ease-out both',
      },
    },
  },
  plugins: [
    // Tailwind v4 name used in older code; provide a v3 equivalent.
    plugin(({ addUtilities }) => {
      addUtilities({
        '.outline-hidden': {
          outline: '2px solid transparent',
          'outline-offset': '2px',
        },
      });
    }),
  ],
}
