import type { Config } from 'tailwindcss';

export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0b0f14',
        fg: '#edf3ff',
        panel: '#111a23',
        panel2: '#172433',
        line: '#29384a',
        accent: '#5ec8ff',
        accent2: '#ffb357',
        good: '#34d399',
        bad: '#f87171',
      },
      fontFamily: {
        sans: ['"Space Grotesk"', '"Avenir Next"', '"Segoe UI"', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"SFMono-Regular"', 'Consolas', 'monospace'],
      },
      boxShadow: {
        card: '0 18px 45px -28px rgba(0, 0, 0, 0.75)',
      },
    },
  },
  plugins: [],
} satisfies Config;
