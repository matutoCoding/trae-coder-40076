/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        industrial: {
          900: '#0a0c0f',
          800: '#0f1115',
          700: '#1a1d21',
          600: '#1e2228',
          500: '#2d3238',
          400: '#3d444c',
          300: '#5a636e',
          200: '#8b95a1',
          100: '#c8cfd6',
        },
        accent: {
          orange: '#ff6b35',
          'orange-hover': '#ff8c5a',
          'orange-dark': '#e55a2b',
          blue: '#3d5a80',
          'blue-light': '#5a7da8',
          green: '#2a9d8f',
          red: '#e63946',
          yellow: '#f4a261',
        },
      },
      fontFamily: {
        sans: ['"Noto Sans SC"', 'system-ui', 'sans-serif'],
        display: ['Rajdhani', '"Noto Sans SC"', 'sans-serif'],
      },
      borderRadius: {
        'sm': '2px',
        'md': '4px',
        'lg': '6px',
      },
    },
  },
  plugins: [],
};
