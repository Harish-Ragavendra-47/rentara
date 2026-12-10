/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        olive: {
          DEFAULT: '#667A3D',
          dark: '#40512A',
          soft: '#EFF3E5',
          muted: '#B7C88A',
        },
        forest: {
          DEFAULT: '#0F2F26',
          light: '#173E33',
        },
        canvas: '#F7F9F3',
        surface: '#FFFFFF',
        ink: '#1D261D',
        muted: '#6F776B',
        border: '#E4E8DF',
        sage: '#F6F8F1',
        cream: '#FBFAF6',
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans Tamil', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Georgia', 'Times New Roman', 'serif'],
      },
      boxShadow: {
        card: '0 8px 24px rgba(26, 60, 49, 0.04)',
        elevated: '0 20px 50px rgba(42, 57, 30, 0.10)',
      },
    },
  },
  plugins: [],
}
