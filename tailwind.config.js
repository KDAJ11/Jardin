/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void:   'var(--color-void)',
        deep:   'var(--color-deep)',
        forest: 'var(--color-forest)',
        sage:   'var(--color-sage)',
        gold:   'var(--color-gold)',
        ivory:  'var(--color-ivory)',
        stone:  'var(--color-stone)',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'serif'],
        body:    ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
