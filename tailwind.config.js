/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          cyan: '#00f5d4',
          purple: '#9b5de5',
          gold: '#ffd60a',
          dark: '#0a0e27',
          darker: '#050714',
          surface: '#151932'
        }
      }
    },
  },
  plugins: [],
}
