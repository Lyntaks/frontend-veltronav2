/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: '1rem',
        sm: '1rem',
        md: '1.5rem',
        lg: '2rem',
        xl: '2.5rem',
      },
      screens: {
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
        '2xl': '1440px',
      },
    },
    extend: {
      colors: {
        brand: {
          DEFAULT: '#8c82fc',
          600: '#6d63d8',
        },
        halloween: {
          orange: '#ff7a18',
          dark: '#0b0b10',
          purple: '#5c2e91',
        },
      },
      boxShadow: {
        glass: '0 6px 30px rgba(12,10,25,0.35)',
      },
      backgroundImage: {
        brandGradient: 'linear-gradient(180deg, #a99dfc 0%, #8c82fc 60%, #6d63d8 100%)',
      },
      animation: {
        floatSlow: 'floatSlow 8s ease-in-out infinite',
        batFly: 'batFly 12s linear infinite',
        fogDrift: 'fogDrift 60s linear infinite',
        flicker: 'flicker 2.4s infinite',
        fadeUp: 'fadeUp .8s ease both',
        fadeIn: 'fadeIn .6s ease both',
        slideIn: 'slideIn .6s ease both',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        batFly: {
          '0%': { transform: 'translateX(-10%) translateY(0) scale(0.9)' },
          '50%': { transform: 'translateX(50vw) translateY(-10px) scale(1)' },
          '100%': { transform: 'translateX(110vw) translateY(0) scale(0.9)' },
        },
        fogDrift: {
          '0%': { transform: 'translateX(-20%)' },
          '100%': { transform: 'translateX(20%)' },
        },
        flicker: {
          '0%, 19%, 21%, 23%, 80%, 100%': { opacity: '1' },
          '20%, 22%': { opacity: '0.5' },
          '24%': { opacity: '0.9' },
          '81%': { opacity: '0.95' },
        },
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideIn: {
          from: { opacity: '0', transform: 'translateX(-8px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
}
