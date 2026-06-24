/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          900: "#0E1013",
          800: "#14171C",
          700: "#1B1F26",
          600: "#242931",
          500: "#343B46",
          400: "#4B5563",
        },
        bone: {
          100: "#F5F4F1",
          200: "#E8E6E1",
          300: "#C9C7C0",
        },
        volt: {
          DEFAULT: "#C8FF3D",
          dim: "#A3D62E",
          glow: "#DCFF8C",
        },
        live: {
          green: "#22C55E",
          greenBg: "#16301F",
          amber: "#F5A524",
          amberBg: "#3A2B0F",
          red: "#EF4444",
          redBg: "#3A1518",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        volt: "0 0 0 1px rgba(200,255,61,0.4), 0 0 24px rgba(200,255,61,0.25)",
        card: "0 1px 0 rgba(255,255,255,0.04) inset, 0 8px 24px rgba(0,0,0,0.35)",
      },
      animation: {
        "pulse-ring": "pulse-ring 1.8s cubic-bezier(0.4,0,0.6,1) infinite",
        "scan-line": "scan-line 2.2s ease-in-out infinite",
        "fade-up": "fade-up 0.4s ease-out",
      },
      keyframes: {
        "pulse-ring": {
          "0%": { transform: "scale(0.95)", opacity: "0.7" },
          "70%": { transform: "scale(1.4)", opacity: "0" },
          "100%": { transform: "scale(1.4)", opacity: "0" },
        },
        "scan-line": {
          "0%, 100%": { transform: "translateY(0%)" },
          "50%": { transform: "translateY(2200%)" },
        },
        "fade-up": {
          "0%": { transform: "translateY(8px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
      },
    },
  },
  plugins: [],
}
