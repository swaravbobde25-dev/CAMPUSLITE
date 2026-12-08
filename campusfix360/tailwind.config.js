/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        campus: {
          bg: '#0A0A0F',
          surface: '#12121A',
          card: 'rgba(20, 18, 32, 0.72)',
          primary: '#8B5CF6',
          accent: '#A855F7',
          soft: '#C084FC',
          magenta: '#EC4899',
        },
      },
      boxShadow: {
        neon: '0 0 24px rgba(139, 92, 246, 0.35)',
        'neon-strong': '0 0 36px rgba(168, 85, 247, 0.5)',
      },
    },
  },
  plugins: [],
}
