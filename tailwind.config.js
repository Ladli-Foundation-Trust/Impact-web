/** @type {import('tailwindcss').Config} */
//
// Design tokens ported 1:1 from LmsApp/src/constants/theme.js — the mobile
// app is the source of truth. RN spacing/radius are unitless pixel numbers;
// here they're expressed in px so a value like spacing.md (16) maps to the
// Tailwind class `p-md` === 16px. Don't "round to the nearest Tailwind
// default" — keep the exact numbers so web matches mobile pixel-for-pixel.
//
// BYJU'S official palette: primary "magic" purple #813287, deep purple #501C58
// (primary-dark), pink accent #F05B83. Purple dominates; pink is a sparing
// highlight; amber stays only for star ratings / certificates. The auth
// background moved from lime to a soft lavender to fit the purple/pink scheme.

module.exports = {
  content: [
    './src/app/**/*.{js,jsx}',
    './src/components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      // Poppins everywhere (loaded via next/font in layout.js as --font-poppins).
      fontFamily: {
        sans: [
          'var(--font-poppins, Arial)',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
      },
      colors: {
        // Core backgrounds — layered depth (dark surfaces, used by the
        // player / future dark contexts even though the app is light-first).
        bg: '#080810',
        surface: '#0F0F1A',
        'surface-elevated': '#161625',
        'surface-high': '#1E1E30',
        border: '#252538',
        'border-subtle': '#18182A',

        // Brand — BYJU'S official palette.
        //   primary  = "magic" purple #813287
        //   dark     = deep purple #501C58 (gradient ends, hover, deep headers)
        primary: {
          DEFAULT: '#813287',
          dark: '#501C58',
          glow: 'rgba(129,50,135,0.18)',
          dim: 'rgba(129,50,135,0.10)',
        },
        brand: '#813287',
        'brand-dark': '#501C58',

        // Accent — BYJU'S pink #F05B83. Use sparingly for highlights/badges so
        // purple stays dominant.
        accent: {
          DEFAULT: '#F05B83',
          dark: '#D8446C',
          dim: 'rgba(240,91,131,0.14)',
        },

        // Secondary accent — warm amber, reserved for star ratings / certificates
        // (gold reads as "achievement"; pairs fine with purple).
        amber: {
          DEFAULT: '#F0A500',
          dim: 'rgba(240,165,0,0.15)',
        },

        // Semantic
        success: '#34D399',
        error: '#F87171',
        warning: '#FBBF24',
        danger: '#EF4444',

        // Text (dark-surface text)
        'text-primary': '#F2F2FF',
        'text-secondary': '#8888AA',
        'text-muted': '#44445A',
        'text-inverse': '#080810',

        // Light surfaces — the web app defaults to these.
        'light-bg': '#FFFFFF',
        'light-surface': '#F7F7FB',
        'light-border': '#E5E7EB',
        'light-text': '#1A1A2E',
        'light-text-muted': '#6B7280',

        // Auth flow accents — soft lavender (was lime, which clashed with the
        // BYJU'S purple/pink palette).
        'auth-bg': '#F3ECF8',
        'input-placeholder': '#9CA3AF',

        // Player
        'player-bg': '#000000',
        'scrubber-bg': '#2A2A40',
        'scrubber-fill': '#813287',
      },

      // RN spacing scale (px). theme.js: xxs2 xs4 sm8 md16 lg24 xl32 xxl48 xxxl64
      spacing: {
        xxs: '2px',
        xs: '4px',
        sm: '8px',
        md: '16px',
        lg: '24px',
        xl: '32px',
        xxl: '48px',
        xxxl: '64px',
      },

      // theme.js radius: xs4 sm8 md12 lg18 xl24 full9999
      borderRadius: {
        xs: '4px',
        sm: '8px',
        md: '12px',
        lg: '18px',
        xl: '24px',
        full: '9999px',
      },

      // theme.js typography — fontSize + matching lineHeight where defined.
      fontSize: {
        display: ['32px', { lineHeight: '1.1', letterSpacing: '-1.2px', fontWeight: '800' }],
        h1: ['26px', { lineHeight: '1.15', letterSpacing: '-0.8px', fontWeight: '700' }],
        h2: ['20px', { lineHeight: '1.2', letterSpacing: '-0.4px', fontWeight: '700' }],
        h3: ['17px', { lineHeight: '1.3', letterSpacing: '-0.2px', fontWeight: '600' }],
        body: ['15px', { lineHeight: '23px', fontWeight: '400' }],
        'body-md': ['15px', { fontWeight: '500' }],
        caption: ['13px', { lineHeight: '19px', fontWeight: '400' }],
        label: ['11px', { letterSpacing: '0.8px', fontWeight: '700' }],
        mono: ['12px', { fontWeight: '400' }],
      },

      // Shadows reconstructed from the RN StyleSheet shadow props on
      // Button (primary), cards, and AuthCard.
      boxShadow: {
        // Button primary: shadowColor primary, offset 0/6, opacity .25, radius 12
        'primary-cta': '0 6px 12px rgba(129,50,135,0.25)',
        // Card: offset 0/2, opacity .04, radius 8
        card: '0 2px 8px rgba(0,0,0,0.04)',
        // AuthCard: offset 0/4, opacity .06, radius 14
        auth: '0 4px 14px rgba(0,0,0,0.06)',
        // White-on-primary button: offset 0/4, opacity .08, radius 8
        'white-cta': '0 4px 8px rgba(0,0,0,0.08)',
        glow: '0 18px 50px -12px rgba(129,50,135,0.45)',
        'glow-pink': '0 18px 50px -12px rgba(240,91,131,0.45)',
        lift: '0 20px 40px -18px rgba(26,26,46,0.28)',
      },

      // Impact site motion (all disabled under prefers-reduced-motion in globals.css).
      keyframes: {
        blob: {
          '0%, 100%': { transform: 'translate(0,0) scale(1)' },
          '33%': { transform: 'translate(40px,-50px) scale(1.12)' },
          '66%': { transform: 'translate(-30px,30px) scale(0.92)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-14px) rotate(6deg)' },
        },
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
        shimmer: {
          from: { backgroundPosition: '200% 0' },
          to: { backgroundPosition: '-200% 0' },
        },
        tick: {
          '0%': { transform: 'translateY(-40%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.8)', opacity: '0.7' },
          '100%': { transform: 'scale(2.2)', opacity: '0' },
        },
        rise: {
          from: { transform: 'scaleY(0)' },
          to: { transform: 'scaleY(1)' },
        },
        pop: {
          '0%': { transform: 'scale(0.6)', opacity: '0' },
          '70%': { transform: 'scale(1.08)', opacity: '1' },
          '100%': { transform: 'scale(1)' },
        },
        caret: { '0%, 100%': { opacity: '1' }, '50%': { opacity: '0' } },
      },
      animation: {
        blob: 'blob 18s ease-in-out infinite',
        float: 'float 7s ease-in-out infinite',
        marquee: 'marquee 40s linear infinite',
        shimmer: 'shimmer 6s linear infinite',
        tick: 'tick 0.35s ease-out',
        'pulse-ring': 'pulse-ring 1.8s ease-out infinite',
        rise: 'rise 0.9s cubic-bezier(.2,.8,.2,1) both',
        pop: 'pop 0.5s cubic-bezier(.2,.8,.2,1) both',
        caret: 'caret 1s steps(1) infinite',
      },
    },
  },
  plugins: [],
};
