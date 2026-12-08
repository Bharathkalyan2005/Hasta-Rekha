import type { Config } from "tailwindcss";

// Palette defined once as CSS variables (globals.css) and exposed here as
// Tailwind colors. Channels are space-separated RGB so opacity modifiers
// (e.g. bg-mocha/10) keep working. Do not hardcode hex colors in components.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "rgb(var(--paper) / <alpha-value>)",
        champagne: "rgb(var(--champagne) / <alpha-value>)",
        card: "rgb(var(--card) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        mocha: "rgb(var(--mocha) / <alpha-value>)",
        "mocha-deep": "rgb(var(--mocha-deep) / <alpha-value>)",
        amber: "rgb(var(--amber) / <alpha-value>)",
        "amber-text": "rgb(var(--amber-text) / <alpha-value>)",
        "amber-light": "rgb(var(--amber-light) / <alpha-value>)",
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "var(--font-telugu)", "serif"],
        sans: ["var(--font-inter)", "sans-serif"],
        telugu: ["var(--font-telugu)", "var(--font-inter)", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
