/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        heading: ['"Syne"', 'system-ui', 'sans-serif'],
        body: ['"Instrument Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      colors: {
        cream: { DEFAULT: '#F5F0E8', dark: '#EDE8DC' },
        charcoal: { DEFAULT: '#1C1C1E', light: '#2C2C2E', soft: '#3A3A3C' },
        rust: { DEFAULT: '#C84B31', light: '#E05A3A', dark: '#A33B23' },
        sage: { DEFAULT: '#4A7C59', light: '#5C9B6E' },
        gold: { DEFAULT: '#D4A017', light: '#E8B420' },
        ink: '#0F0F10',
      },
      boxShadow: {
        'brutal': '4px 4px 0px #1C1C1E',
        'brutal-lg': '6px 6px 0px #1C1C1E',
        'brutal-rust': '4px 4px 0px #C84B31',
        'brutal-inset': 'inset 3px 3px 0px rgba(0,0,0,0.15)',
      },
      animation: {
        'slide-in': 'slideIn 0.3s ease-out',
        'fade-up': 'fadeUp 0.4s ease-out',
      },
      keyframes: {
        slideIn: { '0%': { transform: 'translateX(-10px)', opacity: 0 }, '100%': { transform: 'translateX(0)', opacity: 1 } },
        fadeUp: { '0%': { transform: 'translateY(12px)', opacity: 0 }, '100%': { transform: 'translateY(0)', opacity: 1 } },
      }
    },
  },
  plugins: [],
}
