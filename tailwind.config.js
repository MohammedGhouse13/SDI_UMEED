/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        emeraldBrand: {
          DEFAULT: '#075B43',
          dark: '#033D32',
          light: '#0E7C5D',
          50: '#ECF6F2',
          100: '#D2EBE2',
          200: '#A5D6C5',
          700: '#075B43',
          800: '#054936',
          900: '#033D32',
        },
        navyBrand: {
          DEFAULT: '#123B66',
          light: '#1B528C',
          dark: '#0B2745',
          50: '#EFF4F9',
          100: '#D7E3F0',
        },
        goldBrand: {
          DEFAULT: '#D6AD48',
          light: '#E6C672',
          dark: '#B58D2D',
          50: '#FBF6E8',
          100: '#F5E8C3',
        },
        // Carefully selected Gen Z complementary accents
        limeAccent: {
          DEFAULT: '#A3E635',
          soft: '#ECFCCB',
          dark: '#3F6212',
        },
        violetAccent: {
          DEFAULT: '#7C3AED',
          soft: '#F3E8FF',
          dark: '#5B21B6',
        },
        skyAccent: {
          DEFAULT: '#0284C7',
          soft: '#E0F2FE',
          dark: '#075985',
        },
        coralAccent: {
          DEFAULT: '#F97316',
          soft: '#FFEDD5',
          dark: '#9A3412',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', '"Georgia"', 'serif'],
        urdu: ['"Noto Nastaliq Urdu"', '"Noto Naskh Arabic"', 'Tahoma', 'serif'],
      },
    },
  },
  plugins: [],
};
