import type { Config } from 'tailwindcss'

export default <Partial<Config>>{
  darkMode: 'class',
  content: [
    './app/components/**/*.{vue,ts}',
    './app/layouts/**/*.vue',
    './app/pages/**/*.vue',
    './app/app.vue',
    './app/plugins/**/*.{ts,js}',
  ],
  theme: {
    extend: {
      colors: {
        // Sorriso brand palette tokens
        brand: {
          blue: '#246C95',
          yellow: '#FCCE0C',
          black: '#0F2330',
          white: '#FFFFFF',
          gray: '#808080',
        },
        paper: '#FFFCF5',
        sand: '#F6F0E3',
        line: '#E6DFCF',
        ink: {
          DEFAULT: '#0F2330',
          muted: '#4A5D6B',
        },
        blue: {
          900: '#123A52',
          700: '#1B5273',
          100: '#DCEAF2',
          50: '#EEF5F9',
        },
        yellow: {
          DEFAULT: '#FCCE0C',
          600: '#E8BB00',
          700: '#C99C00',
          100: '#FEF3C2',
        },
        // Admin dashboard palette (Tidewell-derived: cool slate canvas, white
        // cards, deep petrol accent). Used only inside the admin shell.
        adm: {
          canvas: '#F3F6F7',
          surface: '#FDFEFE',
          'surface-alt': '#F5F8F9',
          border: '#E2E8EB',
          'border-strong': '#D5DDE1',
          ink: '#0F1B21',
          muted: '#44535C',
          faint: '#7B8A92',
          ghost: '#AEBDC3',
          accent: '#0D5C72',
          'accent-deep': '#0A4A5C',
          'accent-tint': '#E2EFF2',
          'accent-soft': '#F3F9FA',
          success: '#23805A',
          'success-tint': '#E3F2EA',
          danger: '#C4452F',
          'danger-tint': '#FBE7E1',
          warn: '#9A6A00',
          'warn-tint': '#FBF3DF',
        },

        // Semantic aliases for templates
        navy: {
          DEFAULT: '#123A52',
          light: '#1B5273',
        },
        cream: '#F6F0E3',
        // Scoped Home Theme tokens (used only inside .home-theme on /)
        sorriso: {
          blue: '#246c95',
          navy: '#163a4d',
          ink: '#0b1f2b',
          yellow: '#fcce0c',
          ivory: '#f7f4ec',
          mist: '#eaf2f6',
        },

        // Mode-aware semantic tokens (powered by CSS variables)
        bg: 'rgb(var(--bg) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        text: 'rgb(var(--text) / <alpha-value>)',
        muted: 'rgb(var(--text-muted) / <alpha-value>)',
        border: 'rgb(var(--border) / <alpha-value>)',
        primary: 'rgb(var(--primary) / <alpha-value>)',
        'on-primary': 'rgb(var(--on-primary) / <alpha-value>)',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        'accent-hover': 'rgb(var(--accent-hover) / <alpha-value>)',
        'on-accent': 'rgb(var(--on-accent) / <alpha-value>)',

        // Restrained accessible status tokens (WCAG AA compliant)
        success: {
          DEFAULT: '#1E7B4F',
          dark: '#86EFAC',
        },
        warning: {
          DEFAULT: '#8A5A00',
          dark: '#FCD34D',
        },
        error: {
          DEFAULT: '#B3261E',
          dark: '#FCA5A5',
        },
        info: {
          DEFAULT: '#246C95',
          dark: '#DCEAF2',
        },
      },
      fontFamily: {
        heading: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        body: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        cairo: ['Cairo', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      fontSize: {
        xs: '12px',
        sm: '14px',
        base: '16px',
        lg: '18px',
        xl: '20px',
        '2xl': '24px',
        '3xl': '32px',
        '4xl': '40px',
        '5xl': '52px',
        'fluid-h1': ['clamp(2.5rem, 6vw, 5rem)', { lineHeight: '1.08', letterSpacing: '-0.02em' }],
        'fluid-h2': ['clamp(2rem, 4.5vw, 3.5rem)', { lineHeight: '1.12', letterSpacing: '-0.015em' }],
        'subline': ['11px', { lineHeight: '1.2', letterSpacing: '0.16em' }],
      },
      letterSpacing: {
        widest: '0.2em',
        subline: '0.18em',
      },
      borderRadius: {
        none: '0px',
        sm: '6px',
        DEFAULT: '6px',
        md: '14px',
        lg: '20px',
        xl: '24px',
        '2xl': '32px',
        pill: '9999px',
        full: '9999px',
      },
      maxWidth: {
        container: '1200px',
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgba(15, 35, 48, 0.05)',
        sm: '0 1px 3px 0 rgba(15, 35, 48, 0.07), 0 1px 2px -1px rgba(15, 35, 48, 0.07)',
        md: '0 4px 6px -1px rgba(15, 35, 48, 0.08), 0 2px 4px -2px rgba(15, 35, 48, 0.08)',
        lg: '0 10px 15px -3px rgba(15, 35, 48, 0.08), 0 4px 6px -4px rgba(15, 35, 48, 0.08)',
        xl: '0 20px 25px -5px rgba(15, 35, 48, 0.1), 0 8px 10px -6px rgba(15, 35, 48, 0.1)',
        float: '0 16px 32px -8px rgba(18, 58, 82, 0.16)',
      },
    },
  },
  plugins: [],
}
