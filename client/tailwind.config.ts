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
        obsidian: {
          950: '#07080A',
          900: '#0B0D11',
          850: '#101218',
          800: '#161922',
          750: '#1D212D',
          700: '#252B3A',
        },
        surface: {
          base: '#090A0D',
          raised: '#111319',
          overlay: '#171B24',
          subtle: '#1E232F',
          border: '#232938',
          'border-bright': '#363F54',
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
          amber: '#F59E0B',
          emerald: '#10B981',
          cyan: '#06B6D4',
          blue: '#3B82F6',
          orange: '#F97316',
          rose: '#F43F5E',
        },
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
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
        mono: [
          'JetBrains Mono',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
      boxShadow: {
        'panel': '0 0 0 1px rgba(255, 255, 255, 0.05), 0 4px 16px -2px rgba(0, 0, 0, 0.6)',
        'panel-hover': '0 0 0 1px rgba(255, 255, 255, 0.12), 0 8px 24px -4px rgba(0, 0, 0, 0.8)',
        'glow-signal': '0 0 20px -5px rgba(245, 158, 11, 0.25)',
        'glow-blue': '0 0 20px -5px rgba(59, 130, 246, 0.25)',
      },
    },
  },
  plugins: [],
};

export default config;

