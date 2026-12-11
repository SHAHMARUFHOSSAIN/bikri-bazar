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
        }
      },
      fontFamily: {
        editorial: ["'Cormorant Garamond'", "'Syne'", "'Hind Siliguri'", "serif"],
        display: ["'Syne'", "'Plus Jakarta Sans'", "'Hind Siliguri'", "sans-serif"],
        sans: ["'Plus Jakarta Sans'", "'Hind Siliguri'", "'Inter'", "sans-serif"],
      },
      boxShadow: {
        '2xs': '0 1px 2px 0 rgba(12, 13, 16, 0.03)',
        'xs': '0 1px 3px 0 rgba(12, 13, 16, 0.04), 0 1px 2px -1px rgba(12, 13, 16, 0.03)',
        'luxury': '0 20px 50px -12px rgba(12, 13, 16, 0.08)',
        'luxury-lg': '0 30px 60px -15px rgba(12, 13, 16, 0.14)',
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
        }
      },
      animation: {
        marquee: 'marquee 30s linear infinite',
        float: 'float 6s ease-in-out infinite',
        fadeIn: 'fadeIn 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        scaleUp: 'scaleUp 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        slideUp: 'slideUp 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'spin-slow': 'spin 8s linear infinite',
        shimmer: 'shimmer 2.5s linear infinite',
      }
    },
  },
  plugins: [],
}
