/** @type {import('tailwindcss').Config} */
module.exports = {
  // 1. Add 'class' strategy for dark mode
  darkMode: 'class',

  // 2. Make sure your content path includes all your component files
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}', // This should match your project
  ],

  theme: {
    extend: {},
  },
  plugins: [],
};