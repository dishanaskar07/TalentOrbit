/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#0D1014',
          900: '#13181E',
          800: '#1C222B',
          700: '#2A323E',
        },
        linen: {
          50: '#FAF8F3',
          100: '#EFECE3',
          200: '#E3DDD0',
          300: '#CFC7B6',
        },
        pine: {
          700: '#114B3B',
          600: '#17604C',
          500: '#1E7A60',
        },
        brass: {
          500: '#C5963A',
          600: '#A67B28',
        },
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Space Grotesk"', '"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
