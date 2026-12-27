/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        canvas: {
          DEFAULT: 'hsl(var(--bg-canvas))',
          subtle: 'hsl(var(--bg-subtle))',
          card: 'hsl(var(--bg-card))',
          elevated: 'hsl(var(--bg-elevated))',
        },
        ink: {
          900: 'hsl(var(--ink-900))',
          700: 'hsl(var(--ink-700))',
          500: 'hsl(var(--ink-500))',
          400: 'hsl(var(--ink-400))',
        },
        sage: {
          50: 'hsl(var(--sage-50))',
          100: 'hsl(var(--sage-100))',
          200: 'hsl(var(--sage-200))',
          300: 'hsl(var(--sage-300))',
          500: 'hsl(var(--sage-500))',
          600: 'hsl(var(--sage-600))',
          700: 'hsl(var(--sage-700))',
        },
        peach: {
          50: 'hsl(var(--peach-50))',
          100: 'hsl(var(--peach-100))',
          200: 'hsl(var(--peach-200))',
          400: 'hsl(var(--peach-400))',
          500: 'hsl(var(--peach-500))',
          600: 'hsl(var(--peach-600))',
        },
        amber: {
          50: 'hsl(var(--amber-50))',
          100: 'hsl(var(--amber-100))',
          400: 'hsl(var(--amber-400))',
          500: 'hsl(var(--amber-500))',
        },
        sky: {
          50: 'hsl(var(--sky-50))',
          100: 'hsl(var(--sky-100))',
          400: 'hsl(var(--sky-400))',
          500: 'hsl(var(--sky-500))',
        },
        lavender: {
          50: 'hsl(var(--lavender-50))',
          100: 'hsl(var(--lavender-100))',
          400: 'hsl(var(--lavender-400))',
          500: 'hsl(var(--lavender-500))',
        },
        border: {
          subtle: 'hsl(var(--border-subtle))',
          strong: 'hsl(var(--border-strong))',
        },
      },
      borderRadius: {
        'organic-sm': '14px',
        'organic-md': '20px',
        'organic-lg': '28px',
        'organic-xl': '36px',
      },
      boxShadow: {
        'bloom-xs': '0 2px 6px -1px rgba(42, 35, 28, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
        'bloom-sm': '0 8px 24px -6px rgba(42, 35, 28, 0.06), 0 2px 6px -1px rgba(42, 35, 28, 0.03), inset 0 1px 0 rgba(255, 255, 255, 0.75)',
        'bloom-md': '0 18px 42px -12px rgba(42, 35, 28, 0.09), 0 4px 12px -2px rgba(42, 35, 28, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
        'bloom-lg': '0 28px 64px -16px rgba(42, 35, 28, 0.14), 0 8px 20px -4px rgba(42, 35, 28, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
        'bloom-glow-sage': '0 12px 32px -8px rgba(79, 119, 91, 0.28)',
        'bloom-glow-peach': '0 12px 32px -8px rgba(224, 122, 95, 0.28)',
      },
      keyframes: {
        'breathe-slow': {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.82' },
          '50%': { transform: 'scale(1.04)', opacity: '1' },
        },
        'float-gentle': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-5px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'breathe-slow': 'breathe-slow 6s ease-in-out infinite',
        'float-gentle': 'float-gentle 5s ease-in-out infinite',
        shimmer: 'shimmer 3.5s linear infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
