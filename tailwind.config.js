/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Cairo', 'Tajawal', 'system-ui', 'sans-serif'] },
      colors: {
        ivory: { DEFAULT: '#FBF7EC', 50: '#FEFCF7', 100: '#F7F1DF', 200: '#EEE4C6' },
        gold: { 100: '#FBF0CC', 300: '#F2D27A', 400: '#E8BE4F', 500: '#D4A017', 600: '#B8860B', 700: '#8F6A09' },
        ink: { DEFAULT: '#23424F', soft: '#4A6572' },
      },
      keyframes: {
        pop: { '0%': { transform: 'scale(.8)', opacity: 0 }, '60%': { transform: 'scale(1.06)' }, '100%': { transform: 'scale(1)', opacity: 1 } },
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } },
        fadeUp: { '0%': { transform: 'translateY(8px)', opacity: 0 }, '100%': { transform: 'translateY(0)', opacity: 1 } },
      },
      animation: { pop: 'pop .4s ease-out both', floaty: 'floaty 4s ease-in-out infinite', fadeUp: '.35s ease-out both fadeUp' },
    },
  },
  plugins: [],
};
