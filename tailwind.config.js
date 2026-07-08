/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-primary': '#0D0F14',
        'bg-card': '#141720',
        'border-default': '#2A3040',
        'accent-orange': '#FF6B2B',
        'accent-teal': '#00C9A7',
        'danger-red': '#E03B3B',
        'warning-amber': '#F59E0B',
        'safe-green': '#22C55E',
        'info-blue': '#3B82F6',
      },
      animation: {
        'pulse-red': 'pulseRed 1s ease-in-out infinite',
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-in': 'slideIn 0.3s ease-in-out',
      },
      keyframes: {
        pulseRed: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(224, 59, 59, 0.7)' },
          '50%': { boxShadow: '0 0 0 20px rgba(224, 59, 59, 0)' },
        },
        fadeIn: {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
        slideIn: {
          from: { transform: 'translateY(-10px)', opacity: 0 },
          to: { transform: 'translateY(0)', opacity: 1 },
        }
      }
    },
  },
  plugins: [],
}
