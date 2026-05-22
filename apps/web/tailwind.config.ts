import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    '../../packages/ui/src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Surfaces
        bg:           '#FAFAF8',
        'bg-alt':     '#F5F3EF',
        surface:      '#FFFFFF',
        'surface-2':  '#F0EDE8',

        // Borders
        border:       '#E8E5DF',
        'border-strong': '#D4CFC9',

        // Text
        'text-primary':   '#1C1917',
        'text-secondary': '#6B6560',
        'text-muted':     '#A39C96',

        // Brand — Forest Green
        green: {
          DEFAULT: '#2D5016',
          hover:   '#3A6B1E',
          light:   '#E8F0E0',
          mid:     '#4A7C2F',
          muted:   '#D1E4C0',
          50:      '#F2F7EC',
          100:     '#E8F0E0',
          200:     '#D1E4C0',
          300:     '#A8CE87',
          400:     '#7AB852',
          500:     '#4A7C2F',
          600:     '#3A6B1E',
          700:     '#2D5016',
          800:     '#1F3B0F',
          900:     '#142809',
        },

        // Neutral warm
        stone: {
          50:  '#FAFAF8',
          100: '#F5F3EF',
          200: '#E8E5DF',
          300: '#D4CFC9',
          400: '#A39C96',
          500: '#6B6560',
          600: '#524E4A',
          700: '#3A3733',
          800: '#2A2724',
          900: '#1C1917',
        },
      },

      fontFamily: {
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
        sans:  ['Inter', 'system-ui', 'sans-serif'],
        mono:  ['ui-monospace', 'monospace'],
      },

      fontSize: {
        'display-2xl': ['4.5rem',  { lineHeight: '1.05', letterSpacing: '-0.02em' }],
        'display-xl':  ['3.75rem', { lineHeight: '1.08', letterSpacing: '-0.02em' }],
        'display-lg':  ['3rem',    { lineHeight: '1.1',  letterSpacing: '-0.02em' }],
        'display-md':  ['2.25rem', { lineHeight: '1.15', letterSpacing: '-0.01em' }],
        'display-sm':  ['1.875rem',{ lineHeight: '1.2',  letterSpacing: '-0.01em' }],
      },

      backgroundImage: {
        'hero-pattern': 'radial-gradient(ellipse at 60% 0%, #E8F0E0 0%, #FAFAF8 55%)',
        'green-gradient': 'linear-gradient(135deg, #2D5016 0%, #4A7C2F 100%)',
        'stone-gradient': 'linear-gradient(135deg, #1C1917 0%, #524E4A 100%)',
        'card-hover': 'linear-gradient(135deg, rgba(45,80,22,0.04) 0%, rgba(74,124,47,0.02) 100%)',
      },

      boxShadow: {
        'sm':     '0 1px 4px rgba(28,25,23,0.06)',
        'md':     '0 4px 16px rgba(28,25,23,0.08)',
        'lg':     '0 8px 32px rgba(28,25,23,0.10)',
        'xl':     '0 16px 48px rgba(28,25,23,0.12)',
        'green':  '0 4px 24px rgba(45,80,22,0.20)',
        'green-lg': '0 8px 40px rgba(45,80,22,0.25)',
        'inner-border': 'inset 0 0 0 1px rgba(28,25,23,0.08)',
      },

      animation: {
        'fade-up':    'fadeUp 0.6s ease forwards',
        'fade-in':    'fadeIn 0.5s ease forwards',
        'float':      'float 6s ease-in-out infinite',
        'shimmer':    'shimmer 2.5s linear infinite',
        'spin-slow':  'spin 12s linear infinite',
      },

      keyframes: {
        fadeUp:  { '0%': { opacity: '0', transform: 'translateY(24px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        fadeIn:  { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        float:   { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-12px)' } },
        shimmer: { '0%': { backgroundPosition: '-200% center' }, '100%': { backgroundPosition: '200% center' } },
      },

      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
    },
  },
  plugins: [],
};

export default config;
