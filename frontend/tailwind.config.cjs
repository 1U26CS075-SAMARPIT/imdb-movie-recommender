/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        border: 'hsl(217.2 32.6% 17.8%)',
        input: 'hsl(217.2 32.6% 17.8%)',
        ring: 'hsl(212.7 21.0% 17.3%)',
        background: 'hsl(0 0% 100%)',
        foreground: 'hsl(222.2 84% 4.9%)',
        primary: {
          DEFAULT: 'hsl(221.2 83.2% 53.3%)',
          foreground: 'hsl(0 0% 98%)',
        },
        secondary: {
          DEFAULT: 'hsl(221.2 83.2% 53.3%)',
          foreground: 'hsl(0 0% 98%)',
        },
        destructive: {
          DEFAULT: 'hsl(0 84.2% 60.2%)',
          foreground: 'hsl(0 0% 98%)',
        },
        muted: {
          DEFAULT: 'hsl(214.3 31.8% 91.4%)',
          foreground: 'hsl(215.4 27.9% 16.9%)',
        },
        accent: {
          DEFAULT: 'hsl(26 100% 80%)',
          foreground: 'hsl(0 0% 98%)',
        },
      },
    },
  },
  plugins: [],
}