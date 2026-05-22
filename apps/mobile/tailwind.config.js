/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        brand: {
          gold: '#D4AF37',
          'gold-light': '#F5D676',
          'gold-dark': '#A0862B',
          onyx: '#0A0A0B',
          graphite: '#1A1A1E',
        },
      },
    },
  },
  plugins: [],
};
