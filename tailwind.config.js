/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "rgb(var(--brand-primary-rgb, 12 13 16) / <alpha-value>)",
          accent: "rgb(var(--brand-accent-rgb, 181 141 61) / <alpha-value>)",
          accentBright: "rgb(var(--brand-accent-bright-rgb, 212 175 55) / <alpha-value>)",
        },
        luxury: {
          canvas: "#FAF9F6",     // Warm Alabaster
          stone: "#F3F1EC",      // Soft Stone Surface
          obsidian: "#0C0D10",   // Deep Obsidian Ink
          charcoal: "#1C1D22",   // Rich Charcoal
          muted: "#6E6D68",      // Editorial Taupe
          border: "#E6E2D8",     // Warm Hairline Border
          gold: "#B58D3D",       // Champagne Gold
          goldLight: "#D4AF37",  // Bright Gold Accent
          emerald: "#153E2F",    // Deep Heritage Emerald
        },
        agro: {
          dark: "#14261C",
          pine: "#1B3B2B",
          emerald: "#2D5A40",
          accent: "#22C55E",
          lime: "#84CC16",
          cream: "#F8F5EE",
          warm: "#F1EAD9",
          gold: "#D97706",
          honey: "#F59E0B",
          border: "#E4DCCF",
          surface: "#FFFFFF",
        },
        miona: {
          orange: "#FB5300",
          orangeDark: "#D64700",
          ink: "#000000",
          heading: "#222222",
          body: "#3F4045",
          surface: "#F2F2F2",
          border: "#E7E8EB",
        }
      },
      fontFamily: {
        editorial: ["'Jost'", "'Hind Siliguri'", "sans-serif"],
        display: ["'Jost'", "'Hind Siliguri'", "sans-serif"],
        sans: ["'Jost'", "'Hind Siliguri'", "'Inter'", "sans-serif"],
      },
      letterSpacing: {
        'luxury': '0.02em',
        'wideplus': '0.08em',
      },
      boxShadow: {
        '2xs': '0 1px 2px 0 rgba(12, 13, 16, 0.03)',
        'xs': '0 1px 3px 0 rgba(12, 13, 16, 0.04), 0 1px 2px -1px rgba(12, 13, 16, 0.03)',
        'luxury': '0 20px 50px -12px rgba(12, 13, 16, 0.08)',
        'luxury-lg': '0 30px 60px -15px rgba(12, 13, 16, 0.14)',
        'premium': '0 1px 2px rgba(12,13,16,0.04), 0 12px 32px -12px rgba(12,13,16,0.10), 0 2px 8px -4px rgba(12,13,16,0.04)',
        'premium-lg': '0 2px 4px rgba(12,13,16,0.04), 0 28px 70px -20px rgba(12,13,16,0.18)',
        'gold': '0 12px 40px -12px rgba(181,141,61,0.28)',
        'gold-lg': '0 20px 60px -18px rgba(181,141,61,0.38)',
        'inner-hairline': 'inset 0 0 0 1px rgba(12,13,16,0.045)',
      },
      backgroundImage: {
        'gold-sheen': 'linear-gradient(120deg, #B58D3D 0%, #E4C878 28%, #D4AF37 52%, #B58D3D 100%)',
        'gold-fade': 'linear-gradient(135deg, rgba(212,175,55,0.16), rgba(181,141,61,0.02) 55%, transparent)',
        'obsidian-fade': 'linear-gradient(180deg, #16171B 0%, #0C0D10 100%)',
        'premium-radial': 'radial-gradient(1200px 600px at 50% -10%, rgba(212,175,55,0.10), transparent 60%)',
        'card-sheen': 'linear-gradient(180deg, rgba(255,255,255,0.9), rgba(250,249,246,0.5))',
        'noise': "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.35'/%3E%3C/svg%3E\")",
      },
      transitionTimingFunction: {
        'luxury': 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleUp: {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        aurora: {
          '0%, 100%': { transform: 'translate3d(-6%, -3%, 0) scale(1)' },
          '50%': { transform: 'translate3d(6%, 4%, 0) scale(1.12)' },
        },
        sheen: {
          '0%': { transform: 'translateX(-130%) skewX(-18deg)' },
          '100%': { transform: 'translateX(230%) skewX(-18deg)' },
        },
        goldPulse: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        marquee: 'marquee 30s linear infinite',
        float: 'float 6s ease-in-out infinite',
        fadeIn: 'fadeIn 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        scaleUp: 'scaleUp 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        slideUp: 'slideUp 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'spin-slow': 'spin 8s linear infinite',
        shimmer: 'shimmer 2.5s linear infinite',
        aurora: 'aurora 16s ease-in-out infinite',
        sheen: 'sheen 1.1s ease-in-out',
        'gold-pulse': 'goldPulse 4s ease-in-out infinite',
      }
    },
  },
  plugins: [],
}
