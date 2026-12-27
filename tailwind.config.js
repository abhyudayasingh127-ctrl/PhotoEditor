/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          900: '#0B0D12',
          800: '#11141C',
          700: '#171B25',
          600: '#1D2230',
          500: '#2A3040',
        },
        accent: {
          DEFAULT: '#8B5CF6',
          hover: '#7C3AED',
          muted: '#35245F',
        },
        text: {
          primary: '#F8FAFC',
          secondary: '#94A3B8',
          muted: '#64748B',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        'sm': '6px',
        'md': '8px',
        'lg': '10px',
      }
    },
  },
  plugins: [],
}