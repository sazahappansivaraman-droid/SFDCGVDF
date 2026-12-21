/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        obsidian: '#050505',
        charcoal: '#0C0A07',
        surface: '#14110C',
        gold: {
          DEFAULT: '#D4AF37',
          light: '#F5C542',
          bright: '#FFD970',
          deep: '#B8860B',
          muted: '#8C6D1F',
        },
        nexora: {
          purple: '#D4AF37',
          violet: '#F5C542',
          blue: '#FFD970',
          cyan: '#EAB308',
        },
      },
      boxShadow: {
        glow: '0 0 32px -6px rgba(212, 175, 55, 0.42), 0 0 14px -4px rgba(245, 197, 66, 0.25)',
        'glow-gold': '0 0 36px -6px rgba(245, 197, 66, 0.45)',
      },
      backgroundImage: {
        'nexora-gradient': 'linear-gradient(135deg, #B8860B 0%, #D4AF37 50%, #F5C542 100%)',
        'nexora-radial':
          'radial-gradient(circle at top center, rgba(212,175,55,0.20), rgba(184,134,11,0.06) 45%, transparent 72%)',
      },
    },
  },
  plugins: [],
};
