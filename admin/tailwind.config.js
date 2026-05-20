/** @type {import('tailwindcss').Config} */
export default {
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
