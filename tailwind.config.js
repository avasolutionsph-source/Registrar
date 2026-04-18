/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Minimalist modern: single grotesque family, variable weights
        display: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        // Pure white + neutral grayscale — token names kept for compatibility.
        paper: {
          DEFAULT: '#FFFFFF',
          50: '#FFFFFF',
          100: '#FAFAFA',
          200: '#F5F5F5',
          300: '#EEEEEE',
        },
        ink: {
          50: '#FAFAFA',
          100: '#F0F0F0',
          200: '#E5E5E5',
          300: '#BFBFBF',
          400: '#8A8A8A',
          500: '#5C5C5C',
          600: '#3F3F3F',
          700: '#262626',
          800: '#141414',
          900: '#0A0A0A',
        },
        // Ochre re-mapped to a neutral near-black accent — keeps existing class references valid.
        ochre: {
          50: '#F5F5F5',
          100: '#EEEEEE',
          200: '#D4D4D4',
          300: '#A3A3A3',
          400: '#0A0A0A',
          500: '#000000',
          600: '#000000',
          700: '#000000',
          800: '#000000',
        },
        // Subtle semantic tones, muted for minimalism
        sage: {
          50: '#F0FDF4',
          100: '#DCFCE7',
          200: '#BBF7D0',
          300: '#86EFAC',
          400: '#22C55E',
          500: '#16A34A',
        },
        brick: {
          50: '#FEF2F2',
          100: '#FEE2E2',
          200: '#FECACA',
          300: '#FCA5A5',
          400: '#EF4444',
          500: '#DC2626',
        },
      },
      boxShadow: {
        card: '0 0 0 1px rgba(10, 10, 10, 0.04)',
        'card-hover': '0 1px 2px 0 rgba(10, 10, 10, 0.04), 0 8px 24px -8px rgba(10, 10, 10, 0.08)',
        inset: 'inset 0 1px 0 0 rgba(255,255,255,0.06)',
      },
      borderRadius: {
        xs: '3px',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideUp: {
          '0%': { opacity: 0, transform: 'translateY(8px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 200ms ease-out',
        slideUp: 'slideUp 300ms cubic-bezier(0.16, 1, 0.3, 1)',
        slideInRight: 'slideInRight 280ms cubic-bezier(0.16, 1, 0.3, 1)',
        shimmer: 'shimmer 1.4s linear infinite',
      },
    },
  },
  plugins: [],
}
