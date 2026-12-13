/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#003580',
          blue: '#006ce4',
          light: '#f0f6ff',
          yellow: '#febb02',
        },
      },
    },
  },
  plugins: [],
};
