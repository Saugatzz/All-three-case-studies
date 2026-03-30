/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        body: ['"DM Sans"', 'sans-serif'],
      },
      colors: {
        ink: {
          50:  '#f7f6f3',
          100: '#edeae4',
          200: '#dcd8cf',
          300: '#c4bfb3',
          400: '#a89f90',
          500: '#8c826f',
          600: '#6e6455',
          700: '#524b3f',
          800: '#38342c',
          900: '#1e1b16',
          950: '#0f0e0b',
        },
        cream: '#faf9f6',
        parchment: '#f2efe8',
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease forwards',
        'fade-in': 'fadeIn 0.4s ease forwards',
      },
      keyframes: {
        fadeUp: {
          '0%':   { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
  // Let Mantine own its own styles — Tailwind only adds utilities
  corePlugins: {
    preflight: false,
  },
};
