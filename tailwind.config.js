/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      keyframes: {
        toastIn: {
          '0%':   { opacity: '0', transform: 'translateX(110%)' },
          '15%':  { opacity: '1', transform: 'translateX(0)' },
          '75%':  { opacity: '1', transform: 'translateX(0)' },
          '100%': { opacity: '0', transform: 'translateX(110%)' },
        },
        tooltipShow: {
          '0%':   { opacity: '0', transform: 'translateY(5px)' },
          '15%':  { opacity: '1', transform: 'translateY(0)' },
          '80%':  { opacity: '1', transform: 'translateY(0)' },
          '100%': { opacity: '0', transform: 'translateY(5px)' },
        },
        cardFlash: {
          '0%':   { opacity: '1', transform: 'scale(1)' },
          '50%':  { opacity: '0.55', transform: 'scale(0.975)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        bounceIn: {
          '0%':   { opacity: '0', transform: 'scale(0.8)' },
          '60%':  { opacity: '1', transform: 'scale(1.06)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        'toast-in': 'toastIn 0.9s ease forwards',
        'tooltip-show':   'tooltipShow 1.2s ease forwards',
        'card-flash':     'cardFlash 0.18s ease',
        'bounce-in':      'bounceIn 0.35s ease forwards',
      },
    },
  },
  plugins: [],
}
