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
        primary: {
          50: '#eefbf2',
          100: '#d6f5df',
          200: '#b0ebc4',
          300: '#7bdea0',
          400: '#31B057',
          500: '#31B057',
          600: '#279a48',
          700: '#1f7b3b',
          800: '#1c6132',
          900: '#194f2b',
          950: '#0b2c18',
        },
        accent: {
          DEFAULT: '#38C65B',
          light: '#38C65B',
        },
        surface: {
          DEFAULT: '#76837B',
          light: '#e8ebee',
          dark: '#02000B',
        },
        sidebar: '#004D00',
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
