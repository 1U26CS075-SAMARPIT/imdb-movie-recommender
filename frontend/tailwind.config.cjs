/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Playfair Display', 'serif'],
        cinematic: ['Cinzel', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        rdr: {
          red: '#8B0000',
          dark: '#0A0A0A',
          paper: '#E6D5B8',
          gold: '#C5A059',
          blood: '#4B0000',
        },
        border: 'hsl(217.2 32.6% 17.8%)',
        input: 'hsl(217.2 32.6% 17.8%)',
        ring: 'hsl(212.7 21.0% 17.3%)',
        background: '#0A0A0A',
        foreground: '#E6D5B8',
        primary: {
          DEFAULT: '#8B0000',
          foreground: '#E6D5B8',
        },
        secondary: {
          DEFAULT: '#C5A059',
          foreground: '#0A0A0A',
        },
        destructive: {
          DEFAULT: '#4B0000',
          foreground: '#E6D5B8',
        },
        muted: {
          DEFAULT: '#1F1F1F',
          foreground: '#A0A0A0',
        },
        accent: {
          DEFAULT: '#C5A059',
          foreground: '#0A0A0A',
        },
      },
    },
  },
  plugins: [],
}