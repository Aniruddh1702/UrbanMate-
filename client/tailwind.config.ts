import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        royal: {
          950: '#05080E',
          900: '#090E17',
          850: '#0E1624',
          800: '#141E30',
          750: '#1B283E',
          700: '#243450',
          emerald: '#071F18',
          'emerald-light': '#0D382B',
        },
        gold: {
          50: '#FDFBF4',
          100: '#FAF3E3',
          200: '#F4E4C0',
          300: '#EBD196',
          400: '#DFB76C',
          DEFAULT: '#D4AF37',
          600: '#C5A059',
          700: '#A98438',
          800: '#866528',
          900: '#5F4619',
        },
        parchment: {
          50: '#FCFBF9',
          100: '#F8F6F2',
          200: '#F1EDE5',
          300: '#E7E1D4',
          400: '#D5CDBE',
        },
        surface: {
          base: '#070A10',
          raised: '#0D131F',
          overlay: '#131B2C',
          subtle: '#1A243A',
          border: 'rgba(212, 175, 55, 0.18)',
          'border-bright': 'rgba(212, 175, 55, 0.45)',
        },
        steel: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          300: '#CBD5E1',
          400: '#94A3B8',
          500: '#64748B',
          600: '#475569',
          700: '#334155',
          800: '#1E293B',
          900: '#0F172A',
        },
        signal: {
          amber: '#DFB76C',
          emerald: '#2DD4BF',
          cyan: '#38BDF8',
          blue: '#60A5FA',
          rose: '#FB7185',
        },
      },
      fontFamily: {
        display: [
          'Cinzel',
          'Playfair Display',
          'Cormorant Garamond',
          'Didot',
          'Georgia',
          'serif',
        ],
        serif: [
          'Cormorant Garamond',
          'Playfair Display',
          'Didot',
          'Georgia',
          'serif',
        ],
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'sans-serif',
        ],
        mono: [
          'JetBrains Mono',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'monospace',
        ],
      },
      boxShadow: {
        'royal-gold': '0 4px 20px -2px rgba(212, 175, 55, 0.25)',
        'royal-card': '0 10px 30px -10px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(212, 175, 55, 0.18)',
        'royal-glow': '0 0 35px -5px rgba(212, 175, 55, 0.2)',
      },
    },
  },
  plugins: [],
};

export default config;
