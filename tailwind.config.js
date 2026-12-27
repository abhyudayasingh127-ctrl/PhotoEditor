/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: {
    colors: {
      surface: { 900: '#090b0e', 800: '#101317', 700: '#171c21', 600: '#20262c', 500: '#30383f' },
      accent: { DEFAULT: '#35d99a', hover: '#51e6ae', muted: '#123e30' },
      text: { primary: '#f4f6f7', secondary: '#a1aab0', muted: '#707b82' }
    },
    fontFamily: { sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'] },
    borderRadius: { sm: '6px', md: '8px', lg: '10px' }
  }},
  plugins: [],
};
