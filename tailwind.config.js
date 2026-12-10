/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#F1F8F2',
          100: '#DCEDDD',
          200: '#BDDCBF',
          300: '#94C697',
          400: '#5BA860',
          500: '#2E7D32',
          600: '#256E2B',
          700: '#1B5E20', // Primary Brand Forest Green
          800: '#154819',
          900: '#0E3011',
          DEFAULT: '#1B5E20',
        },
        fresh: {
          50: '#F3FAF3',
          100: '#E4F5E4',
          200: '#C7EAC7',
          300: '#9BDB9B',
          400: '#68C369',
          500: '#4CAF50', // Accent Brand Fresh Green
          600: '#3D9A41',
          700: '#307C34',
          800: '#266129',
          DEFAULT: '#4CAF50',
        },
        cream: {
          50: '#FCFDFB',
          100: '#F8FAF5', // Brand Cream Background
          200: '#F0F5EB',
          300: '#E4EDDB',
          400: '#D2E0C4',
          DEFAULT: '#F8FAF5',
        },
        earth: {
          50: '#FBF9F7',
          100: '#F5F0EB',
          200: '#E9DFC3',
          700: '#544638',
          800: '#382E25',
          900: '#231B15',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(27, 94, 32, 0.06), 0 2px 6px -2px rgba(0, 0, 0, 0.04)',
        'card': '0 10px 30px -4px rgba(27, 94, 32, 0.08), 0 4px 10px -2px rgba(0, 0, 0, 0.03)',
        'hover': '0 20px 40px -6px rgba(27, 94, 32, 0.14), 0 8px 16px -4px rgba(0, 0, 0, 0.05)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-subtle': 'pulseSubtle 3s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.85' },
        }
      }
    },
  },
  plugins: [],
}
