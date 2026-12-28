import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        paper: 'rgb(var(--bg-paper-rgb) / <alpha-value>)',
        surface: 'rgb(var(--bg-surface-rgb) / <alpha-value>)',
        ink: 'rgb(var(--ink-primary-rgb) / <alpha-value>)',
        muted: 'rgb(var(--ink-muted-rgb) / <alpha-value>)',
        accent: 'rgb(var(--accent-rgb) / <alpha-value>)',
        accent2: 'rgb(var(--accent-secondary-rgb) / <alpha-value>)',
        rule: 'rgb(var(--border-rule-rgb) / <alpha-value>)',
      },
      boxShadow: {
        editorial: '0 24px 60px -28px rgba(24, 22, 20, 0.24), 0 4px 16px -6px rgba(24, 22, 20, 0.08)',
        card: '0 10px 30px -18px rgba(24, 22, 20, 0.20), 0 1px 4px rgba(24, 22, 20, 0.06)',
        stamp: '0 0 0 1px currentColor inset',
      },
      animation: {
        'fade-up': 'fadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) both',
        'paper-in': 'paperIn 0.65s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        paperIn: {
          '0%': { opacity: '0', transform: 'translateY(10px) scale(0.99)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
