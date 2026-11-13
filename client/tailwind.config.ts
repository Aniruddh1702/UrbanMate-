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
        ivory: {
          50: '#FDFBF7',
          100: '#FBF9F5',
          200: '#F6F3ED',
          300: '#ECE6DA',
          400: '#DFD8C8',
        },
        charcoal: {
          50: '#8E8E8E',
          100: '#636363',
          200: '#424242',
          300: '#2E2E2E',
          400: '#242424',
          500: '#1A1A1A',
          600: '#141414',
          700: '#0F0F0F',
        },
        teal: {
          deep: '#0D4744',
          subtle: '#135E5B',
          glow: '#1D7A76',
          light: '#E2F0EF',
        },
        accent: {
          orange: '#E06D3B',
          warm: '#D35400',
          glow: '#FCEFE9',
        },
        sand: {
          light: '#F4F1EA',
          DEFAULT: '#E8E4DC',
          dark: '#D1CCC0',
        },
      },
      boxShadow: {
        'spatial-sm': '0 2px 8px -2px rgba(26, 26, 26, 0.08), 0 1px 4px -1px rgba(26, 26, 26, 0.04)',
        'spatial': '0 12px 30px -10px rgba(26, 26, 26, 0.12), 0 4px 12px -2px rgba(26, 26, 26, 0.06)',
        'spatial-lg': '0 25px 50px -12px rgba(13, 71, 68, 0.25), 0 8px 24px -4px rgba(26, 26, 26, 0.08)',
        'spatial-elevated': '0 20px 40px -15px rgba(224, 109, 59, 0.2), 0 0 20px rgba(13, 71, 68, 0.05)',
      },
      animation: {
        'float-slow': 'float 6s ease-in-out infinite',
        'pulse-subtle': 'pulseSubtle 3s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.85' },
        },
      },
    },
  },
  plugins: [],
};

export default config;

