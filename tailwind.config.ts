import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  prefix: '',
  theme: {
    container: { center: true, padding: '2rem', screens: { '2xl': '1400px' } },
    screens: {
      xs:   '400px',
      sm:   '640px',
      md:   '768px',
      lg:   '1024px',
      xl:   '1280px',
      '2xl':'1536px',
    },
    extend: {
      colors: {
        /* shadcn/ui semantic tokens */
        border:      'hsl(var(--border))',
        input:       'hsl(var(--input))',
        ring:        'hsl(var(--ring))',
        background:  'hsl(var(--background))',
        foreground:  'hsl(var(--foreground))',
        primary:     { DEFAULT: 'hsl(var(--primary))', foreground: 'hsl(var(--primary-foreground))' },
        secondary:   { DEFAULT: 'hsl(var(--secondary))', foreground: 'hsl(var(--secondary-foreground))' },
        destructive: { DEFAULT: 'hsl(var(--destructive))', foreground: 'hsl(var(--destructive-foreground))' },
        muted:       { DEFAULT: 'hsl(var(--muted))', foreground: 'hsl(var(--muted-foreground))' },
        accent:      { DEFAULT: 'hsl(var(--accent))', foreground: 'hsl(var(--accent-foreground))' },
        popover:     { DEFAULT: 'hsl(var(--popover))', foreground: 'hsl(var(--popover-foreground))' },
        card:        { DEFAULT: 'hsl(var(--card))', foreground: 'hsl(var(--card-foreground))' },

        /* Ascend design tokens */
        ascend: {
          bg:        '#0B1020',
          surface:   '#111827',
          surface2:  '#1C2333',
          surface3:  '#232D42',
          accent:    '#7C3AED',
          accent2:   '#8B5CF6',
          cyan:      '#22D3EE',
          pink:      '#EC4899',
          success:   '#10B981',
          warn:      '#F59E0B',
          danger:    '#EF4444',
          text:      '#F8FAFC',
          text2:     '#94A3B8',
          text3:     '#475569',
        },

        /* Legacy compat */
        brand: { DEFAULT: '#7C3AED', light: '#a78bfa', dark: '#5b21b6' },
      },

      borderRadius: {
        'r-sm': 'var(--r-sm)',
        'r-md': 'var(--r-md)',
        'r-lg': 'var(--r-lg)',
        'r-xl': 'var(--r-xl)',
        lg:     'var(--radius)',
        md:     'calc(var(--radius) - 2px)',
        sm:     'calc(var(--radius) - 4px)',
      },

      fontFamily: {
        sans:    ['Inter', 'system-ui', 'sans-serif'],
        mono:    ['JetBrains Mono', 'Fira Code', 'monospace'],
        heading: ['Inter', 'system-ui', 'sans-serif'],
        body:    ['Inter', 'system-ui', 'sans-serif'],
      },

      fontSize: {
        'display': ['clamp(2.5rem, 6vw, 4.5rem)', { lineHeight: '1.08', letterSpacing: '-0.03em' }],
        'h1':      ['clamp(1.875rem, 4vw, 3rem)',  { lineHeight: '1.1',  letterSpacing: '-0.025em' }],
        'h2':      ['clamp(1.5rem, 3vw, 2.25rem)', { lineHeight: '1.2',  letterSpacing: '-0.02em' }],
        'h3':      ['clamp(1.125rem, 2vw, 1.5rem)',{ lineHeight: '1.3',  letterSpacing: '-0.015em' }],
        'eyebrow': ['0.6875rem', { lineHeight: '1', letterSpacing: '0.12em' }],
      },

      boxShadow: {
        'glow':       '0 0 40px rgba(124, 58, 237, 0.25)',
        'glow-sm':    '0 0 20px rgba(124, 58, 237, 0.35)',
        'glow-lg':    '0 0 60px rgba(124, 58, 237, 0.3)',
        'glow-cyan':  '0 0 40px rgba(34, 211, 238, 0.2)',
        'card':       '0 4px 24px rgba(0, 0, 0, 0.4)',
        'card-hover': '0 8px 40px rgba(0, 0, 0, 0.5), 0 0 20px rgba(124, 58, 237, 0.15)',
        'glass':      'inset 0 1px 0 rgba(255,255,255,0.1), 0 4px 20px rgba(0,0,0,0.3)',
        'inner-glow': 'inset 0 0 20px rgba(124, 58, 237, 0.1)',
      },

      backdropBlur: {
        xs: '4px',
        sm: '8px',
        md: '16px',
        lg: '20px',
        xl: '40px',
      },

      backgroundImage: {
        'grad-primary': 'linear-gradient(135deg, #7C3AED 0%, #8B5CF6 50%, #22D3EE 100%)',
        'grad-accent':  'linear-gradient(135deg, #8B5CF6 0%, #22D3EE 100%)',
        'grad-pink':    'linear-gradient(135deg, #EC4899 0%, #8B5CF6 100%)',
        'grad-dark':    'linear-gradient(180deg, rgba(28,35,51,0.8) 0%, rgba(17,24,39,0.6) 100%)',
        'aurora':
          'radial-gradient(ellipse 80% 60% at 20% 10%, rgba(124,58,237,0.18) 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 80% 20%, rgba(34,211,238,0.12) 0%, transparent 55%)',
        'dot-grid':
          'radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)',
        'shimmer':
          'linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)',
      },

      backgroundSize: {
        'dot-grid': '32px 32px',
        'shimmer':  '200% 100%',
      },

      keyframes: {
        'accordion-down': { from: { height: '0' }, to: { height: 'var(--radix-accordion-content-height)' } },
        'accordion-up':   { from: { height: 'var(--radix-accordion-content-height)' }, to: { height: '0' } },
        'fade-in':     { from: { opacity: '0', transform: 'translateY(8px)'  }, to: { opacity: '1', transform: 'translateY(0)' } },
        'slide-up':    { from: { opacity: '0', transform: 'translateY(20px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        'slide-left':  { from: { opacity: '0', transform: 'translateX(-20px)' }, to: { opacity: '1', transform: 'translateX(0)' } },
        'scale-in':    { from: { opacity: '0', transform: 'scale(0.94)'      }, to: { opacity: '1', transform: 'scale(1)'     } },
        'bounce-dot':  { '0%,60%,100%': { transform: 'translateY(0)' }, '30%': { transform: 'translateY(-6px)' } },
        'shimmer':     { from: { backgroundPosition: '-200% 0' }, to: { backgroundPosition: '200% 0' } },
        'pulse-ring':  {
          '0%,100%': { transform: 'scale(1)',    opacity: '0.8' },
          '50%':     { transform: 'scale(1.12)', opacity: '0.3' },
        },
        'orb-glow':    {
          '0%,100%': { filter: 'blur(0px) brightness(1)'   },
          '50%':     { filter: 'blur(4px) brightness(1.3)' },
        },
        'spin-slow':   { from: { transform: 'rotate(0deg)' },   to: { transform: 'rotate(360deg)' } },
        'spin-slow-r': { from: { transform: 'rotate(360deg)' }, to: { transform: 'rotate(0deg)' } },
        'aurora-drift': {
          '0%':   { transform: 'translate(0%, 0%) scale(1)' },
          '100%': { transform: 'translate(2%, -3%) scale(1.04)' },
        },
        'ticker': { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        'waveform': {
          '0%,100%': { transform: 'scaleY(0.3)' },
          '50%':     { transform: 'scaleY(1)'   },
        },
      },

      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up':   'accordion-up 0.2s ease-out',
        'fade-in':    'fade-in 0.3s cubic-bezier(0.4,0,0.2,1) forwards',
        'slide-up':   'slide-up 0.35s cubic-bezier(0.4,0,0.2,1) forwards',
        'slide-left': 'slide-left 0.3s cubic-bezier(0.4,0,0.2,1) forwards',
        'scale-in':   'scale-in 0.25s cubic-bezier(0.34,1.56,0.64,1) forwards',
        'bounce-dot': 'bounce-dot 1.2s infinite',
        'shimmer':    'shimmer 1.5s infinite linear',
        'pulse-ring': 'pulse-ring 2s ease-in-out infinite',
        'orb-glow':   'orb-glow 2.4s ease-in-out infinite',
        'spin-slow':  'spin-slow 12s linear infinite',
        'spin-slow-r':'spin-slow-r 18s linear infinite',
        'aurora':     'aurora-drift 2.4s ease-in-out infinite alternate',
        'ticker':     'ticker 30s linear infinite',
        'waveform':   'waveform 0.8s ease-in-out infinite',
      },

      transitionDuration: {
        'micro':      '120',
        'standard':   '220',
        'expressive': '380',
      },

      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        'out':    'cubic-bezier(0, 0, 0.2, 1)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

export default config;
