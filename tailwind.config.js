/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#0F1B2D', soft: '#334155', muted: '#64748B' },
        brand: { DEFAULT: '#0F766E', dark: '#115E59', tint: '#CCFBF1', wash: '#F0FDFA' },
        canvas: '#F4F7F7',
        status: {
          above: '#15803D',
          aboveBg: '#F0FDF4',
          close: '#B45309',
          closeBg: '#FFFBEB',
          below: '#B91C1C',
          belowBg: '#FEF2F2',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,27,45,0.06), 0 4px 16px rgba(15,27,45,0.06)',
      },
    },
  },
  plugins: [],
};
