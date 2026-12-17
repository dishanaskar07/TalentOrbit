/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#040714',
          900: '#0A0F24',
          800: '#111936',
          700: '#1B254B',
        },
        orbit: {
          violet: '#7C3AED',
          blue: '#3B82F6',
          cyan: '#06B6D4',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 50px -12px rgba(124, 58, 237, 0.4)',
        'glow-blue': '0 0 40px -10px rgba(59, 130, 246, 0.35)',
        card: '0 1px 2px rgba(15, 23, 42, 0.04), 0 12px 32px -12px rgba(15, 23, 42, 0.08)',
        'card-hover': '0 4px 12px rgba(124, 58, 237, 0.08), 0 20px 40px -15px rgba(15, 23, 42, 0.12)',
      },
    },
  },
  plugins: [],
};
