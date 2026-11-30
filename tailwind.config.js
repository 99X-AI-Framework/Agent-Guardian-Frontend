/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      keyframes: {
        // Pulses an outward glow instead of fading opacity, so alert text stays
        // fully readable while still drawing the eye.
        'alert-glow': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(245, 158, 11, 0.55)' },
          '50%': { boxShadow: '0 0 0 6px rgba(245, 158, 11, 0)' },
        },
      },
      animation: {
        'alert-glow': 'alert-glow 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
