/** @type {import('tailwindcss').Config} */
const defaultTheme = require('tailwindcss/defaultConfig');

module.exports = {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#007bff',
        success: '#00a651',
        warning: '#E8A500',
        danger: '#d32f2f',
      },
    },
  },
  plugins: [],
}
