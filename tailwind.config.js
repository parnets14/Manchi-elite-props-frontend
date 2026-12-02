/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          light: '#f0c040',
          DEFAULT: '#c9a84c',
          dark: '#a07830',
        },
        charcoal: {
          light: '#f5f5f5',
          DEFAULT: '#ffffff',
          dark: '#f0ede8',
        },
      },
      fontFamily: {
        heading: ['Playfair Display', 'serif'],
        body: ['Lato', 'sans-serif'],
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #f0c040 0%, #c9a84c 50%, #a07830 100%)',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
}
