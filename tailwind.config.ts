import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/context/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        paper: '#F7F5F0',
        ink: {
          DEFAULT: '#132624',
          soft: 'rgba(11, 79, 74, 0.14)',
        },
        ivory: '#FAF8F5',
        botanical: {
          DEFAULT: '#0B4F4A',
          dark: '#083B37',
          mid: '#12665F',
          mint: '#E4F2EC',
        },
        vermilion: {
          DEFAULT: '#C96A3B',
          dark: '#A85227',
        },
        // Compatibility aliases mapped cleanly to Warm Botanical Healthcare
        emerald: {
          DEFAULT: '#0B4F4A',
          deep: '#0B4F4A',
          mid: '#12665F',
          soft: '#E4F2EC',
        },
        alabaster: '#F7F5F0',
        sage: '#E4F2EC',
        terracotta: {
          DEFAULT: '#C96A3B',
          dark: '#A85227',
        },
        charcoal: '#132624',
        warmborder: 'rgba(11, 79, 74, 0.14)',
      },
      fontFamily: {
        display: ['var(--font-fraunces)', 'Georgia', 'serif'],
        sans: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
        deva: ['var(--font-devanagari)', 'var(--font-jakarta)', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        tile: '1.5rem',
        'tile-sm': '1.25rem',
      },
      boxShadow: {
        tactile: '3px 3px 0px #0B4F4A',
        'tactile-sm': '1.5px 1.5px 0px #0B4F4A',
        'tactile-ink': '3px 3px 0px #083B37',
        dock: '0 10px 28px rgba(11, 79, 74, 0.28)',
      },
    },
  },
  plugins: [],
};

export default config;
