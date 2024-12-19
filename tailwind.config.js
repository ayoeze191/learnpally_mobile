/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.{js,jsx,ts,tsx}',
    './screens/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    './navigation/**/*.{js,jsx,ts,tsx}',
    './content/**/*.{js,jsx,ts,tsx}',
  ],
  // presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: '#604170',
        accent: '#EDA80F',
        background: '#F9F9F9',
      },
      fontFamily: {
        dmsans: ['DM Sans'],
      },
    },
  },
  plugins: [],
};
