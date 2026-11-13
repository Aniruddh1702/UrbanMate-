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
        parchment: {
          DEFAULT: '#FAF8F5',
          50: '#FDFCFB',
          100: '#FAF8F5',
          200: '#F4EFE7',
          300: '#EBE3D5',
          400: '#DDD2BF',
        },
        oxford: {
          DEFAULT: '#0C1E36',
          900: '#081424',
          800: '#0C1E36',
          700: '#132C4F',
          600: '#1D3E6B',
          500: '#2A5590',
        },
        gold: {
          50: '#FBF8F0',
          100: '#F6EED8',
          200: '#EBDDB3',
          300: '#DEC788',
          400: '#D1AF5E',
          DEFAULT: '#C5A059',
          600: '#B38A38',
          700: '#946E26',
          800: '#75541B',
          900: '#523810',
        },
        emerald: {
          DEFAULT: '#0B3B2C',
          light: '#E6F4EE',
          dark: '#07261C',
        },
      },
      fontFamily: {
        display: [
          'Cinzel',
          'Playfair Display',
          'Cormorant Garamond',
          'Georgia',
          'serif',
        ],
        serif: [
          'Cormorant Garamond',
          'Playfair Display',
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
          'monospace',
        ],
      },
      boxShadow: {
        'royal-light': '0 10px 30px -5px rgba(12, 30, 54, 0.06), 0 0 0 1px rgba(197, 160, 89, 0.22)',
        'royal-hover': '0 20px 40px -10px rgba(12, 30, 54, 0.12), 0 0 0 1px rgba(197, 160, 89, 0.45)',
        'gold-glow': '0 4px 20px -2px rgba(197, 160, 89, 0.35)',
      },
    },
  },
  plugins: [],
};

export default config;
