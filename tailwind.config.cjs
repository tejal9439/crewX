/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        accent: {
          DEFAULT: 'var(--page-accent)',
          text: 'var(--page-accent-text)',
          secondary: 'var(--page-accent-secondary)',
          light: 'var(--page-accent-light)',
          dark: 'var(--page-accent-dark)',
          shadow: 'var(--page-accent-shadow)',
        },
        surface: {
          dark: 'var(--surface-dark)',
          card: 'var(--surface-card)',
          elevated: 'var(--surface-elevated)',
          sunken: 'var(--surface-sunken)',
          paper: 'var(--surface-paper)',
        },
        retro: {
          black: '#0c0d12',
          charcoal: '#181a24',
          gray: '#282b3a',
          lightgray: '#d4d8e8',
          border: 'var(--border-retro)',
          highlight: 'var(--highlight-retro)',
        }
      },
      fontFamily: {
        pixel: ['Silkscreen', '"Press Start 2P"', 'monospace'],
        press: ['"Press Start 2P"', 'monospace'],
        vt: ['VT323', 'monospace'],
        sans: ['"Plus Jakarta Sans"', '"Space Grotesk"', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      },
      fontSize: {
        caption: ['0.875rem', { lineHeight: '1.5' }],
        xs: ['0.875rem', { lineHeight: '1.5' }],
        sm: ['0.9375rem', { lineHeight: '1.55' }],
        base: ['1rem', { lineHeight: '1.6' }],
        lg: ['1.125rem', { lineHeight: '1.55' }],
        xl: ['1.25rem', { lineHeight: '1.3' }],
        '2xl': ['1.5rem', { lineHeight: '1.25' }],
        '3xl': ['1.875rem', { lineHeight: '1.2' }],
        '4xl': ['2.25rem', { lineHeight: '1.15' }],
      },
      boxShadow: {
        'retro-sm': '2px 2px 0px #000000',
        'retro': '4px 4px 0px #000000',
        'retro-lg': '6px 6px 0px #000000',
        'retro-xl': '8px 8px 0px #000000',
        'retro-accent-sm': '2px 2px 0px var(--page-accent)',
        'retro-accent': '4px 4px 0px var(--page-accent)',
        'retro-accent-lg': '6px 6px 0px var(--page-accent)',
        'retro-secondary': '4px 4px 0px var(--page-accent-secondary)',
        'retro-inset': 'inset 2px 2px 0px rgba(0,0,0,0.6)',
      },
      borderWidth: {
        '3': '3px',
      },
      keyframes: {
        pixelBlink: {
          '0%, 49%': { opacity: '1' },
          '50%, 100%': { opacity: '0' },
        },
        segmentPulse: {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '1' },
        },
        nudgeShake: {
          '0%, 100%': { transform: 'translate(0, 0)' },
          '20%': { transform: 'translate(-6px, 3px)' },
          '40%': { transform: 'translate(6px, -3px)' },
          '60%': { transform: 'translate(-4px, -2px)' },
          '80%': { transform: 'translate(4px, 2px)' },
        }
      },
      animation: {
        'pixel-blink': 'pixelBlink 1s infinite',
        'segment-pulse': 'segmentPulse 1.2s infinite ease-in-out',
        'nudge': 'nudgeShake 0.4s ease-in-out',
      }
    },
  },
  plugins: [],
};
