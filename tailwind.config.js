/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        graphite: {
          950: '#0c0e0f',
          900: '#15181a',
          800: '#1d2124',
          700: '#272c30',
          600: '#3a4045',
          500: '#52595f',
          400: '#7a828a',
          300: '#a6adb3',
          200: '#cfd3d6',
          100: '#e9ebec',
        },
        signal: {
          amber: '#e8a33d',
          green: '#3fae6a',
          blue: '#4a8fd1',
          violet: '#9269d6',
          red: '#d65b5b',
        },
      },
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
};
