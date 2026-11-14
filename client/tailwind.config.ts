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
        skyBrand: {
          50: '#F0F6FE',
          100: '#E2EEFD',
          200: '#C7DFFB',
          300: '#9BC8F8',
          400: '#67A8F4',
          500: '#0066F5', // Serko-inspired vibrant electric sky
          600: '#0052C7',
          700: '#0040A1',
          800: '#023480',
          900: '#062B64',
        },
        lavenderBrand: {
          50: '#F7F6FE',
          100: '#EFEFFD',
          200: '#DFE0FB',
          300: '#C5C6F8',
          500: '#7B7EF6',
          600: '#6365E2',
        },
        roseBrand: {
          50: '#FEF6F8',
          100: '#FDECF1',
          200: '#FBD8E2',
          500: '#F45D82',
        },
        navyText: {
          DEFAULT: '#0A1A2F',
          900: '#06101E',
          800: '#0A1A2F',
          700: '#152A47',
          600: '#263F63',
          500: '#475E80',
          400: '#6E85A5',
          300: '#9DB1CC',
          200: '#D1DEEE',
          100: '#EDF3F9',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'sans-serif',
        ],
        heading: [
          'Plus Jakarta Sans',
          'Inter',
          '-apple-system',
          'sans-serif',
        ],
      },
      boxShadow: {
        'sky-soft': '0 10px 40px -10px rgba(0, 102, 245, 0.08), 0 1px 3px rgba(10, 26, 47, 0.03)',
        'sky-elevated': '0 20px 50px -12px rgba(0, 102, 245, 0.12), 0 4px 12px rgba(10, 26, 47, 0.04)',
        'card-serko': '0 4px 20px -2px rgba(10, 26, 47, 0.04), 0 1px 2px rgba(10, 26, 47, 0.02)',
        'floating-pill': '0 8px 30px rgba(0, 80, 200, 0.12), 0 1px 2px rgba(0, 0, 0, 0.04)',
        'modal-serko': '0 25px 60px -15px rgba(6, 16, 30, 0.25)',
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '24px',
        '4xl': '32px',
      },
    },
  },
  plugins: [],
};

export default config;
