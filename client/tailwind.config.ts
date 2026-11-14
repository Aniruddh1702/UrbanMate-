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
        sand: {
          50: '#FDFCF9',
          100: '#F7F6F2',
          200: '#EFECE4',
          300: '#E2DDD3',
          400: '#C8C1B3',
          500: '#A9A090',
          800: '#2C2A26',
          900: '#181715',
        },
        ink: {
          DEFAULT: '#11161B',
          900: '#0C1014',
          800: '#11161B',
          700: '#1E252D',
          600: '#34404C',
          500: '#526272',
          400: '#7B8C9E',
          300: '#A6B4C2',
          200: '#D5DDE4',
          100: '#F0F3F5',
        },
        terracotta: {
          DEFAULT: '#C8522C',
          50: '#FCF5F3',
          100: '#FAECE7',
          200: '#F4D4CB',
          300: '#EAA999',
          400: '#DD785E',
          500: '#C8522C',
          600: '#B23E19',
          700: '#8E2F12',
        },
        sage: {
          DEFAULT: '#2D5B48',
          50: '#F2F8F5',
          100: '#E2F0EA',
          200: '#C5E0D4',
          300: '#9AC6B5',
          400: '#5D9E84',
          500: '#2D5B48',
          600: '#234939',
        },
        amberGold: {
          DEFAULT: '#B8822A',
          50: '#FAF6EE',
          100: '#F4EBDA',
          500: '#B8822A',
          600: '#96651B',
        },
      },
      fontFamily: {
        serif: ['Newsreader', 'Playfair Display', 'Cormorant Garamond', 'Georgia', 'serif'],
        display: ['Newsreader', 'Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'subtle': '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.02)',
        'card': '0 4px 16px -2px rgba(17, 22, 27, 0.05), 0 1px 3px rgba(17, 22, 27, 0.03)',
        'card-hover': '0 12px 30px -4px rgba(17, 22, 27, 0.08), 0 4px 12px rgba(17, 22, 27, 0.03)',
        'modal': '0 24px 60px -12px rgba(17, 22, 27, 0.18)',
      },
      borderRadius: {
        'sm': '4px',
        'DEFAULT': '6px',
        'md': '8px',
        'lg': '12px',
        'xl': '16px',
        '2xl': '20px',
      },
    },
  },
  plugins: [],
};

export default config;
