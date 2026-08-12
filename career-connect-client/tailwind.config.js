/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef4ff',
          100: '#d9e6ff',
          200: '#b3ccff',
          300: '#80a8ff',
          400: '#4d7fff',
          500: '#2454f5',
          600: '#173fcc',
          700: '#122fa0',
          800: '#0f2578',
          900: '#0c1c5c',
        },
      },
    },
  },
  plugins: [],
};
