/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef7f6',
          100: '#d6ece9',
          500: '#0f766e',
          600: '#0d5f59',
          700: '#0a4a45'
        }
      }
    }
  },
  plugins: []
};
