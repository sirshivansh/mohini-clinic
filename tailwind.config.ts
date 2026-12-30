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
        paper: '#F3F2EC',
        ink: {
          DEFAULT: '#111413',
          soft: 'rgba(17, 20, 19, 0.14)',
        },
        ivory: '#FAF9F5',
        botanical: {
          DEFAULT: '#0E6B58',
          dark: '#0A5243',
          mint: '#DDF3EB',
        },
        vermilion: {
          DEFAULT: '#D9532F',
          dark: '#B84121',
        },
        // Compatibility aliases mapped cleanly to the new palette
        emerald: {
          DEFAULT: '#0E6B58',
          deep: '#0E6B58',
          mid: '#0A5243',
          soft: '#DDF3EB',
        },
        alabaster: '#F3F2EC',
        sage: '#DDF3EB',
        terracotta: {
          DEFAULT: '#D9532F',
          dark: '#B84121',
        },
        charcoal: '#111413',
        warmborder: 'rgba(17, 20, 19, 0.14)',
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
        tactile: '3px 3px 0px #111413',
        'tactile-sm': '1.5px 1.5px 0px #111413',
        'tactile-ink': '3px 3px 0px #0E6B58',
        dock: '0 10px 28px rgba(17, 20, 19, 0.28)',
      },
    },
  },
  plugins: [],
};

export default config;
